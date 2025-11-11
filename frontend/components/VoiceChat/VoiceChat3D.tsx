'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { Mic, MicOff } from 'lucide-react';

interface VoiceChat3DProps {
    language: 'ar' | 'en' | 'fr';
    sessionId: string;
    onClose: () => void;
}

// Animated Lawyer Face
function LawyerFace({ isSpeaking }: { isSpeaking: boolean }) {
    const groupRef = useRef<THREE.Group>(null);
    const jawRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (!groupRef.current) return;

        // Breathing
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.02;

        // Jaw movement when speaking
        if (jawRef.current && isSpeaking) {
            const openAmount = Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.12;
            jawRef.current.position.y = -0.15 - openAmount;
        } else if (jawRef.current) {
            jawRef.current.position.y = THREE.MathUtils.lerp(jawRef.current.position.y, -0.15, 0.1);
        }
    });

    return (
        <group ref={groupRef}>
            {/* Head */}
            <mesh castShadow>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial color="#d4a574" roughness={0.6} />
            </mesh>

            {/* Hair */}
            <mesh position={[0, 0.5, -0.1]} castShadow>
                <sphereGeometry args={[1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color="#2c2c2c" roughness={0.8} />
            </mesh>

            {/* Eyes */}
            <group position={[-0.3, 0.2, 0.85]}>
                <mesh>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0, 0.08]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            </group>

            <group position={[0.3, 0.2, 0.85]}>
                <mesh>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, 0, 0.08]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="#1a1a1a" />
                </mesh>
            </group>

            {/* Nose */}
            <mesh position={[0, 0, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.1, 0.3, 8]} />
                <meshStandardMaterial color="#c9956f" />
            </mesh>

            {/* Mouth - Upper */}
            <mesh position={[0, -0.1, 0.9]}>
                <sphereGeometry args={[0.25, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>

            {/* Jaw - Animated */}
            <mesh ref={jawRef} position={[0, -0.3, 0.9]}>
                <sphereGeometry args={[0.23, 16, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>

            {/* Lips */}
            <mesh position={[0, -0.18, 0.98]}>
                <boxGeometry args={[0.3, 0.04, 0.02]} />
                <meshStandardMaterial color="#8b4513" />
            </mesh>
        </group>
    );
}

export default function VoiceChat3D({ language, sessionId, onClose }: VoiceChat3DProps) {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef<any>(null);

    const messages = {
        ar: { listening: 'جاري الاستماع...', speak: 'تحدث الآن', ready: 'جاهز للاستماع' },
        en: { listening: 'Listening...', speak: 'Speak now', ready: 'Ready to listen' },
        fr: { listening: 'Écoute...', speak: 'Parlez maintenant', ready: 'Prêt à écouter' },
    };

    const msg = messages[language];

    // Initialize speech recognition
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US';

            recognitionRef.current.onresult = (event: any) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    if (event.results[i].isFinal) {
                        setTranscript(event.results[i][0].transcript);
                        // Here you would send to API and get response
                        simulateSpeaking();
                    } else {
                        interimTranscript = event.results[i][0].transcript;
                    }
                }
            };

            recognitionRef.current.onerror = () => {
                setIsListening(false);
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [language]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const simulateSpeaking = () => {
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 3000);
    };

    return (
        <div className="h-full w-full bg-gradient-to-b from-background to-muted/30 relative">
            {/* 3D Avatar - Fullscreen */}
            <Canvas camera={{ position: [0, 0, 4], fov: 50 }} shadows>
                <ambientLight intensity={0.5} />
                <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
                <pointLight position={[-5, 3, 3]} intensity={0.4} />

                <Environment preset="city" />

                <LawyerFace isSpeaking={isSpeaking} />

                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    maxPolarAngle={Math.PI / 2}
                    minPolarAngle={Math.PI / 3}
                />
            </Canvas>

            {/* Lawyer Name */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-card/90 backdrop-blur-md px-6 py-3 rounded-lg shadow-xl border border-border">
                <div className="text-center">
                    <div className="text-xl font-bold">Karim Ben Ahmed</div>
                    <div className="text-sm text-muted-foreground">
                        {language === 'ar' ? 'محامي تونسي خبير' : language === 'fr' ? 'Avocat Tunisien Expert' : 'Tunisian Legal Expert'}
                    </div>
                </div>
            </div>

            {/* Status Indicator */}
            <div className="absolute top-32 left-1/2 transform -translate-x-1/2">
                {isSpeaking && (
                    <div className="bg-primary/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl">
                        <div className="flex items-center gap-3">
                            <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                            <span className="text-white font-medium">
                {language === 'ar' ? 'يتحدث...' : language === 'fr' ? 'Parle...' : 'Speaking...'}
              </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Transcript Display */}
            {transcript && (
                <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 max-w-2xl w-full px-4">
                    <div className="bg-card/90 backdrop-blur-md p-6 rounded-lg shadow-xl border border-border">
                        <p className="text-lg">{transcript}</p>
                    </div>
                </div>
            )}

            {/* Microphone Button */}
            <button
                onClick={toggleListening}
                className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all ${
                    isListening
                        ? 'bg-destructive hover:bg-destructive/90 animate-pulse'
                        : 'bg-primary hover:bg-primary/90'
                }`}
            >
                {isListening ? (
                    <MicOff className="w-10 h-10 text-white" />
                ) : (
                    <Mic className="w-10 h-10 text-white" />
                )}
            </button>

            {/* Status Text */}
            <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 text-center">
                <p className="text-lg font-medium">
                    {isListening ? msg.speak : msg.ready}
                </p>
            </div>
        </div>
    );
}