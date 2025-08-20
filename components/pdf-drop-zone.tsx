'use client';

import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

interface PDFDropZoneProps {
    onFileSelect: (file: File) => void;
    isProcessing: boolean;
}

export function PDFDropZone({ onFileSelect, isProcessing }: PDFDropZoneProps) {
    const [isDragActive, setIsDragActive] = useState(false);

    // 컴포넌트 마운트 확인
    useEffect(() => {
        console.log('PDFDropZone: Component mounted');
        return () => console.log('PDFDropZone: Component unmounted');
    }, []);

    // isProcessing이 true가 되면 드래그 상태 초기화
    useEffect(() => {
        if (isProcessing) {
            console.log('PDFDropZone: Processing started, resetting drag state');
            setIsDragActive(false);
        }
    }, [isProcessing]);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        console.log('PDFDropZone: onDrop called', acceptedFiles);
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            console.log('PDFDropZone: File received', file.name, file.type, file.size);
            if (file.type === 'application/pdf') {
                console.log('PDFDropZone: Calling onFileSelect');
                // 드롭 완료 후 드래그 상태 즉시 초기화
                setIsDragActive(false);
                onFileSelect(file);
            } else {
                console.log('PDFDropZone: File is not PDF', file.type);
                setIsDragActive(false);
            }
        }
    }, [onFileSelect]);

    const onDropRejected = useCallback((rejectedFiles: any[]) => {
        console.log('PDFDropZone: onDropRejected', rejectedFiles);
        // 드롭 거부 시에도 드래그 상태 초기화
        setIsDragActive(false);
    }, []);

    const onDragEnter = useCallback((event: any) => {
        console.log('PDFDropZone: onDragEnter', event);
        // 처리 중이 아닐 때만 드래그 상태 활성화
        if (!isProcessing) {
            setIsDragActive(true);
        }
    }, [isProcessing]);

    const onDragLeave = useCallback((event: any) => {
        console.log('PDFDropZone: onDragLeave', event);
        setIsDragActive(false);
    }, []);

    const onDragOver = useCallback((event: any) => {
        console.log('PDFDropZone: onDragOver', event);
        event.preventDefault();
    }, []);

    const { getRootProps, getInputProps, isDragReject, open } = useDropzone({
        onDrop,
        onDropRejected,
        onDragEnter,
        onDragLeave,
        onDragOver,
        accept: {
            'application/pdf': ['.pdf']
        },
        multiple: false,
        disabled: isProcessing,
        noClick: false, // 클릭 이벤트 활성화
        noKeyboard: false // 키보드 이벤트 활성화
    });

    // 수동으로 파일 선택할 수 있는 버튼 추가
    const handleClick = useCallback(() => {
        console.log('PDFDropZone: Manual click');
        open();
    }, [open]);

    return (
        <>
            {/* 투명한 드롭존 - 전체 화면 덮음 */}
            <div
                {...getRootProps()}
                className={`
                    fixed inset-0 w-full h-full
                    transition-all duration-300 ease-in-out
                    ${isDragActive ? 'bg-blue-500/10' : ''}
                    ${isProcessing ? 'pointer-events-none' : 'pointer-events-auto'}
                `}
                style={{
                    pointerEvents: isProcessing ? 'none' : 'auto',
                    zIndex: 1000
                }}
            >
                <input {...getInputProps()} />

                {/* 드래그 중일 때만 표시되는 오버레이 */}
                {isDragActive && !isProcessing && (
                    <div className="absolute inset-0 bg-blue-500/20 border-4 border-dashed border-blue-500 flex items-center justify-center">
                        <div className="text-center text-blue-600 bg-white/90 p-8 rounded-2xl">
                            <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                            <p className="text-xl font-semibold">PDF 파일을 여기에 놓으세요!</p>
                        </div>
                    </div>
                )}

                {/* 에러 메시지 */}
                {isDragReject && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg text-sm">
                        PDF 파일만 업로드 가능합니다
                    </div>
                )}
            </div>

            {/* 수동 파일 선택 버튼 - 우측 하단에 고정 */}
            <button
                onClick={handleClick}
                className="fixed bottom-4 right-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-lg z-50"
                disabled={isProcessing}
            >
                PDF 파일 선택
            </button>

            {/* 디버깅 정보 - 개발 모드에서만 */}
            {process.env.NODE_ENV === 'development' && (
                <div className="fixed bottom-4 left-4 bg-black/80 text-white p-3 rounded-lg text-sm z-50">
                    <div>PDF 드롭존 상태: {isDragActive ? '드래그 중' : '대기 중'}</div>
                    <div>처리 상태: {isProcessing ? '처리 중' : '대기 중'}</div>
                    <div>Z-Index: 1000</div>
                </div>
            )}
        </>
    );
}
