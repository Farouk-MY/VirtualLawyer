'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Check } from 'lucide-react';

interface LanguageSelectorProps {
    language: 'ar' | 'en' | 'fr';
    onLanguageChange: (lang: 'ar' | 'en' | 'fr') => void;
}

export default function LanguageSelector({ language, onLanguageChange }: LanguageSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);

    const languages = [
        { code: 'ar' as const, label: 'العربية', flag: '🇹🇳' },
        { code: 'en' as const, label: 'English', flag: '🇬🇧' },
        { code: 'fr' as const, label: 'Français', flag: '🇫🇷' },
    ];

    const currentLang = languages.find((l) => l.code === language);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                style={{
                    background: 'hsl(var(--secondary))',
                    border: '1px solid hsl(var(--border-color))',
                }}
            >
                <Globe size={16} />
                <span className="text-sm font-medium hidden sm:inline">{currentLang?.label}</span>
                <span className="text-lg sm:hidden">{currentLang?.flag}</span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-40"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                            className="absolute right-0 top-full mt-2 w-48 rounded-xl shadow-2xl overflow-hidden z-50"
                            style={{
                                background: 'hsl(var(--card))',
                                border: '1px solid hsl(var(--border-color))',
                            }}
                        >
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => {
                                        onLanguageChange(lang.code);
                                        setIsOpen(false);
                                    }}
                                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{lang.flag}</span>
                                        <span className="text-sm font-medium">{lang.label}</span>
                                    </div>
                                    {language === lang.code && (
                                        <Check size={16} style={{ color: 'hsl(var(--primary))' }} />
                                    )}
                                </button>
                            ))}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}