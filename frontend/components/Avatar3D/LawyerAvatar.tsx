'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarProps {
    isSpeaking: boolean;
}

function ProfessionalLawyerAvatar({ isSpeaking }: AvatarProps) {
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
                {/* Face */}
                <mesh castShadow>
                    <sphereGeometry args={[0.45, 32, 32]} />
                    <meshStandardMaterial color="#d4a574" roughness={0.6} metalness={0.1} />
                </mesh>

                {/* Hair */}
                <mesh position={[0, 0.25, -0.05]} castShadow>
                    <sphereGeometry args={[0.47, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                    <meshStandardMaterial color="#2c2c2c" roughness={0.8} />
                </mesh>

                {/* Forehead highlight */}
                <mesh position={[0, 0.15, 0.42]}>
                    <sphereGeometry args={[0.1, 16, 16]} />
                    <meshStandardMaterial color="#e0b896" transparent opacity={0.3} />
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
                    {/* Pupil highlight */}
                    <mesh position={[0.02, 0.02, 0.08]}>
                        <sphereGeometry args={[0.015, 8, 8]} />
                        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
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
                    {/* Pupil highlight */}
                    <mesh position={[-0.02, 0.02, 0.08]}>
                        <sphereGeometry args={[0.015, 8, 8]} />
                        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
                    </mesh>
                </group>

                {/* Eyebrows */}
                <mesh position={[-0.15, 0.22, 0.38]} rotation={[0, 0, -0.1]}>
                    <boxGeometry args={[0.12, 0.02, 0.02]} />
                    <meshStandardMaterial color="#2c2c2c" />
                </mesh>
                <mesh position={[0.15, 0.22, 0.38]} rotation={[0, 0, 0.1]}>
                    <boxGeometry args={[0.12, 0.02, 0.02]} />
                    <meshStandardMaterial color="#2c2c2c" />
                </mesh>

                {/* Nose */}
                <mesh position={[0, 0.02, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
                    <coneGeometry args={[0.05, 0.15, 8]} />
                    <meshStandardMaterial color="#c9956f" roughness={0.7} />
                </mesh>

                {/* Upper Jaw (static) */}
                <mesh position={[0, -0.05, 0.35]}>
                    <sphereGeometry args={[0.15, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                    <meshStandardMaterial color="#d4a574" roughness={0.6} />
                </mesh>

                {/* Lower Jaw (animated) */}
                <mesh ref={jawRef} position={[0, -0.15, 0.35]}>
                    <sphereGeometry args={[0.13, 16, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
                    <meshStandardMaterial color="#d4a574" roughness={0.6} />
                </mesh>

                {/* Mouth */}
                <mesh position={[0, -0.08, 0.43]}>
                    <boxGeometry args={[0.15, 0.02, 0.01]} />
                    <meshStandardMaterial color="#8b4513" />
                </mesh>

                {/* Ears */}
                <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 6]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="#d4a574" />
                </mesh>
                <mesh position={[0.42, 0, 0]} rotation={[0, 0, -Math.PI / 6]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="#d4a574" />
                </mesh>
            </group>

            {/* Neck */}
            <mesh position={[0, 1.0, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.18, 0.35, 16]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>

            {/* Collar */}
            <mesh position={[0, 0.85, 0.15]} castShadow>
                <boxGeometry args={[0.5, 0.1, 0.05]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>

            {/* Tie */}
            <group position={[0, 0.6, 0.22]}>
                <mesh position={[0, 0.2, 0]} castShadow>
                    <boxGeometry args={[0.08, 0.15, 0.02]} />
                    <meshStandardMaterial color="#8b0000" roughness={0.3} metalness={0.2} />
                </mesh>
                <mesh castShadow>
                    <coneGeometry args={[0.1, 0.4, 4]} />
                    <meshStandardMaterial color="#8b0000" roughness={0.3} metalness={0.2} />
                </mesh>
            </group>

            {/* Suit Jacket */}
            <group position={[0, 0.3, 0]}>
                <mesh castShadow>
                    <boxGeometry args={[0.9, 1.2, 0.5]} />
                    <meshStandardMaterial color="#1a1a2e" roughness={0.4} metalness={0.1} />
                </mesh>

                {/* Lapels */}
                <mesh position={[-0.25, 0.4, 0.26]} rotation={[0, 0.3, 0]} castShadow>
                    <boxGeometry args={[0.15, 0.5, 0.02]} />
                    <meshStandardMaterial color="#16213e" roughness={0.3} />
                </mesh>
                <mesh position={[0.25, 0.4, 0.26]} rotation={[0, -0.3, 0]} castShadow>
                    <boxGeometry args={[0.15, 0.5, 0.02]} />
                    <meshStandardMaterial color="#16213e" roughness={0.3} />
                </mesh>

                {/* Buttons */}
                {[0.15, 0, -0.15].map((y, i) => (
                    <mesh key={i} position={[0, y, 0.26]} castShadow>
                        <cylinderGeometry args={[0.025, 0.025, 0.01, 16]} />
                        <meshStandardMaterial color="#000000" metalness={0.8} roughness={0.2} />
                    </mesh>
                ))}
            </group>

            {/* Shoulders */}
            <mesh position={[-0.5, 0.7, 0]} rotation={[0, 0, -0.3]} castShadow>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshStandardMaterial color="#1a1a2e" />
            </mesh>
            <mesh position={[0.5, 0.7, 0]} rotation={[0, 0, 0.3]} castShadow>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshStandardMaterial color="#1a1a2e" />
            </mesh>

            {/* Arms */}
            <mesh position={[-0.55, 0.2, 0]} rotation={[0, 0, 0.2]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 0.8, 16]} />
                <meshStandardMaterial color="#1a1a2e" />
            </mesh>
            <mesh position={[0.55, 0.2, 0]} rotation={[0, 0, -0.2]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 0.8, 16]} />
                <meshStandardMaterial color="#1a1a2e" />
            </mesh>

            {/* Hands */}
            <mesh position={[-0.6, -0.2, 0]} castShadow>
                <sphereGeometry args={[0.1, 16, 16]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>
            <mesh position={[0.6, -0.2, 0]} castShadow>
                <sphereGeometry args={[0.1, 16, 16]} />
                <meshStandardMaterial color="#d4a574" />
            </mesh>

            {/* Legal Badge */}
            <group position={[0.35, 0.7, 0.26]}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.08, 0.08, 0.01, 32]} />
                    <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
                </mesh>
                {/* Scales symbol */}
                <mesh position={[0, 0, 0.01]}>
                    <boxGeometry args={[0.08, 0.01, 0.005]} />
                    <meshStandardMaterial color="#8b4513" />
                </mesh>
                <mesh position={[-0.03, -0.02, 0.01]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.005, 8]} />
                    <meshStandardMaterial color="#8b4513" />
                </mesh>
                <mesh position={[0.03, -0.02, 0.01]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.005, 8]} />
                    <meshStandardMaterial color="#8b4513" />
                </mesh>
            </group>
        </group>
    );
}

export default function LawyerAvatar({ isSpeaking }: AvatarProps) {
    return (
        <div className="h-full w-full relative bg-gradient-to-b from-background to-muted/30">
            <Canvas
                camera={{ position: [0, 0.5, 3], fov: 45 }}
                shadows
                gl={{ antialias: true, alpha: true }}
            >
                {/* Lighting Setup */}
                <ambientLight intensity={0.4} />
                <directionalLight
                    position={[5, 5, 5]}
                    intensity={1}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                    shadow-camera-far={50}
                    shadow-camera-left={-10}
                    shadow-camera-right={10}
                    shadow-camera-top={10}
                    shadow-camera-bottom={-10}
                />
                <pointLight position={[-5, 3, -5]} intensity={0.4} color="#fff5e1" />
                <spotLight
                    position={[0, 5, 0]}
                    angle={0.3}
                    penumbra={1}
                    intensity={0.5}
                    castShadow
                />

                {/* Environment */}
                <Environment preset="city" />

                {/* Avatar */}
                <ProfessionalLawyerAvatar isSpeaking={isSpeaking} />

                {/* Ground Shadow */}
                <ContactShadows
                    position={[0, -1.2, 0]}
                    opacity={0.5}
                    scale={10}
                    blur={2}
                    far={4}
                />

                {/* Controls */}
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

            {/* Speaking Indicator */}
            {isSpeaking && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-card/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl border border-border animate-in">
                    <div className="flex items-center gap-3">
                        <div className="flex space-x-1">
                            <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce"></div>
                            <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2.5 h-2.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-sm font-semibold text-foreground">Karim is speaking...</span>
                    </div>
                </div>
            )}


        </div>
    );
}