'use client';

import React, { useState, KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, Mic, X } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading: boolean;
    language: 'ar' | 'en' | 'fr';
}

export default function ChatInput({ onSend, isLoading, language }: ChatInputProps) {
    const [message, setMessage] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const isRTL = language === 'ar';

    const placeholders = {
        ar: 'اكتب سؤالك القانوني هنا...',
        en: 'Type your legal question here...',
        fr: 'Tapez votre question juridique ici...',
    };

    const handleSend = () => {
        if (message.trim() && !isLoading) {
            onSend(message);
            setMessage('');
        }
    };

    const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative"
        >
            <div
                className={`relative rounded-2xl transition-all duration-300 ${
                    isFocused
                        ? 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-2 border-blue-500/50 shadow-lg shadow-blue-500/20'
                        : 'bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50'
                }`}
                style={{
                    backdropFilter: 'blur(12px)',
                }}
            >
                {/* Text Area */}
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholders[language]}
                    disabled={isLoading}
                    dir={isRTL ? 'rtl' : 'ltr'}
                    rows={1}
                    className="w-full resize-none bg-transparent px-6 py-4 text-white placeholder:text-slate-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                        minHeight: '56px',
                        maxHeight: '200px',
                    }}
                />

                {/* Action Buttons */}
                <div className={`flex items-center gap-2 px-4 pb-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Attach Button */}
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                        title={language === 'ar' ? 'إرفاق ملف' : language === 'fr' ? 'Joindre' : 'Attach'}
                    >
                        <Paperclip size={20} />
                    </motion.button>

                    {/* Voice Button */}
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                        title={language === 'ar' ? 'تسجيل صوتي' : language === 'fr' ? 'Enregistrer' : 'Voice'}
                    >
                        <Mic size={20} />
                    </motion.button>

                    <div className="flex-1" />

                    {/* Character Count */}
                    {message.length > 0 && (
                        <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-xs text-slate-500"
                        >
                            {message.length}
                        </motion.span>
                    )}

                    {/* Send Button */}
                    <motion.button
                        whileHover={{ scale: message.trim() ? 1.05 : 1 }}
                        whileTap={{ scale: message.trim() ? 0.95 : 1 }}
                        onClick={handleSend}
                        disabled={isLoading || !message.trim()}
                        className={`p-3 rounded-xl transition-all ${
                            message.trim() && !isLoading
                                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50'
                                : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                    >
                        {isLoading ? (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            >
                                <X size={20} />
                            </motion.div>
                        ) : (
                            <Send size={20} className={isRTL ? 'rotate-180' : ''} />
                        )}
                    </motion.button>
                </div>
            </div>

            {/* Hint Text */}
            {!isFocused && !message && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute bottom-full mb-2 left-0 right-0 text-center text-xs text-slate-500"
                >
                    {language === 'ar'
                        ? 'اضغط Enter للإرسال • Shift+Enter للسطر الجديد'
                        : language === 'fr'
                            ? 'Appuyez sur Entrée pour envoyer • Maj+Entrée pour nouvelle ligne'
                            : 'Press Enter to send • Shift+Enter for new line'}
                </motion.div>
            )}
        </motion.div>
    );
}