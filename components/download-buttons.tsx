'use client';

import React, { useState } from 'react';
import { SplitPage } from '../lib/pdf-utils';
import { PDFThumbnail } from './pdf-thumbnail';
import { AdBanner } from './ad-banner';
import { AdSettings, AdSettings as AdSettingsType } from './ad-settings';
import { useAdManager } from '../hooks/use-ad-manager';

interface DownloadButtonsProps {
    splitPages: SplitPage[];
    baseFileName: string;
    onDownloadPage: (page: SplitPage) => Promise<void>;
    onDownloadAll: () => Promise<void>;
    onDownloadSelected: (pages: SplitPage[], baseFileName: string) => Promise<void>;
    isProcessing: boolean;
}

export const DownloadButtons: React.FC<DownloadButtonsProps> = ({
    splitPages,
    baseFileName,
    onDownloadPage,
    onDownloadAll,
    onDownloadSelected,
    isProcessing
}) => {
    const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
    const [adSettings, setAdSettings] = useState<AdSettingsType>({
        enabled: true,
        delay: 3000,
        duration: 8000,
        showBeforeDownload: true
    });

    // 광고 관리 훅 사용
    const {
        showAd,
        adCount,
        isAdLoading,
        showAdBeforeAction,
        hideAd
    } = useAdManager(adSettings);

    const handlePageSelect = (pageNumber: number) => {
        const newSelected = new Set(selectedPages);
        if (newSelected.has(pageNumber)) {
            newSelected.delete(pageNumber);
        } else {
            newSelected.add(pageNumber);
        }
        setSelectedPages(newSelected);
    };

    const handleSelectAll = () => {
        if (selectedPages.size === splitPages.length) {
            setSelectedPages(new Set());
        } else {
            setSelectedPages(new Set(splitPages.map(page => page.pageNumber)));
        }
    };

    const handleDownloadSelected = async () => {
        const pages = splitPages.filter(page => selectedPages.has(page.pageNumber));
        if (pages.length > 0) {
            await showAdBeforeAction(() => onDownloadSelected(pages, baseFileName));
        }
    };

    if (splitPages.length === 0) {
        return null;
    }

    const allSelected = selectedPages.size === splitPages.length;
    const someSelected = selectedPages.size > 0;

    return (
        <div className="space-y-6">
            {/* 광고 배너 */}
            {showAd && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-card-foreground">
                            광고를 보고 다운로드를 시작하세요
                        </h3>
                        <div className="flex items-center gap-3">
                            <AdSettings
                                onSettingsChange={setAdSettings}
                                className="text-xs"
                            />
                            <button
                                onClick={hideAd}
                                className="text-sm text-muted-foreground hover:text-card-foreground transition-colors"
                            >
                                건너뛰기
                            </button>
                        </div>
                    </div>

                    <AdBanner
                        adSlot="YOUR_AD_SLOT_ID"
                        title="다운로드 전 광고"
                        description={`광고를 ${isAdLoading ? '로딩 중...' : `${adSettings.delay / 1000}초간`} 시청하면 다운로드가 시작됩니다`}
                        className="w-full"
                    />

                    {isAdLoading && (
                        <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                            <p className="text-sm text-muted-foreground">
                                광고 로딩 중... 잠시만 기다려주세요
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* 전체 다운로드 섹션 */}
            <div className="bg-card rounded-lg shadow p-6 border border-border">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-card-foreground">
                        전체 페이지 다운로드
                    </h3>
                    <AdSettings
                        onSettingsChange={setAdSettings}
                    />
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => showAdBeforeAction(onDownloadAll)}
                        disabled={isProcessing || showAd}
                        className="bg-primary hover:bg-primary/90 disabled:bg-muted text-primary-foreground px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                        {showAd ? '광고 시청 중...' : `전체 ZIP 다운로드 (${splitPages.length}페이지)`}
                    </button>
                </div>
            </div>

            {/* 선택 다운로드 섹션 */}
            <div className="bg-card rounded-lg shadow p-6 border border-border">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-card-foreground">
                        선택 페이지 다운로드
                    </h3>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleSelectAll}
                            className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                        >
                            {allSelected ? '전체 해제' : '전체 선택'}
                        </button>
                        {someSelected && (
                            <button
                                onClick={handleDownloadSelected}
                                disabled={isProcessing || showAd}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-muted text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                {showAd ? '광고 시청 중...' : `선택된 ${selectedPages.size}페이지 ZIP 다운로드`}
                            </button>
                        )}
                    </div>
                </div>

                {/* 페이지 선택 그리드 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {splitPages.map((page) => {
                        console.log(`DownloadButtons: 페이지 ${page.pageNumber} 렌더링`, {
                            hasThumbnail: !!page.thumbnail,
                            thumbnailLength: page.thumbnail?.length || 0,
                            thumbnailPreview: page.thumbnail ? page.thumbnail.substring(0, 50) + '...' : '없음'
                        });

                        return (
                            <div
                                key={page.pageNumber}
                                className="relative border border-border rounded-lg p-4 hover:border-primary/50 transition-all duration-200 bg-card hover:bg-muted/30 hover:shadow-md"
                            >
                                {/* 썸네일 */}
                                <div className="mb-3">
                                    <PDFThumbnail
                                        page={page}
                                        className="w-full h-36"
                                    />
                                </div>

                                {/* 체크박스와 페이지 번호 */}
                                <div className="flex items-center justify-between mb-3">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedPages.has(page.pageNumber)}
                                            onChange={() => handlePageSelect(page.pageNumber)}
                                            className="rounded border-border text-primary focus:ring-primary focus:ring-2"
                                        />
                                        <span className="text-sm font-medium text-card-foreground">
                                            페이지 {page.pageNumber}
                                        </span>
                                    </label>
                                </div>

                                {/* 개별 다운로드 버튼 */}
                                <button
                                    onClick={() => showAdBeforeAction(() => onDownloadPage(page))}
                                    disabled={isProcessing || showAd}
                                    className="w-full bg-primary/10 hover:bg-primary/20 disabled:bg-muted/30 text-primary hover:text-primary/80 disabled:text-muted-foreground px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-primary/20 hover:border-primary/40"
                                >
                                    {showAd ? '광고 시청 중...' : (isProcessing ? '처리 중...' : '개별 다운로드')}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 광고 통계 (선택사항) */}
            {adCount > 0 && (
                <div className="text-center text-xs text-muted-foreground">
                    오늘 {adCount}개의 광고를 시청했습니다
                </div>
            )}
        </div>
    );
};
