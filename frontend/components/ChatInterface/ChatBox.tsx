'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Message from './Message';
import ChatInput from './ChatInput';
import { api, type AskQuestionResponse } from '@/lib/api/client';
import { Sparkles, FileText, Image as ImageIcon } from 'lucide-react';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    language: 'ar' | 'en' | 'fr';
}

interface ChatBoxProps {
    language: 'ar' | 'en' | 'fr';
    sessionId: string;
    onSpeakingChange?: (isSpeaking: boolean) => void;
}

export default function ChatBox({ language, sessionId, onSpeakingChange }: ChatBoxProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const history = await api.getHistory(sessionId);
                const historyMessages: ChatMessage[] = history.flatMap((conv) => [
                    {
                        id: `user-${conv.id}`,
                        role: 'user' as const,
                        content: conv.query,
                        language: conv.language as 'ar' | 'en' | 'fr',
                    },
                    {
                        id: `assistant-${conv.id}`,
                        role: 'assistant' as const,
                        content: conv.response,
                        language: conv.language as 'ar' | 'en' | 'fr',
                    },
                ]);
                setMessages(historyMessages);
            } catch (error) {
                console.error('Failed to load history:', error);
            }
        };

        loadHistory();
    }, [sessionId]);

    const handleSendMessage = async (content: string) => {
        if (!content.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: content.trim(),
            language,
        };

        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);

        if (onSpeakingChange) {
            onSpeakingChange(true);
        }

        try {
            const response: AskQuestionResponse = await api.askQuestion({
                query: content.trim(),
                language,
                session_id: sessionId,
            });

            const assistantMessage: ChatMessage = {
                id: `assistant-${response.conversation_id}`,
                role: 'assistant',
                content: response.response,
                language: response.language as 'ar' | 'en' | 'fr',
            };

            setMessages((prev) => [...prev, assistantMessage]);

            const speakingDuration = Math.min(response.response.length * 50, 8000);
            setTimeout(() => {
                if (onSpeakingChange) {
                    onSpeakingChange(false);
                }
            }, speakingDuration);
        } catch (error) {
            console.error('Error sending message:', error);

            const errorMessage: ChatMessage = {
                id: `error-${Date.now()}`,
                role: 'assistant',
                content:
                    language === 'ar'
                        ? 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.'
                        : language === 'fr'
                            ? "Désolé, une erreur s'est produite. Veuillez réessayer."
                            : 'Sorry, an error occurred. Please try again.',
                language,
            };

            setMessages((prev) => [...prev, errorMessage]);

            if (onSpeakingChange) {
                onSpeakingChange(false);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const suggestions = {
        ar: [
            { icon: '⚖️', text: 'ما هي حقوق العامل في تونس؟' },
            { icon: '📄', text: 'كيف أكتب عقد عمل؟' },
            { icon: '🏠', text: 'قانون الأسرة التونسي' },
        ],
        en: [
            { icon: '⚖️', text: 'What are worker rights in Tunisia?' },
            { icon: '📄', text: 'How to write an employment contract?' },
            { icon: '🏠', text: 'Tunisian family law' },
        ],
        fr: [
            { icon: '⚖️', text: 'Quels sont les droits des travailleurs en Tunisie?' },
            { icon: '📄', text: 'Comment rédiger un contrat de travail?' },
            { icon: '🏠', text: 'Droit de la famille tunisien' },
        ],
    };

    const welcomeText = {
        ar: 'مرحباً! أنا كريم، محاميك الذكي المتخصص في القانون التونسي. كيف يمكنني مساعدتك اليوم؟',
        en: "Hello! I'm Karim, your AI legal assistant specialized in Tunisian law. How can I help you today?",
        fr: "Bonjour! Je suis Karim, votre assistant juridique IA spécialisé en droit tunisien. Comment puis-je vous aider aujourd'hui?",
    };

    return (
        <div className="flex h-full flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto">
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center p-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center max-w-3xl mx-auto"
                        >
                            {/* Animated Logo */}
                            <motion.div
                                animate={{
                                    scale: [1, 1.05, 1],
                                    rotate: [0, 5, -5, 0],
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                }}
                                className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-5xl shadow-2xl"
                                style={{
                                    boxShadow: '0 0 60px rgba(99, 102, 241, 0.5), 0 0 100px rgba(168, 85, 247, 0.3)',
                                }}
                            >
                                ⚖️
                            </motion.div>

                            {/* Welcome Text */}
                            <motion.h2
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                            >
                                {welcomeText[language]}
                            </motion.h2>

                            {/* Quick Actions */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
                                {suggestions[language].map((suggestion, i) => (
                                    <motion.button
                                        key={i}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 + i * 0.1 }}
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleSendMessage(suggestion.text)}
                                        className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 backdrop-blur-sm hover:border-blue-500/50 transition-all group"
                                        style={{
                                            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
                                        }}
                                    >
                                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                                            {suggestion.icon}
                                        </div>
                                        <p className="text-sm text-slate-300 group-hover:text-white transition-colors">
                                            {suggestion.text}
                                        </p>
                                    </motion.button>
                                ))}
                            </div>

                            {/* Features */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="flex items-center justify-center gap-6 mt-12 text-sm text-slate-400"
                            >
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-blue-400" />
                                    <span>{language === 'ar' ? 'ذكاء اصطناعي متقدم' : language === 'fr' ? 'IA Avancée' : 'Advanced AI'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <FileText size={16} className="text-purple-400" />
                                    <span>{language === 'ar' ? 'تحليل الوثائق' : language === 'fr' ? 'Analyse de Documents' : 'Document Analysis'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ImageIcon size={16} className="text-pink-400" />
                                    <span>{language === 'ar' ? '٣ لغات' : language === 'fr' ? '3 Langues' : '3 Languages'}</span>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
                        <AnimatePresence>
                            {messages.map((message) => (
                                <Message
                                    key={message.id}
                                    role={message.role}
                                    content={message.content}
                                    language={message.language}
                                />
                            ))}
                        </AnimatePresence>

                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-4 mb-6"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 flex items-center justify-center">
                                    <Sparkles size={20} className="text-blue-400" />
                                </div>
                                <div className="flex-1 max-w-[80%]">
                                    <div className="px-6 py-4 rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 backdrop-blur-sm">
                                        <div className="flex gap-2">
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ duration: 1, repeat: Infinity }}
                                                className="w-2 h-2 bg-blue-400 rounded-full"
                                            />
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                                                className="w-2 h-2 bg-purple-400 rounded-full"
                                            />
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                                                className="w-2 h-2 bg-pink-400 rounded-full"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="border-t border-slate-800/50 bg-gradient-to-b from-slate-900/50 to-slate-950 backdrop-blur-sm">
                <div className="max-w-4xl mx-auto p-4">
                    <ChatInput onSend={handleSendMessage} isLoading={isLoading} language={language} />
                </div>
            </div>
        </div>
    );
}