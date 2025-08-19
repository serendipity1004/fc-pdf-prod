'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { createAppError, ErrorCodes } from '@/lib/error-handler'
import { useAccessibility } from './accessibility'

interface PDFUploaderProps {
    onFileSelect?: (file: File) => void
    isProcessing?: boolean
}

export function PDFUploader({ onFileSelect, isProcessing }: PDFUploaderProps) {
    const [isDragActive, setIsDragActive] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { announceMessage } = useAccessibility()

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (file && file.type === 'application/pdf') {
            setError(null)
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
            onFileSelect?.(file)
            announceMessage(`PDF 파일이 선택되었습니다: ${file.name}`)
        } else {
            setError('PDF 파일만 업로드할 수 있습니다.')
            announceMessage('지원하지 않는 파일 형식입니다. PDF 파일을 선택해주세요.')
        }
    }

    return (
        <div className="bg-card rounded-lg shadow-sm border border-border p-6">
            <h2 className="text-xl font-semibold text-card-foreground mb-4">
                PDF 파일 업로드
            </h2>

            <div
                {...getRootProps()}
                className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}
          ${isDragReject ? 'border-destructive bg-destructive/10' : ''}
          ${error ? 'border-destructive bg-destructive/10' : ''}
        `}
                role="button"
                tabIndex={0}
                aria-label="PDF 파일을 드래그하여 업로드하거나 클릭하여 선택하세요"
            >
                <input {...getInputProps()} />

                <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>

                    <div>
                        <p className="text-lg font-medium text-card-foreground">
                            {isDragActive ? '파일을 여기에 놓으세요' : 'PDF 파일을 드래그하거나 클릭하여 선택하세요'}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                            최대 50MB까지 지원됩니다
                        </p>
                    </div>

                    {isDragReject && (
                        <p className="text-sm text-destructive">
                            PDF 파일만 업로드 가능합니다
                        </p>
                    )}

                    {error && (
                        <p className="text-sm text-destructive" role="alert">
                            {error}
                        </p>
                    )}
                </div>
            </div>

            <div className="mt-4 text-center">
                <span className="text-sm text-muted-foreground">또는</span>
                <label className="ml-2 inline-flex items-center px-4 py-2 border border-border rounded-md shadow-sm text-sm font-medium text-muted-foreground bg-card hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer transition-colors">
                    파일 선택
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </label>
            </div>
        </div>
    )
}
