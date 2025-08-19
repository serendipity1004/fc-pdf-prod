import JSZip from 'jszip';
import { SplitPage, getArrayBuffer } from './pdf-utils';

export const downloadPage = async (page: SplitPage): Promise<void> => {
    try {
        // Blob 생성 - 타입 안전성을 위해 ArrayBuffer로 변환
        const blob = new Blob([getArrayBuffer(page.pdfBytes)], { type: 'application/pdf' });

        // 다운로드 링크 생성
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = page.fileName;

        // 다운로드 실행
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // 메모리 정리
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('페이지 다운로드 중 오류:', error);
        throw new Error(`페이지 ${page.pageNumber} 다운로드에 실패했습니다.`);
    }
};

export const downloadAllPages = async (pages: SplitPage[]): Promise<void> => {
    try {
        const zip = new JSZip();

        // 각 페이지를 ZIP에 추가
        pages.forEach(page => {
            zip.file(page.fileName, getArrayBuffer(page.pdfBytes));
        });

        // ZIP 파일 생성
        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // 다운로드 실행
        const url = URL.createObjectURL(zipBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `all_pages.zip`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('ZIP 다운로드 중 오류:', error);
        throw new Error('전체 페이지 다운로드에 실패했습니다.');
    }
};

export const downloadSelectedPages = async (pages: SplitPage[], baseFileName: string): Promise<void> => {
    try {
        const zip = new JSZip();

        // 선택된 페이지들을 ZIP에 추가
        pages.forEach(page => {
            zip.file(page.fileName, getArrayBuffer(page.pdfBytes));
        });

        // ZIP 파일 생성
        const zipBlob = await zip.generateAsync({ type: 'blob' });

        // 다운로드 실행
        const url = URL.createObjectURL(zipBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFileName}_selected_pages.zip`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('선택 페이지 ZIP 다운로드 중 오류:', error);
        throw new Error('선택 페이지 다운로드에 실패했습니다.');
    }
};
