import React, { useState } from 'react';
import { SplitPage } from '../lib/pdf-utils';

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
            await onDownloadSelected(pages, baseFileName);
        }
    };

    if (splitPages.length === 0) {
        return null;
    }

    const allSelected = selectedPages.size === splitPages.length;
    const someSelected = selectedPages.size > 0;

    return (
        <div className="space-y-6">
            {/* 전체 다운로드 섹션 */}
            <div className="bg-card rounded-lg shadow p-6 border border-border">
                <h3 className="text-lg font-semibold text-card-foreground mb-4">
                    전체 페이지 다운로드
                </h3>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={onDownloadAll}
                        disabled={isProcessing}
                        className="bg-primary hover:bg-primary/90 disabled:bg-muted text-primary-foreground px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                        전체 ZIP 다운로드 ({splitPages.length}페이지)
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
                                disabled={isProcessing}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-muted text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                선택된 {selectedPages.size}페이지 ZIP 다운로드
                            </button>
                        )}
                    </div>
                </div>

                {/* 페이지 선택 그리드 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {splitPages.map((page) => (
                        <div
                            key={page.pageNumber}
                            className="relative border border-border rounded-lg p-3 hover:border-primary/50 transition-colors bg-muted/50"
                        >
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedPages.has(page.pageNumber)}
                                    onChange={() => handlePageSelect(page.pageNumber)}
                                    className="rounded border-border text-primary focus:ring-primary"
                                />
                                <span className="text-sm font-medium text-card-foreground">
                                    페이지 {page.pageNumber}
                                </span>
                            </label>

                            {/* 개별 다운로드 버튼 */}
                            <button
                                onClick={() => onDownloadPage(page)}
                                disabled={isProcessing}
                                className="mt-2 w-full bg-muted hover:bg-muted/80 disabled:bg-muted/30 text-muted-foreground px-3 py-1 rounded text-xs font-medium transition-colors"
                            >
                                개별 다운로드
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
