import React, { useState, useCallback, useRef } from 'react';

interface AdConfig {
    enabled: boolean;
    delay: number;      // 광고 표시 후 다운로드까지 대기 시간 (ms)
    duration: number;   // 광고 표시 지속 시간 (ms)
    showBeforeDownload: boolean; // 다운로드 전에 광고 표시 여부
}

interface AdManagerReturn {
    showAd: boolean;
    adCount: number;
    isAdLoading: boolean;
    showAdBeforeAction: (action: () => Promise<void>) => Promise<void>;
    hideAd: () => void;
    resetAdCount: () => void;
}

export const useAdManager = (
    config: AdConfig = {
        enabled: true,
        delay: 3000,
        duration: 8000,
        showBeforeDownload: true
    }
): AdManagerReturn => {
    const [showAd, setShowAd] = useState(false);
    const [adCount, setAdCount] = useState(0);
    const [isAdLoading, setIsAdLoading] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const showAdBeforeAction = useCallback(async (action: () => Promise<void>) => {
        if (!config.enabled || !config.showBeforeDownload) {
            await action();
            return;
        }

        // 기존 타임아웃 정리
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
        }

        setIsAdLoading(true);
        setShowAd(true);
        setAdCount(prev => prev + 1);

        // 설정된 지연 시간 후 액션 실행
        timeoutRef.current = setTimeout(async () => {
            try {
                setIsAdLoading(false);
                await action();

                // 설정된 지속 시간 후 광고 숨김
                hideTimeoutRef.current = setTimeout(() => {
                    setShowAd(false);
                }, config.duration);
            } catch (error) {
                console.error('다운로드 실행 중 오류:', error);
                setIsAdLoading(false);
                setShowAd(false);
            }
        }, config.delay);
    }, [config]);

    const hideAd = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
        }
        setShowAd(false);
        setIsAdLoading(false);
    }, []);

    const resetAdCount = useCallback(() => {
        setAdCount(0);
    }, []);

    // 컴포넌트 언마운트 시 타임아웃 정리
    React.useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
            }
        };
    }, []);

    return {
        showAd,
        adCount,
        isAdLoading,
        showAdBeforeAction,
        hideAd,
        resetAdCount
    };
};
