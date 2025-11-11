'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>('dark');
    const [mounted, setMounted] = useState(false);

    // Apply theme to document
    const applyTheme = (newTheme: Theme) => {
        const root = document.documentElement;

        // Remove both classes first
        root.classList.remove('light', 'dark');

        // Add the new theme class
        root.classList.add(newTheme);

        console.log('âœ… Theme applied:', newTheme, 'Classes:', root.classList.toString());
    };

    // Initialize theme on mount
    useEffect(() => {
        setMounted(true);

        // Load saved theme or use system preference
        const savedTheme = localStorage.getItem('karim-theme') as Theme | null;

        let initialTheme: Theme;
        if (savedTheme === 'light' || savedTheme === 'dark') {
            initialTheme = savedTheme;
        } else {
            initialTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            localStorage.setItem('karim-theme', initialTheme);
        }

        setTheme(initialTheme);
        applyTheme(initialTheme);
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        console.log('ðŸ”„ Toggling theme:', theme, 'â†’', newTheme);

        setTheme(newTheme);
        localStorage.setItem('karim-theme', newTheme);
        applyTheme(newTheme);
    };

    // Prevent flash of unstyled content
    if (!mounted) {
        return null;
    }

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
}