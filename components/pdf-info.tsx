'use client'

import { useState, useEffect } from 'react'
import { PDFDocument } from 'pdf-lib'

interface PDFInfoProps {
    file?: File | null
}

interface PDFDetails {
    pageCount: number
    fileSize: string
    fileName: string
}

export function PDFInfo({ file }: PDFInfoProps) {
    const [pdfDetails, setPdfDetails] = useState<PDFDetails | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!file) {
            setPdfDetails(null)
            setError(null)
            return
        }

        const loadPDFInfo = async () => {
            setIsLoading(true)
            setError(null)

            try {
                const arrayBuffer = await file.arrayBuffer()
                const pdfDoc = await PDFDocument.load(arrayBuffer)
                const pageCount = pdfDoc.getPageCount()

                setPdfDetails({
                    pageCount,
                    fileSize: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                    fileName: file.name
                })
            } catch (err) {
                setError('PDF 파일을 읽을 수 없습니다. 파일이 손상되었거나 지원하지 않는 형식일 수 있습니다.')
                console.error('PDF 로드 오류:', err)
            } finally {
                setIsLoading(false)
            }
        }

        loadPDFInfo()
    }, [file])

    if (!file) {
        return (
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
                <h2 className="text-xl font-semibold text-card-foreground mb-4">
                    PDF 정보
                </h2>
                <div className="text-center text-muted-foreground py-8">
                    <svg className="mx-auto h-12 w-12 text-muted-foreground mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p>PDF 파일을 업로드하면 정보가 표시됩니다</p>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
                <h2 className="text-xl font-semibold text-card-foreground mb-4">
                    PDF 정보
                </h2>
                <div className="text-center py-8">
                    <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-white bg-primary hover:bg-primary/90 transition ease-in-out duration-150 cursor-not-allowed">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        PDF 정보를 읽는 중...
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-card rounded-lg shadow-sm border border-border p-6">
                <h2 className="text-xl font-semibold text-card-foreground mb-4">
                    PDF 정보
                </h2>
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex">
                        <svg className="w-5 h-5 text-destructive mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-destructive">오류가 발생했습니다</p>
                            <p className="text-sm text-destructive/80 mt-1">{error}</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!pdfDetails) {
        return null
    }

    return (
        <div className="bg-card rounded-lg shadow-sm border border-border p-6">
            <h2 className="text-xl font-semibold text-card-foreground mb-4">
                PDF 정보
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{pdfDetails.pageCount}</div>
                    <div className="text-sm text-primary/80">총 페이지 수</div>
                </div>

                <div className="text-center p-4 bg-green-500/10 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{pdfDetails.fileSize}</div>
                    <div className="text-sm text-green-600/80">파일 크기</div>
                </div>

                <div className="text-center p-4 bg-purple-500/10 rounded-lg">
                    <div className="text-sm font-medium text-purple-600 truncate" title={pdfDetails.fileName}>
                        {pdfDetails.fileName}
                    </div>
                    <div className="text-xs text-purple-600/80">파일명</div>
                </div>
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
                <h3 className="text-sm font-medium text-card-foreground mb-2">다음 단계</h3>
                <p className="text-sm text-muted-foreground">
                    이제 PDF를 페이지별로 분할할 수 있습니다. Phase 2에서 분할 기능이 추가될 예정입니다.
                </p>
            </div>
        </div>
    )
}
