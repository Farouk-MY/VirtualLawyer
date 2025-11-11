'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, Sparkles, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';

interface MessageProps {
    role: 'user' | 'assistant';
    content: string;
    language: 'ar' | 'en' | 'fr';
}

export default function Message({ role, content, language }: MessageProps) {
    const isUser = role === 'user';
    const isRTL = language === 'ar';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className={`flex gap-4 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            dir={isRTL ? 'rtl' : 'ltr'}
        >
            {/* Avatar */}
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                    isUser
                        ? 'bg-gradient-to-br from-blue-500 to-purple-500 shadow-lg shadow-blue-500/30'
                        : 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50'
                }`}
            >
                {isUser ? (
                    <User size={20} className="text-white" />
                ) : (
                    <Sparkles size={20} className="text-blue-400" />
                )}
            </motion.div>

            {/* Message Content */}
            <div className={`flex-1 max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                {/* Label */}
                <div className={`text-xs font-semibold mb-2 px-1 ${isUser ? 'text-right text-blue-400' : 'text-left text-purple-400'}`}>
                    {isUser
                        ? language === 'ar'
                            ? 'أنت'
                            : language === 'fr'
                                ? 'Vous'
                                : 'You'
                        : language === 'ar'
                            ? 'كريم - المحامي الذكي'
                            : language === 'fr'
                                ? 'Karim - Avocat IA'
                                : 'Karim - AI Lawyer'}
                </div>

                {/* Message Bubble */}
                <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.01 }}
                    className={`px-6 py-4 rounded-2xl transition-all ${
                        isUser
                            ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/20'
                            : 'bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 text-slate-100 backdrop-blur-sm'
                    }`}
                    style={{
                        boxShadow: isUser
                            ? '0 0 30px rgba(59, 130, 246, 0.3)'
                            : '0 4px 24px rgba(0, 0, 0, 0.2)',
                    }}
                >
                    <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
                        {content}
                    </div>
                </motion.div>

                {/* Actions */}
                <div className={`flex items-center gap-2 mt-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Timestamp */}
                    <span className="text-xs text-slate-500">
            {new Date().toLocaleTimeString(language === 'ar' ? 'ar-TN' : language === 'fr' ? 'fr-FR' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
            })}
          </span>

                    {!isUser && (
                        <>
                            <div className="w-px h-4 bg-slate-700" />

                            {/* Copy Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-slate-800/50 transition-all"
                                title="Copy"
                            >
                                <Copy size={14} />
                            </motion.button>

                            {/* Like Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-green-400 hover:bg-slate-800/50 transition-all"
                                title="Like"
                            >
                                <ThumbsUp size={14} />
                            </motion.button>

                            {/* Dislike Button */}
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800/50 transition-all"
                                title="Dislike"
                            >
                                <ThumbsDown size={14} />
                            </motion.button>
                        </>
                    )}
                </div>
            </div>
        </motion.div>
    );
}