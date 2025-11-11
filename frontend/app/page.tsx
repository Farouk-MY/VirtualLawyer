'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ChatBox from '@/components/ChatInterface/ChatBox';
import VoiceMode from '@/components/VoiceMode';
import { motion } from 'framer-motion';

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [language, setLanguage] = useState<'ar' | 'en' | 'fr'>('ar');
    const [sessionId, setSessionId] = useState(`session-${Date.now()}`);
    const [currentSessionId, setCurrentSessionId] = useState('1');
    const [isMobile, setIsMobile] = useState(false);
    const [voiceModeOpen, setVoiceModeOpen] = useState(false);

    const [sessions] = useState([
        { id: '1', title: 'حقوق العامل في تونس', date: new Date().toISOString() },
        { id: '2', title: 'عقد العمل', date: new Date(Date.now() - 86400000).toISOString() },
    ]);

    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
            if (mobile) setSidebarOpen(false);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <>
            <div className="h-screen flex overflow-hidden bg-white dark:bg-gray-950">
                <Sidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    language={language}
                    sessions={sessions}
                    currentSessionId={currentSessionId}
                    onNewChat={() => {
                        const newId = `session-${Date.now()}`;
                        setSessionId(newId);
                        setCurrentSessionId(newId);
                    }}
                    onSelectSession={setCurrentSessionId}
                />

                <div className="flex-1 flex flex-col">
                    <Header
                        language={language}
                        onLanguageChange={setLanguage}
                        sidebarOpen={sidebarOpen}
                        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                        onVoiceClick={() => setVoiceModeOpen(true)}
                    />

                    <motion.main
                        animate={{
                            marginLeft: !isMobile && sidebarOpen ? '280px' : !isMobile && !sidebarOpen ? '64px' : '0px',
                        }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="flex-1 overflow-hidden"
                    >
                        <ChatBox language={language} sessionId={sessionId} />
                    </motion.main>
                </div>
            </div>

            {/* Voice Mode - Fullscreen Overlay */}
            <VoiceMode
                isOpen={voiceModeOpen}
                onClose={() => setVoiceModeOpen(false)}
                language={language}
            />
        </>
    );
}