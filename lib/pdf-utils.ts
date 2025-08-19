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
