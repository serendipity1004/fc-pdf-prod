'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { createAppError, ErrorCodes } from '@/lib/error-handler'
import { AccessibleButton, AccessibleInput } from './accessibility'
import { useAccessibility } from './accessibility'

interface PDFUploaderProps {
    onFileSelect?: (file: File) => void
    onSplitPDF?: (file: File) => void
    isProcessing?: boolean
}

export function PDFUploader({ onFileSelect, onSplitPDF, isProcessing }: PDFUploaderProps) {
    const [isDragActive, setIsDragActive] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [error, setError] = useState<string | null>(null)
    const { announceMessage } = useAccessibility()

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (file && file.type === 'application/pdf') {
            setError(null)
            setSelectedFile(file)
            onFileSelect?.(file)
            announceMessage(`PDF 파일이 선택되었습니다: ${file.name}`)
        } else {
            setError('PDF 파일만 업로드할 수 있습니다.')
            announceMessage('지원하지 않는 파일 형식입니다. PDF 파일을 선택해주세요.')
        }
    }, [onFileSelect, announceMessage])

    const { getRootProps, getInputProps, isDragReject } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf']
        },
        multiple: false,
        maxSize: 50 * 1024 * 1024, // 50MB
    })

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file && file.type === 'application/pdf') {
            setError(null)
            setSelectedFile(file)
            onFileSelect?.(file)
            announceMessage(`PDF 파일이 선택되었습니다: ${file.name}`)
        } else {
            setError('PDF 파일만 업로드할 수 있습니다.')
            announceMessage('지원하지 않는 파일 형식입니다. PDF 파일을 선택해주세요.')
        }
    }

    const handleSplitPDF = () => {
        if (selectedFile && onSplitPDF) {
            onSplitPDF(selectedFile)
        }
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                PDF 파일 업로드
            </h2>

            <div
                {...getRootProps()}
                className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
          ${error ? 'border-red-500 bg-red-50' : ''}
        `}
                role="button"
                tabIndex={0}
                aria-label="PDF 파일을 드래그하여 업로드하거나 클릭하여 선택하세요"
            >
                <input {...getInputProps()} />

                <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>

                    <div>
                        <p className="text-lg font-medium text-gray-900">
                            {isDragActive ? '파일을 여기에 놓으세요' : 'PDF 파일을 드래그하거나 클릭하여 선택하세요'}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                            최대 50MB까지 지원됩니다
                        </p>
                    </div>

                    {isDragReject && (
                        <p className="text-sm text-red-600">
                            PDF 파일만 업로드 가능합니다
                        </p>
                    )}

                    {error && (
                        <p className="text-sm text-red-600" role="alert">
                            {error}
                        </p>
                    )}
                </div>
            </div>

            <div className="mt-4 text-center">
                <span className="text-sm text-gray-500">또는</span>
                <label className="ml-2 inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer">
                    파일 선택
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </label>
            </div>

            {selectedFile && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-green-800">
                                    파일이 선택되었습니다
                                </p>
                                <p className="text-sm text-green-700">
                                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                            </div>
                        </div>

                        {onSplitPDF && (
                            <AccessibleButton
                                onClick={handleSplitPDF}
                                disabled={isProcessing}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                description="PDF 파일을 페이지별로 분할합니다"
                            >
                                {isProcessing ? '처리 중...' : 'PDF 분할 시작'}
                            </AccessibleButton>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
