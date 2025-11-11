'use client';

import { Mic, Upload, Sun, Moon, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '@/components/ThemeProvider';
import { useEffect, useState } from 'react';

interface HeaderProps {
    language: 'ar' | 'en' | 'fr';
    onLanguageChange: (lang: 'ar' | 'en' | 'fr') => void;
    sidebarOpen: boolean;
    onToggleSidebar: () => void;
    onVoiceClick?: () => void;
}

export default function Header({
                                   language,
                                   onLanguageChange,
                                   sidebarOpen,
                                   onToggleSidebar,
                                   onVoiceClick,
                               }: HeaderProps) {
    const { theme, toggleTheme } = useTheme();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const content = {
        ar: { title: 'المحامي الذكي', subtitle: 'القانون التونسي', voice: 'صوت', upload: 'رفع' },
        en: { title: 'AI Lawyer', subtitle: 'Tunisian Law', voice: 'Voice', upload: 'Upload' },
        fr: { title: 'Avocat IA', subtitle: 'Droit Tunisien', voice: 'Voix', upload: 'Fichier' },
    }[language];

    return (
        <motion.header
            animate={{
                marginLeft: !isMobile && sidebarOpen ? '280px' : !isMobile && !sidebarOpen ? '64px' : '0px',
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800"
        >
            <div className="px-3 sm:px-4 lg:px-6 py-3 lg:py-4 flex items-center justify-between">
                {/* Left */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <button
                        onClick={onToggleSidebar}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <Menu size={20} className="text-gray-700 dark:text-gray-300" />
                    </button>
                    <div className="hidden sm:block">
                        <h1 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                            {content.title}
                        </h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400 hidden md:block">
                            {content.subtitle}
                        </p>
                    </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Upload */}
                    <button className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-sm transition-colors">
                        <Upload size={16} />
                        <span className="hidden lg:inline">{content.upload}</span>
                    </button>

                    {/* Voice - Opens Fullscreen 3D Mode */}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onVoiceClick}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm hover:shadow-lg transition-all"
                    >
                        <Mic size={16} />
                        <span className="hidden sm:inline">{content.voice}</span>
                    </motion.button>

                    {/* Divider */}
                    <div className="hidden sm:block w-px h-6 bg-gray-300 dark:bg-gray-700" />

                    {/* Language */}
                    <select
                        value={language}
                        onChange={(e) => onLanguageChange(e.target.value as 'ar' | 'en' | 'fr')}
                        className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white transition-colors cursor-pointer"
                    >
                        <option value="ar">🇹🇳 العربية</option>
                        <option value="en">🇬🇧 English</option>
                        <option value="fr">🇫🇷 Français</option>
                    </select>

                    {/* Theme Toggle */}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleTheme}
                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition-colors"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? (
                            <Sun size={18} className="text-yellow-500" />
                        ) : (
                            <Moon size={18} className="text-blue-600" />
                        )}
                    </motion.button>
                </div>
            </div>
        </motion.header>
    );
}