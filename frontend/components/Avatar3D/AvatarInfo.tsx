'use client';

import React from 'react';
import { Scale, BookOpen, Shield } from 'lucide-react';

interface AvatarInfoProps {
    language: 'ar' | 'en' | 'fr';
}

export default function AvatarInfo({ language }: AvatarInfoProps) {
    const content = {
        ar: {
            title: 'محاميك الافتراضي',
            subtitle: 'متخصص في القانون التونسي',
            features: [
                { icon: Scale, text: 'خبير في القانون التونسي' },
                { icon: BookOpen, text: 'متعدد اللغات' },
                { icon: Shield, text: 'معلومات موثوقة' },
            ],
        },
        en: {
            title: 'Your Virtual Lawyer',
            subtitle: 'Specialized in Tunisian Law',
            features: [
                { icon: Scale, text: 'Expert in Tunisian Law' },
                { icon: BookOpen, text: 'Multilingual Support' },
                { icon: Shield, text: 'Reliable Information' },
            ],
        },
        fr: {
            title: 'Votre Avocat Virtuel',
            subtitle: 'Spécialisé en Droit Tunisien',
            features: [
                { icon: Scale, text: 'Expert en Droit Tunisien' },
                { icon: BookOpen, text: 'Support Multilingue' },
                { icon: Shield, text: 'Informations Fiables' },
            ],
        },
    };

    const { title, subtitle, features } = content[language];

    return (
        <div className="p-6 space-y-4">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                <p className="text-gray-600 mt-1">{subtitle}</p>
            </div>

            <div className="space-y-3 mt-6">
                {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                        <div
                            key={index}
                            className="flex items-center gap-3 bg-white p-3 rounded-lg shadow-sm border border-gray-100"
                        >
                            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <Icon className="w-5 h-5 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                {feature.text}
              </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}