// PDF 처리를 위한 Web Worker
import { PDFDocument } from 'pdf-lib';

interface WorkerMessage {
    type: 'SPLIT_PDF';
    data: {
        pdfBuffer: ArrayBuffer;
        filename: string;
    };
}

interface WorkerResponse {
    type: 'SUCCESS' | 'ERROR';
    data?: any;
    error?: string;
}

// Web Worker 컨텍스트에서 실행
if (typeof self !== 'undefined') {
    self.addEventListener('message', async (event: MessageEvent<WorkerMessage>) => {
        try {
            const { type, data } = event.data;

            if (type === 'SPLIT_PDF') {
                const { pdfBuffer, filename } = data;

                // PDF 로드
                const pdfDoc = await PDFDocument.load(pdfBuffer);
                const pageCount = pdfDoc.getPageCount();

                // 각 페이지별로 개별 PDF 생성
                const splitPages = [];

                for (let i = 0; i < pageCount; i++) {
                    const newPdf = await PDFDocument.create();
                    const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
                    newPdf.addPage(copiedPage);

                    const pdfBytes = await newPdf.save();

                    splitPages.push({
                        pageNumber: i + 1,
                        pdfBytes: pdfBytes,
                        filename: `${filename.replace('.pdf', '')}_page_${i + 1}.pdf`
                    });

                    // 진행률 보고
                    self.postMessage({
                        type: 'PROGRESS',
                        data: {
                            current: i + 1,
                            total: pageCount,
                            percentage: ((i + 1) / pageCount) * 100
                        }
                    });
                }

                // 성공 응답
                self.postMessage({
                    type: 'SUCCESS',
                    data: {
                        splitPages,
                        totalPages: pageCount
                    }
                } as WorkerResponse);
            }
        } catch (error) {
            // 에러 응답
            self.postMessage({
                type: 'ERROR',
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            } as WorkerResponse);
        }
    });
}

// TypeScript에서 Web Worker 타입 정의
export type { WorkerMessage, WorkerResponse };
