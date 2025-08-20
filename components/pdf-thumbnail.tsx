import React, { useState, useEffect } from 'react';
import { SplitPage } from '../lib/pdf-utils';

interface PDFThumbnailProps {
    page: SplitPage;
    className?: string;
    onClick?: () => void;
}

export function PDFThumbnail({ page, className = '', onClick }: PDFThumbnailProps) {
    const [thumbnail, setThumbnail] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 컴포넌트 렌더링 시점 추적
    console.log(`PDFThumbnail 렌더링: 페이지 ${page.pageNumber}`, {
        hasThumbnail: !!page.thumbnail,
        thumbnailLength: page.thumbnail?.length || 0,
        thumbnailPreview: page.thumbnail ? page.thumbnail.substring(0, 50) + '...' : '없음',
        pageObject: page
    });

    useEffect(() => {
        const generateThumbnail = async () => {
            try {
                setIsLoading(true);
                setError(null);

                console.log(`PDFThumbnail: 페이지 ${page.pageNumber} 썸네일 생성 시작`);
                console.log('PDF 바이트 크기:', page.pdfBytes.length);
                console.log('기존 썸네일 존재 여부:', !!page.thumbnail);
                console.log('기존 썸네일 길이:', page.thumbnail?.length || 0);
                console.log('페이지 객체 전체:', page);

                // 썸네일이 이미 있으면 사용
                if (page.thumbnail && page.thumbnail.length > 0) {
                    console.log('기존 썸네일 사용:', page.thumbnail.substring(0, 50) + '...');
                    setThumbnail(page.thumbnail);
                    setIsLoading(false);
                    return;
                }

                console.log('기존 썸네일이 없어서 새로 생성합니다.');

                // 썸네일 생성
                const { generatePDFThumbnail } = await import('../lib/pdf-utils');
                console.log('generatePDFThumbnail 함수 import 완료');

                const thumbnailUrl = await generatePDFThumbnail(page.pdfBytes, page.pageNumber);
                console.log('썸네일 생성 완료:', thumbnailUrl.substring(0, 50) + '...');

                // 빈 문자열이면 기본 썸네일 사용
                if (!thumbnailUrl) {
                    throw new Error('썸네일 생성 결과가 비어있습니다.');
                }

                setThumbnail(thumbnailUrl);
                console.log('썸네일 상태 업데이트 완료');

                // 페이지 객체에 썸네일 저장 (선택사항)
                (page as any).thumbnail = thumbnailUrl;
            } catch (err) {
                console.error(`PDFThumbnail: 페이지 ${page.pageNumber} 썸네일 생성 실패:`, err);
                if (err instanceof Error) {
                    setError(`썸네일 생성 실패: ${err.message}`);
                } else {
                    setError('썸네일을 생성할 수 없습니다.');
                }
            } finally {
                setIsLoading(false);
            }
        };

        // 썸네일이 없으면 즉시 생성 시작
        if (!page.thumbnail || page.thumbnail.length === 0) {
            generateThumbnail();
        } else {
            // 썸네일이 있으면 즉시 설정
            setThumbnail(page.thumbnail);
            setIsLoading(false);
        }
    }, [page.pageNumber, page.pdfBytes, page.thumbnail]); // page.thumbnail을 의존성에 다시 추가

    if (isLoading) {
        return (
            <div className={`flex items-center justify-center bg-muted rounded-lg border border-border ${className}`}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    <div className="text-xs text-muted-foreground">썸네일 생성 중...</div>
                </div>
            </div>
        );
    }

    if (error || !thumbnail) {
        return (
            <div className={`flex items-center justify-center bg-muted rounded-lg border border-border text-muted-foreground text-sm ${className}`}>
                <div className="text-center">
                    <div className="text-3xl mb-2">📄</div>
                    <div className="font-medium">Page {page.pageNumber}</div>
                    <div className="text-xs text-muted-foreground mt-1">PDF 문서</div>
                    {error && (
                        <div className="text-xs text-red-500 mt-2 px-2 py-1 bg-red-50 rounded">
                            {error}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            className={`relative cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-md ${className}`}
            onClick={onClick}
        >
            <img
                src={thumbnail}
                alt={`Page ${page.pageNumber} thumbnail`}
                className="w-full h-full object-cover rounded-lg border border-border shadow-sm"
                loading="lazy"
                onError={(e) => {
                    console.error(`이미지 로드 실패: 페이지 ${page.pageNumber}`);
                    setError('이미지 로드에 실패했습니다.');
                }}
            />
            <div className="absolute bottom-2 left-2 bg-black/80 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm">
                Page {page.pageNumber}
            </div>

            {/* 호버 시 확대 효과를 위한 오버레이 */}
            <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-200 rounded-lg"></div>

            {/* 실제 PDF 썸네일임을 나타내는 표시 */}
            <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                ✓
            </div>
        </div>
    );
}
