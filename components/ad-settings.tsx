'use client';

import React, { useState, useEffect } from 'react';

interface AdSettingsProps {
    onSettingsChange: (settings: AdSettings) => void;
    className?: string;
}

export interface AdSettings {
    enabled: boolean;
    delay: number;
    duration: number;
    showBeforeDownload: boolean;
}

const defaultSettings: AdSettings = {
    enabled: true,
    delay: 3000,
    duration: 8000,
    showBeforeDownload: true
};

export const AdSettings: React.FC<AdSettingsProps> = ({
    onSettingsChange,
    className = ''
}) => {
    const [settings, setSettings] = useState<AdSettings>(defaultSettings);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        // 로컬 스토리지에서 설정 불러오기
        const savedSettings = localStorage.getItem('ad-settings');
        if (savedSettings) {
            try {
                const parsed = JSON.parse(savedSettings);
                setSettings({ ...defaultSettings, ...parsed });
                onSettingsChange({ ...defaultSettings, ...parsed });
            } catch (error) {
                console.error('광고 설정 로드 실패:', error);
            }
        } else {
            onSettingsChange(defaultSettings);
        }
    }, [onSettingsChange]);

    const handleSettingChange = (key: keyof AdSettings, value: boolean | number) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        onSettingsChange(newSettings);

        // 로컬 스토리지에 저장
        localStorage.setItem('ad-settings', JSON.stringify(newSettings));
    };

    const resetSettings = () => {
        setSettings(defaultSettings);
        onSettingsChange(defaultSettings);
        localStorage.setItem('ad-settings', JSON.stringify(defaultSettings));
    };

    return (
        <div className={`relative ${className}`}>
            {/* 설정 토글 버튼 */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-card-foreground transition-colors"
                title="광고 설정"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                광고 설정
            </button>

            {/* 설정 패널 */}
            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-card border border-border rounded-lg shadow-lg p-4 z-50">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-card-foreground">광고 설정</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-muted-foreground hover:text-card-foreground"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-4">
                        {/* 광고 활성화 */}
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-card-foreground">
                                광고 표시
                            </label>
                            <input
                                type="checkbox"
                                checked={settings.enabled}
                                onChange={(e) => handleSettingChange('enabled', e.target.checked)}
                                className="rounded border-border text-primary focus:ring-primary focus:ring-2"
                            />
                        </div>

                        {/* 다운로드 전 광고 표시 */}
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-card-foreground">
                                다운로드 전 광고
                            </label>
                            <input
                                type="checkbox"
                                checked={settings.showBeforeDownload}
                                onChange={(e) => handleSettingChange('showBeforeDownload', e.target.checked)}
                                disabled={!settings.enabled}
                                className="rounded border-border text-primary focus:ring-primary focus:ring-2 disabled:opacity-50"
                            />
                        </div>

                        {/* 광고 지연 시간 */}
                        <div>
                            <label className="text-sm font-medium text-card-foreground block mb-2">
                                광고 표시 시간: {settings.delay / 1000}초
                            </label>
                            <input
                                type="range"
                                min="1000"
                                max="10000"
                                step="1000"
                                value={settings.delay}
                                onChange={(e) => handleSettingChange('delay', parseInt(e.target.value))}
                                disabled={!settings.enabled || !settings.showBeforeDownload}
                                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                <span>1초</span>
                                <span>10초</span>
                            </div>
                        </div>

                        {/* 광고 지속 시간 */}
                        <div>
                            <label className="text-sm font-medium text-card-foreground block mb-2">
                                광고 지속 시간: {settings.duration / 1000}초
                            </label>
                            <input
                                type="range"
                                min="3000"
                                max="15000"
                                step="1000"
                                value={settings.duration}
                                onChange={(e) => handleSettingChange('duration', parseInt(e.target.value))}
                                disabled={!settings.enabled}
                                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                <span>3초</span>
                                <span>15초</span>
                            </div>
                        </div>

                        {/* 설정 초기화 */}
                        <div className="pt-4 border-t border-border">
                            <button
                                onClick={resetSettings}
                                className="w-full px-4 py-2 text-sm text-muted-foreground hover:text-card-foreground border border-border rounded-lg hover:bg-muted transition-colors"
                            >
                                기본값으로 초기화
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
