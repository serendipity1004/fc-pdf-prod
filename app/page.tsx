'use client'

import { useState } from 'react'
import { PDFUploader } from '@/components/pdf-uploader'
import { Layout } from '@/components/layout'
import { ProgressIndicator } from '@/components/progress-indicator'
import { ThemeToggle } from '@/components/theme-toggle'
import { usePDFProcessor } from '@/hooks/use-pdf-processor'

export default function Home() {
    const {
        splitPages,
        processingState,
        loadPDF,
        splitAllPages,
        downloadSinglePage,
        downloadAllAsZip,
        reset
    } = usePDFProcessor()

    const handleFileSelect = async (file: File) => {
        try {
            // PDF 로드 후 자동으로 분할 시작
            await loadPDF(file)
            const baseFileName = file.name.replace('.pdf', '')
            await splitAllPages(baseFileName)
        } catch (error) {
            console.error('PDF 처리 실패:', error)
        }
    }

    const handleReset = () => {
        reset()
    }

    return (
        <Layout>
            {/* Theme Toggle - 우상단에 고정 */}
            <div className="fixed top-4 right-4 z-50">
                <ThemeToggle />
            </div>

            <div className="min-h-screen px-4 py-8">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold text-card-foreground mb-6">
                        PDF 페이지 분할 서비스
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                        PDF 파일을 드래그하여 업로드하면 자동으로 페이지별로 분할됩니다
                    </p>
                </div>

                <div className="max-w-7xl mx-auto space-y-12">
                    {/* PDF 업로드 영역 - 분할 중이 아닐 때만 표시 */}
                    {!processingState.isProcessing && splitPages.length === 0 && (
                        <div className="flex justify-center">
                            <PDFUploader
                                onFileSelect={handleFileSelect}
                                isProcessing={false}
                            />
                        </div>
                    )}

                    {/* 진행률 표시 - 분할 중일 때만 표시 */}
                    {processingState.isProcessing && (
                        <div className="max-w-2xl mx-auto">
                            <ProgressIndicator
                                isProcessing={processingState.isProcessing}
                                progress={processingState.progress}
                                currentPage={processingState.currentPage}
                                totalPages={processingState.totalPages}
                                error={processingState.error}
                                onClearError={() => { }}
                            />
                        </div>
                    )}

                    {/* 분할된 페이지 Grid - 분할 완료 후 표시 */}
                    {splitPages.length > 0 && (
                        <div className="bg-card rounded-xl shadow-lg p-8 border border-border">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-semibold text-card-foreground">
                                    분할된 페이지 ({splitPages.length}페이지)
                                </h2>
                                <div className="space-x-4">
                                    <button
                                        onClick={() => downloadAllAsZip()}
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg text-base font-medium transition-colors shadow-md hover:shadow-lg"
                                    >
                                        전체 다운로드 (ZIP)
                                    </button>
                                    <button
                                        onClick={handleReset}
                                        className="text-muted-foreground hover:text-card-foreground text-base font-medium px-6 py-3 border border-border rounded-lg hover:bg-muted transition-colors"
                                    >
                                        새로 시작
                                    </button>
                                </div>
                            </div>

                            {/* 페이지 Grid - 더 넓은 간격과 큰 카드 */}
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
                                {splitPages.map((page, index) => (
                                    <div key={index} className="border border-border rounded-xl p-4 bg-muted hover:shadow-md transition-shadow">
                                        {/* PDF 썸네일 (간단한 아이콘) */}
                                        <div className="w-full h-32 bg-card border border-border rounded-lg flex items-center justify-center mb-4">
                                            <svg className="w-16 h-16 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                            </svg>
                                        </div>

                                        {/* 페이지 정보 */}
                                        <div className="text-center mb-4">
                                            <p className="text-sm font-medium text-card-foreground">
                                                {page.pageNumber}페이지
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {(page.pdfBytes.byteLength / 1024).toFixed(1)} KB
                                            </p>
                                        </div>

                                        {/* 다운로드 버튼 */}
                                        <button
                                            onClick={() => downloadSinglePage(page)}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm hover:shadow-md"
                                        >
                                            다운로드
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    )
}
