'use client';

import React, { useEffect, useState } from 'react';

interface AdBannerProps {
    adSlot: string;
    adFormat?: 'auto' | 'fluid';
    className?: string;
    title?: string;
    description?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
    adSlot,
    adFormat = 'auto',
    className = '',
    title = '광고',
    description = '광고를 보고 다운로드를 시작합니다'
}) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        // Google AdSense가 로드되었는지 확인
        if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
            try {
                (window as any).adsbygoogle = (window as any).adsbygoogle || [];
                (window as any).adsbygoogle.push({});
                setIsLoaded(true);
            } catch (error) {
                console.error('AdSense 광고 로드 실패:', error);
                setHasError(true);
            }
        } else {
            // AdSense가 아직 로드되지 않은 경우
            const checkAdSense = setInterval(() => {
                if ((window as any).adsbygoogle) {
                    try {
                        (window as any).adsbygoogle = (window as any).adsbygoogle || [];
                        (window as any).adsbygoogle.push({});
                        setIsLoaded(true);
                        clearInterval(checkAdSense);
                    } catch (error) {
                        console.error('AdSense 광고 로드 실패:', error);
                        setHasError(true);
                        clearInterval(checkAdSense);
                    }
                }
            }, 100);

            // 10초 후 타임아웃
            setTimeout(() => {
                clearInterval(checkAdSense);
                if (!isLoaded) {
                    setHasError(true);
                }
            }, 10000);
        }
    }, [adSlot, isLoaded]);

    if (hasError) {
        return (
            <div className={`bg-card rounded-lg shadow p-4 border border-border ${className}`}>
                <div className="text-center py-8">
                    <div className="text-muted-foreground text-sm mb-2">
                        광고를 불러올 수 없습니다
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-primary hover:text-primary/80 text-sm font-medium"
                    >
                        새로고침
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`bg-card rounded-lg shadow p-4 border border-border ${className}`}>
            {title && (
                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    {title}
                </h4>
            )}
            {description && (
                <p className="text-xs text-muted-foreground mb-3">
                    {description}
                </p>
            )}

            {!isLoaded && (
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            )}

            <ins
                className="adsbygoogle"
                style={{ display: 'block' }}
                data-ad-client="ca-pub-6585075294818685"
                data-ad-slot={4874857385}
                data-ad-format="auto"
                data-full-width-responsive="true"
            />
        </div>
    );
};
