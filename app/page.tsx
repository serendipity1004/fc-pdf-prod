'use client'

import { useState } from 'react'
import { PDFDropZone } from '@/components/pdf-drop-zone'
import { Layout } from '@/components/layout'
import { ProgressIndicator } from '@/components/progress-indicator'
import { ThemeToggle } from '@/components/theme-toggle'
import { InteractiveRobotSpline } from '@/components/ui/interactive-3d-robot'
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
            // 기존 분할 결과가 있으면 초기화
            if (splitPages.length > 0) {
                reset()
            }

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

    const ROBOT_SCENE_URL = "https://prod.spline.design/PyzDhpQ9E5f1E3MT/scene.splinecode";

    return (
        <Layout>
            {/* Theme Toggle - 우상단에 고정 */}
            <div className="fixed top-4 right-4 z-50">
                <ThemeToggle />
            </div>

            <div className="relative min-h-screen overflow-hidden">
                {/* 3D 로봇 배경 - 분할 시작 전에만 표시 */}
                {splitPages.length === 0 && !processingState.isProcessing && (
                    <div className="absolute inset-0 z-0">
                        <InteractiveRobotSpline
                            scene={ROBOT_SCENE_URL}
                            className="w-full h-full"
                        />
                    </div>
                )}

                {/* 메인 콘텐츠 */}
                <div className="relative z-20 min-h-screen px-4 py-8">
                    {/* 헤더 - 분할 시작 전에만 표시 */}
                    {splitPages.length === 0 && !processingState.isProcessing && (
                        <div className="text-center mb-12 pt-20">
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 drop-shadow-2xl">
                                PDF 페이지 분할 서비스
                            </h1>
                            <p className="text-xl md:text-2xl text-white/90 max-w-4xl mx-auto drop-shadow-lg">
                                3D 로봇 위에 PDF를 드래그하여 페이지별로 분할하세요
                            </p>
                        </div>
                    )}

                    <div className="max-w-7xl mx-auto space-y-12">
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
                            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 border border-border">
                                {/* 결과 헤더 */}
                                <div className="text-center mb-8">
                                    <h1 className="text-4xl md:text-5xl font-bold text-card-foreground mb-4">
                                        PDF 분할 완료! 🎉
                                    </h1>
                                    <p className="text-xl text-muted-foreground">
                                        총 {splitPages.length}페이지가 성공적으로 분할되었습니다
                                    </p>
                                </div>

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

                {/* PDF 드롭존 - 전체 화면을 덮음 (분할 시작 전에만 활성화) */}
                {splitPages.length === 0 && !processingState.isProcessing && (
                    <PDFDropZone
                        onFileSelect={handleFileSelect}
                        isProcessing={processingState.isProcessing}
                    />
                )}

                {/* PDF 분할 완료 후 파일 선택 버튼 - 우측 하단에 고정 */}
                {splitPages.length > 0 && (
                    <div className="fixed bottom-4 right-4 z-50">
                        <button
                            onClick={() => {
                                // 파일 입력 요소 생성 및 클릭
                                const input = document.createElement('input')
                                input.type = 'file'
                                input.accept = '.pdf'
                                input.onchange = (e) => {
                                    const file = (e.target as HTMLInputElement).files?.[0]
                                    if (file) {
                                        handleFileSelect(file)
                                    }
                                }
                                input.click()
                            }}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg shadow-lg font-medium transition-colors hover:shadow-xl"
                        >
                            새 PDF 파일 선택
                        </button>
                    </div>
                )}
            </div>
        </Layout>
    )
}
