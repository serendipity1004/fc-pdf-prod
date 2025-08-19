import { PDFDocument } from 'pdf-lib';
import { SplitPage, generateFileName } from './pdf-utils';

export class PDFSplitter {
    private pdfDoc: PDFDocument | null = null;
    private originalBuffer: ArrayBuffer | null = null;

    async loadPDF(file: File): Promise<void> {
        try {
            this.originalBuffer = await file.arrayBuffer();
            this.pdfDoc = await PDFDocument.load(this.originalBuffer);
        } catch (error) {
            throw new Error('PDF 파일을 로드할 수 없습니다.');
        }
    }

    async splitPages(baseFileName: string): Promise<SplitPage[]> {
        if (!this.pdfDoc) {
            throw new Error('PDF가 로드되지 않았습니다.');
        }

        const pageCount = this.pdfDoc.getPageCount();
        const splitPages: SplitPage[] = [];

        for (let i = 0; i < pageCount; i++) {
            try {
                // 새로운 PDF 문서 생성
                const newPdfDoc = await PDFDocument.create();

                // 원본 PDF에서 페이지 복사
                const [copiedPage] = await newPdfDoc.copyPages(this.pdfDoc, [i]);
                newPdfDoc.addPage(copiedPage);

                // PDF를 바이트 배열로 변환
                const pdfBytes = await newPdfDoc.save();

                // 파일명 생성
                const fileName = generateFileName(baseFileName, i + 1);

                splitPages.push({
                    pageNumber: i + 1,
                    pdfBytes,
                    fileName
                });
            } catch (error) {
                console.error(`페이지 ${i + 1} 분할 중 오류:`, error);
                throw new Error(`페이지 ${i + 1}을 분할할 수 없습니다.`);
            }
        }

        return splitPages;
    }

    async splitSpecificPages(baseFileName: string, pageNumbers: number[]): Promise<SplitPage[]> {
        if (!this.pdfDoc) {
            throw new Error('PDF가 로드되지 않았습니다.');
        }

        const splitPages: SplitPage[] = [];
        const pageCount = this.pdfDoc.getPageCount();

        for (const pageNum of pageNumbers) {
            if (pageNum < 1 || pageNum > pageCount) {
                throw new Error(`페이지 ${pageNum}는 유효하지 않습니다. (1-${pageCount})`);
            }

            try {
                const newPdfDoc = await PDFDocument.create();
                const [copiedPage] = await newPdfDoc.copyPages(this.pdfDoc, [pageNum - 1]);
                newPdfDoc.addPage(copiedPage);

                const pdfBytes = await newPdfDoc.save();
                const fileName = generateFileName(baseFileName, pageNum);

                splitPages.push({
                    pageNumber: pageNum,
                    pdfBytes,
                    fileName
                });
            } catch (error) {
                console.error(`페이지 ${pageNum} 분할 중 오류:`, error);
                throw new Error(`페이지 ${pageNum}을 분할할 수 없습니다.`);
            }
        }

        return splitPages;
    }

    getPageCount(): number {
        return this.pdfDoc?.getPageCount() || 0;
    }

    isLoaded(): boolean {
        return this.pdfDoc !== null;
    }
}
