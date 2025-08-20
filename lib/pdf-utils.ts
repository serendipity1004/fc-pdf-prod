import { PDFDocument, PDFPage } from 'pdf-lib';

export interface PDFInfo {
    pageCount: number;
    fileName: string;
    fileSize: number;
}

export interface SplitPage {
    pageNumber: number;
    pdfBytes: Uint8Array;
    fileName: string;
    thumbnail?: string; // 썸네일 URL 추가
}

// 타입 안전성을 위한 헬퍼 함수
export const getArrayBuffer = (uint8Array: Uint8Array): ArrayBuffer => {
    // Uint8Array를 새로운 ArrayBuffer로 복사하여 타입 안전성 보장
    const buffer = new ArrayBuffer(uint8Array.byteLength);
    const view = new Uint8Array(buffer);
    view.set(uint8Array);
    return buffer;
};

export const getPDFInfo = async (file: File): Promise<PDFInfo> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    return {
        pageCount: pdfDoc.getPageCount(),
        fileName: file.name.replace('.pdf', ''),
        fileSize: file.size
    };
};

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const generateFileName = (baseName: string, pageNumber: number): string => {
    return `${baseName}_page_${pageNumber.toString().padStart(3, '0')}.pdf`;
};

// PDF 썸네일 생성 함수
export const generatePDFThumbnail = async (pdfBytes: Uint8Array, pageNumber: number): Promise<string> => {
    // SSR 회피: 클라이언트에서만 실행
    if (typeof window === 'undefined') return '';

    try {
        console.log(`썸네일 생성 시작: 페이지 ${pageNumber}`);

        // pdf-lib 사용 (워커 없이 동작)
        const { PDFDocument } = await import('pdf-lib');

        console.log('PDF-lib 로드 완료');

        // PDF 로드
        const pdfDoc = await PDFDocument.load(pdfBytes);
        console.log('PDF 로드 완료, 페이지 수:', pdfDoc.getPageCount());

        // 분할된 파일은 1페이지이므로 1페이지 정보 가져오기
        const page = pdfDoc.getPage(0); // 0-based index
        const { width, height } = page.getSize();

        console.log('PDF 페이지 정보:', { width, height });

        // 썸네일 크기 산정
        const maxSize = 240; // 원하는 썸네일 최대 크기
        const scale = Math.min(maxSize / width, maxSize / height);
        const thumbnailWidth = Math.floor(width * scale);
        const thumbnailHeight = Math.floor(height * scale);

        console.log('썸네일 크기:', { thumbnailWidth, thumbnailHeight, scale });

        // Canvas 생성 및 PDF 페이지 렌더링
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context not available');

        canvas.width = thumbnailWidth;
        canvas.height = thumbnailHeight;

        // 배경을 흰색으로 설정
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, thumbnailWidth, thumbnailHeight);

        // PDF 페이지를 이미지로 변환하여 그리기
        // pdf-lib는 직접적인 렌더링을 지원하지 않으므로
        // 페이지 정보를 바탕으로 시각적 표현 생성

        // 페이지 테두리 그리기
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, thumbnailWidth - 4, thumbnailHeight - 4);

        // PDF 아이콘 그리기
        ctx.fillStyle = '#ef4444';
        ctx.font = `${Math.min(thumbnailWidth, thumbnailHeight) * 0.15}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // PDF 텍스트
        ctx.fillText('PDF', thumbnailWidth / 2, thumbnailHeight / 2 - 10);

        // 페이지 번호
        ctx.fillStyle = '#6b7280';
        ctx.font = `${Math.min(thumbnailWidth, thumbnailHeight) * 0.12}px Arial`;
        ctx.fillText(`Page ${pageNumber}`, thumbnailWidth / 2, thumbnailHeight / 2 + 15);

        // 문서 크기 정보
        ctx.fillStyle = '#9ca3af';
        ctx.font = `${Math.min(thumbnailWidth, thumbnailHeight) * 0.08}px Arial`;
        ctx.fillText(`${Math.round(width)}×${Math.round(height)}`, thumbnailWidth / 2, thumbnailHeight - 20);

        // PNG 데이터 URL 반환
        const dataUrl = canvas.toDataURL('image/png');
        console.log('썸네일 생성 완료, 데이터 URL 길이:', dataUrl.length);

        return dataUrl;
    } catch (error) {
        console.error('썸네일 생성 실패:', error);
        if (error instanceof Error) {
            console.error('에러 상세:', error.message);
            console.error('에러 스택:', error.stack);
        }

        console.warn('generatePDFThumbnail: falling back to default thumbnail');
        return generateDefaultThumbnail(pageNumber);
    }
};

// 기본 썸네일 생성 함수 (에러 발생 시 사용)
export const generateDefaultThumbnail = (pageNumber: number): string => {
    if (typeof window === 'undefined') return '';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const size = 240;
    canvas.width = size;
    canvas.height = size;

    // 배경
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, size, size);

    // PDF 아이콘 배경
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(size * 0.2, size * 0.2, size * 0.6, size * 0.6);

    // PDF 텍스트
    ctx.fillStyle = '#ffffff';
    ctx.font = `${size * 0.2}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PDF', size / 2, size / 2 - size * 0.05);

    // 페이지 번호
    ctx.fillStyle = '#ffffff';
    ctx.font = `${size * 0.15}px Arial`;
    ctx.fillText(`Page ${pageNumber}`, size / 2, size / 2 + size * 0.1);

    // 에러 표시
    ctx.fillStyle = '#f59e0b';
    ctx.font = `${size * 0.08}px Arial`;
    ctx.fillText('Preview Error', size / 2, size * 0.9);

    return canvas.toDataURL('image/png');
};
