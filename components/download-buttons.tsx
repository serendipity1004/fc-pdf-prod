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
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    전체 페이지 다운로드
                </h3>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={onDownloadAll}
                        disabled={isProcessing}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                        전체 ZIP 다운로드 ({splitPages.length}페이지)
                    </button>
                </div>
            </div>

            {/* 선택 다운로드 섹션 */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                        선택 페이지 다운로드
                    </h3>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleSelectAll}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            {allSelected ? '전체 해제' : '전체 선택'}
                        </button>
                        {someSelected && (
                            <button
                                onClick={handleDownloadSelected}
                                disabled={isProcessing}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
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
                            className="relative border rounded-lg p-3 hover:border-blue-300 transition-colors"
                        >
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedPages.has(page.pageNumber)}
                                    onChange={() => handlePageSelect(page.pageNumber)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    페이지 {page.pageNumber}
                                </span>
                            </label>

                            {/* 개별 다운로드 버튼 */}
                            <button
                                onClick={() => onDownloadPage(page)}
                                disabled={isProcessing}
                                className="mt-2 w-full bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 text-gray-700 px-3 py-1 rounded text-xs font-medium transition-colors"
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
