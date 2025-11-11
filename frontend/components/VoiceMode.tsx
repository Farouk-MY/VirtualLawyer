'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, MicOff, Volume2 } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

interface VoiceModeProps {
    isOpen: boolean;
    onClose: () => void;
    language: 'ar' | 'en' | 'fr';
}

// 3D Lawyer Avatar (same as LawyerAvatar but optimized for voice)
function VoiceLawyerAvatar({ isSpeaking }: { isSpeaking: boolean }) {
    const groupRef = useRef<THREE.Group>(null);
    const headRef = useRef<THREE.Mesh>(null);
    const jawRef = useRef<THREE.Mesh>(null);
    const eyeLeftRef = useRef<THREE.Mesh>(null);
    const eyeRightRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!groupRef.current) return;

        // Breathing animation
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.03;

        // Head movement when speaking
        if (headRef.current && isSpeaking) {
            headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.08;
            headRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 1.5) * 0.04;
        }

        // Jaw movement (talking)
        if (jawRef.current && isSpeaking) {
            const openAmount = Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.15;
            jawRef.current.position.y = 1.25 - openAmount;
        } else if (jawRef.current) {
            jawRef.current.position.y = THREE.MathUtils.lerp(jawRef.current.position.y, 1.25, 0.1);
        }

        // Blinking
        if (eyeLeftRef.current && eyeRightRef.current && !isSpeaking) {
            const blinkTime = state.clock.elapsedTime % 5;
            if (blinkTime > 4.8 && blinkTime < 4.95) {
                const scale = 1 - ((blinkTime - 4.8) / 0.15);
                eyeLeftRef.current.scale.y = scale;
                eyeRightRef.current.scale.y = scale;
            } else {
                eyeLeftRef.current.scale.y = THREE.MathUtils.lerp(eyeLeftRef.current.scale.y, 1, 0.3);
                eyeRightRef.current.scale.y = THREE.MathUtils.lerp(eyeRightRef.current.scale.y, 1, 0.3);
            }
        }
    });

    return (
        <group ref={groupRef} position={[0, -1.2, 0]}>
            {/* Head */}
            <group ref={headRef} position={[0, 1.5, 0]}>
                <mesh castShadow>
                    <sphereGeometry args={[0.45, 32, 32]} />
                    <meshStandardMaterial color="#d4a574" roughness={0.6} metalness={0.1} />
                </mesh>

                {/* Hair */}
                <mesh position={[0, 0.25, -0.05]} castShadow>
                    <sphereGeometry args={[0.47, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                    <meshStandardMaterial color="#2c2c2c" roughness={0.8} />
                </mesh>

                {/* Eyes - Left */}
                <group position={[-0.15, 0.1, 0.35]}>
                    <mesh castShadow>
                        <sphereGeometry args={[0.08, 16, 16]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh ref={eyeLeftRef} position={[0, 0, 0.04]}>
                        <sphereGeometry args={[0.045, 16, 16]} />
                        <meshStandardMaterial color="#1a1a1a" />
                    </mesh>
                </group>

                {/* Eyes - Right */}
                <group position={[0.15, 0.1, 0.35]}>
                    <mesh castShadow>
                        <sphereGeometry args={[0.08, 16, 16]} />
                        <meshStandardMaterial color="#ffffff" />
                    </mesh>
                    <mesh ref={eyeRightRef} position={[0, 0, 0.04]}>
                        <sphereGeometry args={[0.045, 16, 16]} />
                        <meshStandardMaterial color="#1a1a1a" />
                    </mesh>
                </group>

                {/* Nose */}
                <mesh position={[0, 0.02, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
                    <coneGeometry args={[0.05, 0.15, 8]} />
                    <meshStandardMaterial color="#c9956f" roughness={0.7} />
                </mesh>

                {/* Jaw */}
                <mesh ref={jawRef} position={[0, -0.15, 0.35]}>
                    <sphereGeometry args={[0.13, 16, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
                    <meshStandardMaterial color="#d4a574" roughness={0.6} />
                </mesh>
            </group>

            {/* Neck */}
            <mesh position={[0, 1.0, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.18, 0.35, 16]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>

            {/* Suit */}
            <group position={[0, 0.3, 0]}>
                <mesh castShadow>
                    <boxGeometry args={[0.9, 1.2, 0.5]} />
                    <meshStandardMaterial color="#1a1a2e" roughness={0.4} metalness={0.1} />
                </mesh>
            </group>
        </group>
    );
}

export default function VoiceMode({ isOpen, onClose, language }: VoiceModeProps) {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [response, setResponse] = useState('');
    const recognitionRef = useRef<any>(null);

    const content = {
        ar: {
            title: 'كريم - محاميك الذكي',
            subtitle: 'تحدث الآن، أنا أستمع',
            listening: 'جاري الاستماع...',
            thinking: 'جاري التفكير...',
            speaking: 'يتحدث...',
            tapToSpeak: 'اضغط للتحدث',
            close: 'إغلاق',
        },
        en: {
            title: 'Karim - Your AI Lawyer',
            subtitle: 'Speak now, I\'m listening',
            listening: 'Listening...',
            thinking: 'Thinking...',
            speaking: 'Speaking...',
            tapToSpeak: 'Tap to speak',
            close: 'Close',
        },
        fr: {
            title: 'Karim - Votre Avocat IA',
            subtitle: 'Parlez maintenant, j\'écoute',
            listening: 'Écoute...',
            thinking: 'Réflexion...',
            speaking: 'Parle...',
            tapToSpeak: 'Appuyez pour parler',
            close: 'Fermer',
        },
    };

    const txt = content[language];

    // Initialize speech recognition
    useEffect(() => {
        if (!isOpen) return;

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US';

        recognitionRef.current.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript = event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setTranscript(finalTranscript);
                handleVoiceInput(finalTranscript);
            }
        };

        recognitionRef.current.onerror = () => {
            setIsListening(false);
        };

        recognitionRef.current.onend = () => {
            setIsListening(false);
        };

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [isOpen, language]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            setTranscript('');
            setResponse('');
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const handleVoiceInput = async (text: string) => {
        // Simulate AI thinking
        setIsSpeaking(true);

        // Simulate response (replace with actual API call)
        setTimeout(() => {
            const demoResponse = language === 'ar'
                ? 'شكراً على سؤالك. بناءً على القانون التونسي، يمكنني مساعدتك في هذا الموضوع...'
                : language === 'fr'
                    ? 'Merci pour votre question. Selon le droit tunisien, je peux vous aider sur ce sujet...'
                    : 'Thank you for your question. According to Tunisian law, I can help you with this matter...';

            setResponse(demoResponse);

            // Simulate speaking duration
            setTimeout(() => {
                setIsSpeaking(false);
            }, 3000);
        }, 1000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-gradient-to-b from-gray-950 to-gray-900"
                >
                    {/* Close Button */}
                    <motion.button
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={onClose}
                        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors"
                    >
                        <X size={24} className="text-white" />
                    </motion.button>

                    {/* Title */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10"
                    >
                        <h1 className="text-xl sm:text-2xl font-bold text-white">{txt.title}</h1>
                        <p className="text-sm text-gray-400 mt-1">{txt.subtitle}</p>
                    </motion.div>

                    {/* 3D Avatar - Fullscreen */}
                    <div className="absolute inset-0">
                        <Canvas
                            camera={{ position: [0, 0.5, 3], fov: 45 }}
                            shadows
                            gl={{ antialias: true, alpha: true }}
                        >
                            <ambientLight intensity={0.4} />
                            <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
                            <pointLight position={[-5, 3, -5]} intensity={0.4} color="#fff5e1" />

                            <Environment preset="city" />
                            <VoiceLawyerAvatar isSpeaking={isSpeaking} />

                            <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={10} blur={2} far={4} />

                            <OrbitControls
                                enableZoom={true}
                                enablePan={false}
                                minDistance={2}
                                maxDistance={6}
                                maxPolarAngle={Math.PI / 2}
                                minPolarAngle={Math.PI / 4}
                                target={[0, 0.5, 0]}
                            />
                        </Canvas>
                    </div>

                    {/* Status Indicator */}
                    <AnimatePresence>
                        {(isListening || isSpeaking) && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                className="absolute top-24 sm:top-28 left-1/2 transform -translate-x-1/2"
                            >
                                <div className="bg-blue-500/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl">
                                    <div className="flex items-center gap-3">
                                        {isListening ? (
                                            <>
                                                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                                <span className="text-white font-medium">{txt.listening}</span>
                                            </>
                                        ) : (
                                            <>
                                                <Volume2 size={18} className="text-white" />
                                                <span className="text-white font-medium">{txt.speaking}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Transcript Display */}
                    <AnimatePresence>
                        {transcript && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="absolute bottom-32 sm:bottom-40 left-4 right-4 sm:left-1/2 sm:right-auto sm:transform sm:-translate-x-1/2 sm:max-w-2xl"
                            >
                                <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-white/20 shadow-2xl">
                                    <p className="text-white text-sm sm:text-base" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                                        {transcript}
                                    </p>
                                    {response && (
                                        <p className="text-blue-300 text-sm sm:text-base mt-4 pt-4 border-t border-white/20" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                                            {response}
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Microphone Button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleListening}
                        className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-2xl transition-all ${
                            isListening
                                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                                : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-blue-500/50'
                        }`}
                    >
                        {isListening ? (
                            <MicOff className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        ) : (
                            <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        )}
                    </motion.button>

                    {/* Instruction Text */}
                    {!isListening && !transcript && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="absolute bottom-28 sm:bottom-32 left-1/2 transform -translate-x-1/2 text-center"
                        >
                            <p className="text-gray-400 text-sm sm:text-base font-medium">
                                {txt.tapToSpeak}
                            </p>
                        </motion.div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}