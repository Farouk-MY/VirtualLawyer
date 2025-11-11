'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MessageSquare, Search, Settings, Sparkles, Home, Clock, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    language: 'ar' | 'en' | 'fr';
    sessions: Array<{ id: string; title: string; date: string }>;
    currentSessionId: string;
    onNewChat: () => void;
    onSelectSession: (id: string) => void;
}

export default function Sidebar({
                                    isOpen,
                                    onClose,
                                    language,
                                    sessions,
                                    currentSessionId,
                                    onNewChat,
                                    onSelectSession,
                                }: SidebarProps) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const content = {
        ar: { title: 'كريم', subtitle: 'المحامي الذكي', newChat: 'محادثة جديدة', search: 'بحث...', settings: 'الإعدادات' },
        en: { title: 'Karim AI', subtitle: 'Legal Assistant', newChat: 'New Chat', search: 'Search...', settings: 'Settings' },
        fr: { title: 'Karim IA', subtitle: 'Assistant', newChat: 'Nouveau', search: 'Rechercher...', settings: 'Paramètres' },
    }[language];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && isMobile && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                />
            )}

            {/* Full Sidebar */}
            <AnimatePresence>
                {isOpen && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 left-0 z-50 w-[280px] flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-2xl"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                                    <Sparkles size={18} className="text-white" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-900 dark:text-white">{content.title}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{content.subtitle}</div>
                                </div>
                            </div>
                            {isMobile && (
                                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                                    <X size={18} className="text-gray-500 dark:text-gray-400" />
                                </button>
                            )}
                        </div>

                        {/* New Chat */}
                        <div className="p-3">
                            <button
                                onClick={() => {
                                    onNewChat();
                                    if (isMobile) onClose();
                                }}
                                className="w-full py-2.5 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl active:scale-95 transition-all"
                            >
                                <Plus size={18} /> {content.newChat}
                            </button>
                        </div>

                        {/* Search */}
                        <div className="px-3 pb-3">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    placeholder={content.search}
                                    className="w-full py-2 pl-10 pr-4 rounded-lg text-sm bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {/* Sessions */}
                        <div className="flex-1 overflow-y-auto px-2">
                            {sessions.map((session) => (
                                <button
                                    key={session.id}
                                    onClick={() => {
                                        onSelectSession(session.id);
                                        if (isMobile) onClose();
                                    }}
                                    className={`w-full text-left p-3 rounded-lg mb-1 transition-all ${
                                        currentSessionId === session.id
                                            ? 'bg-gray-100 dark:bg-gray-800'
                                            : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                                    }`}
                                >
                                    <div className="flex items-start gap-2">
                                        <MessageSquare size={16} className="mt-0.5 text-blue-500" />
                                        <div className="text-sm font-medium truncate text-gray-900 dark:text-white">{session.title}</div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="p-3 border-t border-gray-200 dark:border-gray-800">
                            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300">
                                <Settings size={16} /> {content.settings}
                            </button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Collapsed Sidebar (Desktop only) */}
            {!isOpen && !isMobile && (
                <aside className="fixed inset-y-0 left-0 z-40 w-16 flex flex-col items-center bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-lg py-4 gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <Sparkles size={20} className="text-white" />
                    </div>
                    <div className="w-8 h-px bg-gray-200 dark:bg-gray-800 my-2" />
                    <button onClick={onNewChat} className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                        <Plus size={20} />
                    </button>
                    <button className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Home size={20} />
                    </button>
                    <button className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Clock size={20} />
                    </button>
                    <div className="flex-1" />
                    <button className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Settings size={20} />
                    </button>
                </aside>
            )}
        </>
    );
}