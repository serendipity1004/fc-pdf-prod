import { useState, useCallback, useRef } from 'react';
import { PDFSplitter } from '../lib/pdf-splitter';
import { SplitPage } from '../lib/pdf-utils';
import { downloadPage, downloadAllPages, downloadSelectedPages } from '../lib/download-utils';
import { createAppError, PDFProcessingError, ErrorCodes } from '../lib/error-handler';
import { usePerformanceMonitor } from './use-performance-monitor';

export interface ProcessingState {
    isProcessing: boolean;
    progress: number;
    currentPage: number;
    totalPages: number;
    error: string | null;
    useWorker: boolean;
}

export const usePDFProcessor = () => {
    const [splitter] = useState(() => new PDFSplitter());
    const [splitPages, setSplitPages] = useState<SplitPage[]>([]);
    const [processingState, setProcessingState] = useState<ProcessingState>({
        isProcessing: false,
        progress: 0,
        currentPage: 0,
        totalPages: 0,
        error: null,
        useWorker: false
    });

    const workerRef = useRef<Worker | null>(null);
    const performanceMonitor = usePerformanceMonitor();

    const loadPDF = useCallback(async (file: File) => {
        try {
            // 성능 모니터링 시작
            performanceMonitor.startMonitoring();
            performanceMonitor.updateFileInfo(file.size, 0);

            setProcessingState(prev => ({
                ...prev,
                isProcessing: true,
                error: null
            }));

            await splitter.loadPDF(file);

            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                totalPages: splitter.getPageCount()
            }));

            // 성능 모니터링 업데이트
            performanceMonitor.updateFileInfo(file.size, splitter.getPageCount());
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                error: appError.message
            }));
            performanceMonitor.stopMonitoring();
        }
    }, [splitter, performanceMonitor]);

    const splitAllPages = useCallback(async (baseFileName: string) => {
        try {
            setProcessingState(prev => ({
                ...prev,
                isProcessing: true,
                progress: 0,
                currentPage: 0,
                error: null
            }));

            const pages = await splitter.splitPages(baseFileName);

            // 썸네일 생성 (백그라운드에서)
            console.log(`${pages.length}개 페이지에 대한 썸네일 생성 시작`);
            const pagesWithThumbnails = await Promise.all(
                pages.map(async (page, index) => {
                    try {
                        console.log(`페이지 ${page.pageNumber} 썸네일 생성 시작 (${index + 1}/${pages.length})`);
                        const { generatePDFThumbnail } = await import('../lib/pdf-utils');
                        const thumbnail = await generatePDFThumbnail(page.pdfBytes, page.pageNumber);

                        // 썸네일이 성공적으로 생성되었는지 확인
                        if (thumbnail && thumbnail.length > 0) {
                            console.log(`페이지 ${page.pageNumber} 썸네일 생성 완료`);
                            return { ...page, thumbnail };
                        } else {
                            console.warn(`페이지 ${page.pageNumber} 썸네일 생성 실패: 빈 결과`);
                            return page;
                        }
                    } catch (error) {
                        console.warn(`페이지 ${page.pageNumber} 썸네일 생성 실패:`, error);
                        if (error instanceof Error) {
                            console.warn(`에러 메시지: ${error.message}`);
                        }
                        return page;
                    }
                })
            );

            console.log('모든 페이지 썸네일 생성 완료');
            console.log('생성된 페이지들:', pagesWithThumbnails.map(p => ({
                pageNumber: p.pageNumber,
                hasThumbnail: !!p.thumbnail,
                thumbnailLength: p.thumbnail?.length || 0,
                thumbnailPreview: p.thumbnail ? p.thumbnail.substring(0, 50) + '...' : '없음'
            })));

            // 첫 번째 페이지의 전체 객체 구조 확인
            if (pagesWithThumbnails.length > 0) {
                console.log('첫 번째 페이지 전체 객체:', pagesWithThumbnails[0]);
                console.log('첫 번째 페이지 thumbnail 속성:', pagesWithThumbnails[0].thumbnail);
            }

            setSplitPages(pagesWithThumbnails);

            // 상태 업데이트 후 강제 리렌더링 트리거
            setTimeout(() => {
                console.log('강제 리렌더링 트리거');
                setSplitPages([...pagesWithThumbnails]);
            }, 100);

            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                progress: 100,
                currentPage: pages.length,
                totalPages: pages.length
            }));

            // 성능 모니터링 중지
            performanceMonitor.stopMonitoring();
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                error: appError.message
            }));
            performanceMonitor.stopMonitoring();
        }
    }, [splitter, performanceMonitor]);

    const splitSpecificPages = useCallback(async (baseFileName: string, pageNumbers: number[]) => {
        try {
            setProcessingState(prev => ({
                ...prev,
                isProcessing: true,
                progress: 0,
                currentPage: 0,
                error: null
            }));

            const pages = await splitter.splitSpecificPages(baseFileName, pageNumbers);

            // 썸네일 생성 (백그라운드에서)
            console.log(`${pages.length}개 선택 페이지에 대한 썸네일 생성 시작`);
            const pagesWithThumbnails = await Promise.all(
                pages.map(async (page, index) => {
                    try {
                        console.log(`페이지 ${page.pageNumber} 썸네일 생성 시작 (${index + 1}/${pages.length})`);
                        const { generatePDFThumbnail } = await import('../lib/pdf-utils');
                        const thumbnail = await generatePDFThumbnail(page.pdfBytes, page.pageNumber);

                        // 썸네일이 성공적으로 생성되었는지 확인
                        if (thumbnail && thumbnail.length > 0) {
                            console.log(`페이지 ${page.pageNumber} 썸네일 생성 완료`);
                            return { ...page, thumbnail };
                        } else {
                            console.warn(`페이지 ${page.pageNumber} 썸네일 생성 실패: 빈 결과`);
                            return page;
                        }
                    } catch (error) {
                        console.warn(`페이지 ${page.pageNumber} 썸네일 생성 실패:`, error);
                        if (error instanceof Error) {
                            console.warn(`에러 메시지: ${error.message}`);
                        }
                        return page;
                    }
                })
            );

            console.log('모든 선택 페이지 썸네일 생성 완료');
            console.log('생성된 선택 페이지들:', pagesWithThumbnails.map(p => ({
                pageNumber: p.pageNumber,
                hasThumbnail: !!p.thumbnail,
                thumbnailLength: p.thumbnail?.length || 0,
                thumbnailPreview: p.thumbnail ? p.thumbnail.substring(0, 50) + '...' : '없음'
            })));

            // 첫 번째 페이지의 전체 객체 구조 확인
            if (pagesWithThumbnails.length > 0) {
                console.log('첫 번째 선택 페이지 전체 객체:', pagesWithThumbnails[0]);
                console.log('첫 번째 선택 페이지 thumbnail 속성:', pagesWithThumbnails[0].thumbnail);
            }

            setSplitPages(pagesWithThumbnails);

            // 상태 업데이트 후 강제 리렌더링 트리거
            setTimeout(() => {
                console.log('선택 페이지 강제 리렌더링 트리거');
                setSplitPages([...pagesWithThumbnails]);
            }, 100);

            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                progress: 100,
                currentPage: pages.length,
                totalPages: pages.length
            }));

            // 성능 모니터링 중지
            performanceMonitor.stopMonitoring();
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                isProcessing: false,
                error: appError.message
            }));
            performanceMonitor.stopMonitoring();
        }
    }, [splitter, performanceMonitor]);

    const downloadSinglePage = useCallback(async (page: SplitPage) => {
        try {
            await downloadPage(page);
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                error: appError.message
            }));
        }
    }, []);

    const downloadAllAsZip = useCallback(async () => {
        try {
            if (splitPages.length === 0) {
                throw new PDFProcessingError(ErrorCodes.UNKNOWN_ERROR, '분할된 페이지가 없습니다.', true);
            }
            await downloadAllPages(splitPages);
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                error: appError.message
            }));
        }
    }, [splitPages]);

    const downloadSelectedAsZip = useCallback(async (selectedPages: SplitPage[], basePage: SplitPage[], baseFileName: string) => {
        try {
            if (selectedPages.length === 0) {
                throw new PDFProcessingError(ErrorCodes.UNKNOWN_ERROR, '선택된 페이지가 없습니다.', true);
            }
            await downloadSelectedPages(selectedPages, baseFileName);
        } catch (error) {
            const appError = createAppError(error);
            setProcessingState(prev => ({
                ...prev,
                error: appError.message
            }));
        }
    }, []);

    const clearError = useCallback(() => {
        setProcessingState(prev => ({ ...prev, error: null }));
    }, []);

    const reset = useCallback(() => {
        setSplitPages([]);
        setProcessingState({
            isProcessing: false,
            progress: 0,
            currentPage: 0,
            totalPages: 0,
            error: null,
            useWorker: false
        });
    }, []);

    return {
        splitter,
        splitPages,
        processingState,
        loadPDF,
        splitAllPages,
        splitSpecificPages,
        downloadSinglePage,
        downloadAllAsZip,
        downloadSelectedAsZip,
        clearError,
        reset,
        performanceMonitor
    };
};
