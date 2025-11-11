import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
    title: 'كريم - المحامي الذكي | Karim - AI Lawyer',
    description: 'Virtual Tunisian Lawyer - AI Legal Assistant for Tunisian Law',
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ar" suppressHydrationWarning>
        <body suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
        </body>
        </html>
    );
}