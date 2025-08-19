'use client'

import { useState } from 'react'
import { PDFUploader } from '@/components/pdf-uploader'
import { PDFInfo } from '@/components/pdf-info'
import { Layout } from '@/components/layout'
import { ProgressIndicator } from '@/components/progress-indicator'
import { DownloadButtons } from '@/components/download-buttons'
import { PerformanceMonitor } from '@/components/performance-monitor'
import { usePDFProcessor } from '@/hooks/use-pdf-processor'

export default function Home() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const {
        splitPages,
        processingState,
        loadPDF,
        splitAllPages,
        downloadSinglePage,
        downloadAllAsZip,
        downloadSelectedAsZip,
        clearError,
        reset
    } = usePDFProcessor()

    const handleFileSelect = async (file: File) => {
        setSelectedFile(file)
        try {
            await loadPDF(file)
        } catch (error) {
            console.error('PDF 로드 실패:', error)
        }
    }

    const handleSplitPDF = async (file: File) => {
        const baseFileName = file.name.replace('.pdf', '')
        await splitAllPages(baseFileName)
    }

    const handleReset = () => {
        setSelectedFile(null)
        reset()
    }

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        PDF 페이지 분할 서비스
                    </h1>
                    <p className="text-lg text-gray-600">
                        PDF 파일을 업로드하고 페이지별로 분할하여 다운로드하세요
                    </p>
                </div>

                <div className="space-y-8">
                    <PDFUploader
                        onFileSelect={handleFileSelect}
                        onSplitPDF={handleSplitPDF}
                        isProcessing={processingState.isProcessing}
                    />

                    <ProgressIndicator
                        isProcessing={processingState.isProcessing}
                        progress={processingState.progress}
                        currentPage={processingState.currentPage}
                        totalPages={processingState.totalPages}
                        error={processingState.error}
                        onClearError={clearError}
                    />

                    {splitPages.length > 0 && (
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-semibold text-gray-900">
                                    분할된 페이지 ({splitPages.length}페이지)
                                </h2>
                                <button
                                    onClick={handleReset}
                                    className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                                >
                                    새로 시작
                                </button>
                            </div>
                        </div>
                    )}

                    <DownloadButtons
                        splitPages={splitPages}
                        baseFileName={selectedFile?.name.replace('.pdf', '') || ''}
                        onDownloadPage={downloadSinglePage}
                        onDownloadAll={downloadAllAsZip}
                        onDownloadSelected={(pages, baseFileName) => downloadSelectedAsZip(pages, splitPages, baseFileName)}
                        isProcessing={processingState.isProcessing}
                    />

                    <PDFInfo file={selectedFile} />

                    {/* 성능 모니터링 */}
                    <PerformanceMonitor showDetails={false} />
                </div>
            </div>
        </Layout>
    )
}
