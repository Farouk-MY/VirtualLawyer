'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Keyboard } from 'lucide-react';

interface VoiceRecorderProps {
    onTranscript: (text: string) => void;
    language: 'ar' | 'en' | 'fr';
    isProcessing: boolean;
}

export default function VoiceRecorder({ onTranscript, language, isProcessing }: VoiceRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [transcript, setTranscript] = useState('');
    const [showTextInput, setShowTextInput] = useState(false);
    const [manualText, setManualText] = useState('');
    const [speechSupported, setSpeechSupported] = useState(true);
    const recognitionRef = useRef<any>(null);

    const messages = {
        ar: {
            requestPermission: 'اضغط للسماح باستخدام الميكروفون',
            listening: 'جاري الاستماع... تحدث الآن',
            processing: 'جاري المعالجة...',
            clickToSpeak: 'اضغط للتحدث',
            clickToStop: 'اضغط للإيقاف',
            send: 'إرسال',
            permissionDenied: 'تم رفض إذن الميكروفون',
            typeInstead: 'أو اكتب سؤالك',
            placeholder: 'اكتب سؤالك القانوني هنا...',
            notSupported: 'التعرف على الصوت غير مدعوم. استخدم الكتابة بدلاً من ذلك.',
        },
        en: {
            requestPermission: 'Click to allow microphone access',
            listening: 'Listening... Speak now',
            processing: 'Processing...',
            clickToSpeak: 'Click to speak',
            clickToStop: 'Click to stop',
            send: 'Send',
            permissionDenied: 'Microphone permission denied',
            typeInstead: 'Or type your question',
            placeholder: 'Type your legal question here...',
            notSupported: 'Speech recognition not supported. Use typing instead.',
        },
        fr: {
            requestPermission: 'Cliquez pour autoriser l\'accès au microphone',
            listening: 'Écoute... Parlez maintenant',
            processing: 'Traitement en cours...',
            clickToSpeak: 'Cliquez pour parler',
            clickToStop: 'Cliquez pour arrêter',
            send: 'Envoyer',
            permissionDenied: 'Permission du microphone refusée',
            typeInstead: 'Ou tapez votre question',
            placeholder: 'Tapez votre question juridique ici...',
            notSupported: 'Reconnaissance vocale non supportée. Utilisez le clavier.',
        },
    };

    const msg = messages[language];

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log('Speech recognition not supported in this browser');
            setSpeechSupported(false);
            setShowTextInput(true);
            return;
        }

        try {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = true;

            const langCode = language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US';
            recognitionRef.current.lang = langCode;

            recognitionRef.current.onresult = (event: any) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + ' ';
                    } else {
                        interimTranscript += transcript;
                    }
                }

                const newTranscript = finalTranscript || interimTranscript;
                setTranscript((prev) => {
                    const updated = prev + newTranscript;
                    return updated;
                });
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                setIsRecording(false);

                if (event.error === 'network') {
                    alert('Network error with speech recognition. Please try typing your question instead.');
                    setShowTextInput(true);
                } else if (event.error === 'not-allowed') {
                    setHasPermission(false);
                }
            };

            recognitionRef.current.onend = () => {
                setIsRecording(false);
            };

            setSpeechSupported(true);
        } catch (error) {
            console.error('Failed to initialize speech recognition:', error);
            setSpeechSupported(false);
            setShowTextInput(true);
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    // Ignore
                }
            }
        };
    }, [language]);

    const requestMicrophonePermission = async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
            setHasPermission(true);
        } catch (error) {
            console.error('Microphone permission denied:', error);
            setHasPermission(false);
            alert(msg.permissionDenied);
            setShowTextInput(true);
        }
    };

    const startRecording = () => {
        if (hasPermission === null) {
            requestMicrophonePermission();
            return;
        }

        if (!hasPermission) {
            alert(msg.permissionDenied);
            setShowTextInput(true);
            return;
        }

        if (recognitionRef.current) {
            try {
                setTranscript('');
                recognitionRef.current.start();
                setIsRecording(true);
            } catch (error) {
                console.error('Failed to start recording:', error);
                setShowTextInput(true);
            }
        }
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                // Ignore
            }
            setIsRecording(false);
        }
    };

    const handleSend = () => {
        const text = showTextInput ? manualText : transcript;
        if (text.trim()) {
            onTranscript(text.trim());
            setTranscript('');
            setManualText('');
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    if (!speechSupported || showTextInput) {
        // Fallback to text input
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 space-y-6">
                <div className="text-center mb-6">
                    <Keyboard className="w-16 h-16 mx-auto mb-4 text-blue-600" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        {language === 'ar' ? 'اكتب سؤالك' : language === 'fr' ? 'Tapez votre question' : 'Type Your Question'}
                    </h2>
                    <p className="text-gray-600">{msg.notSupported}</p>
                </div>

                <div className="w-full max-w-2xl">
          <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={msg.placeholder}
              disabled={isProcessing}
              className="w-full h-48 resize-none rounded-lg border-2 border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 text-lg"
              dir={language === 'ar' ? 'rtl' : 'ltr'}
          />

                    <button
                        onClick={handleSend}
                        disabled={isProcessing || !manualText.trim()}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-colors text-lg"
                    >
                        <Send size={24} />
                        {msg.send}
                    </button>

                    {speechSupported && (
                        <button
                            onClick={() => setShowTextInput(false)}
                            className="mt-4 w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                            <Mic size={18} />
                            {language === 'ar' ? 'جرب الصوت' : language === 'fr' ? 'Essayer la voix' : 'Try Voice'}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-8 space-y-6">
            {/* Voice input UI */}
            <div className="relative">
                <div
                    className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isRecording
                            ? 'bg-red-500 animate-pulse shadow-2xl shadow-red-500/50'
                            : hasPermission
                                ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                                : 'bg-gray-400 cursor-pointer hover:bg-gray-500'
                    }`}
                    onClick={!isProcessing ? toggleRecording : undefined}
                >
                    {isRecording ? (
                        <MicOff className="w-24 h-24 text-white" />
                    ) : (
                        <Mic className="w-24 h-24 text-white" />
                    )}
                </div>

                {isRecording && (
                    <>
                        <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-pulse"></div>
                    </>
                )}
            </div>

            <div className="text-center">
                <p className="text-xl font-semibold text-gray-700">
                    {isProcessing
                        ? msg.processing
                        : isRecording
                            ? msg.listening
                            : hasPermission
                                ? msg.clickToSpeak
                                : msg.requestPermission}
                </p>
            </div>

            {transcript && (
                <div className="w-full max-w-2xl">
                    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-200">
                        <p className="text-gray-800 text-lg" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                            {transcript}
                        </p>
                    </div>

                    <button
                        onClick={handleSend}
                        disabled={isProcessing || !transcript.trim()}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-colors"
                    >
                        <Send size={24} />
                        {msg.send}
                    </button>
                </div>
            )}

            <button
                onClick={() => setShowTextInput(true)}
                className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
            >
                <Keyboard size={18} />
                {msg.typeInstead}
            </button>
        </div>
    );
}