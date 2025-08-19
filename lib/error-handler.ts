export interface AppError {
    code: string;
    message: string;
    details?: string;
    recoverable: boolean;
    suggestion?: string;
}

export class PDFProcessingError extends Error {
    public readonly code: string;
    public readonly recoverable: boolean;
    public readonly suggestion?: string;

    constructor(code: string, message: string, recoverable: boolean = false, suggestion?: string) {
        super(message);
        this.name = 'PDFProcessingError';
        this.code = code;
        this.recoverable = recoverable;
        this.suggestion = suggestion;
    }
}

export const ErrorCodes = {
    FILE_TOO_LARGE: 'FILE_TOO_LARGE',
    INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
    CORRUPTED_PDF: 'CORRUPTED_PDF',
    PROCESSING_TIMEOUT: 'PROCESSING_TIMEOUT',
    MEMORY_ERROR: 'MEMORY_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

export const ErrorMessages = {
    [ErrorCodes.FILE_TOO_LARGE]: {
        message: '파일이 너무 큽니다',
        details: '50MB 이하의 PDF 파일만 처리할 수 있습니다.',
        suggestion: '더 작은 파일로 다시 시도하거나, 파일을 압축해주세요.',
    },
    [ErrorCodes.INVALID_FILE_TYPE]: {
        message: '지원하지 않는 파일 형식입니다',
        details: 'PDF 파일만 업로드할 수 있습니다.',
        suggestion: 'PDF 파일을 선택해주세요.',
    },
    [ErrorCodes.CORRUPTED_PDF]: {
        message: '손상된 PDF 파일입니다',
        details: '파일이 손상되어 읽을 수 없습니다.',
        suggestion: '원본 파일을 다시 다운로드하거나 다른 PDF 파일을 시도해주세요.',
    },
    [ErrorCodes.PROCESSING_TIMEOUT]: {
        message: '처리 시간이 초과되었습니다',
        details: '파일이 너무 커서 처리 시간이 초과되었습니다.',
        suggestion: '더 작은 파일로 다시 시도하거나 잠시 후 다시 시도해주세요.',
    },
    [ErrorCodes.MEMORY_ERROR]: {
        message: '메모리 부족으로 처리할 수 없습니다',
        details: '브라우저의 메모리가 부족합니다.',
        suggestion: '다른 탭을 닫고 다시 시도하거나, 브라우저를 재시작해주세요.',
    },
    [ErrorCodes.NETWORK_ERROR]: {
        message: '네트워크 오류가 발생했습니다',
        details: '인터넷 연결을 확인해주세요.',
        suggestion: '네트워크 연결을 확인하고 다시 시도해주세요.',
    },
    [ErrorCodes.UNKNOWN_ERROR]: {
        message: '알 수 없는 오류가 발생했습니다',
        details: '예상치 못한 오류가 발생했습니다.',
        suggestion: '페이지를 새로고침하고 다시 시도해주세요.',
    },
} as const;

export function createAppError(error: unknown): AppError {
    if (error instanceof PDFProcessingError) {
        const errorInfo = ErrorMessages[error.code as keyof typeof ErrorMessages];
        return {
            code: error.code,
            message: errorInfo?.message || error.message,
            details: errorInfo?.details || error.message,
            recoverable: error.recoverable,
            suggestion: errorInfo?.suggestion || error.suggestion,
        };
    }

    if (error instanceof Error) {
        // 일반적인 JavaScript 에러를 AppError로 변환
        if (error.message.includes('File too large')) {
            return {
                code: ErrorCodes.FILE_TOO_LARGE,
                message: ErrorMessages[ErrorCodes.FILE_TOO_LARGE].message,
                details: ErrorMessages[ErrorCodes.FILE_TOO_LARGE].details,
                recoverable: true,
                suggestion: ErrorMessages[ErrorCodes.FILE_TOO_LARGE].suggestion,
            };
        }

        if (error.message.includes('Invalid file type')) {
            return {
                code: ErrorCodes.INVALID_FILE_TYPE,
                message: ErrorMessages[ErrorCodes.INVALID_FILE_TYPE].message,
                details: ErrorMessages[ErrorCodes.INVALID_FILE_TYPE].details,
                recoverable: true,
                suggestion: ErrorMessages[ErrorCodes.INVALID_FILE_TYPE].suggestion,
            };
        }

        return {
            code: ErrorCodes.UNKNOWN_ERROR,
            message: ErrorMessages[ErrorCodes.UNKNOWN_ERROR].message,
            details: error.message,
            recoverable: false,
            suggestion: ErrorMessages[ErrorCodes.UNKNOWN_ERROR].suggestion,
        };
    }

    // 알 수 없는 에러 타입
    return {
        code: ErrorCodes.UNKNOWN_ERROR,
        message: ErrorMessages[ErrorCodes.UNKNOWN_ERROR].message,
        details: String(error),
        recoverable: false,
        suggestion: ErrorMessages[ErrorCodes.UNKNOWN_ERROR].suggestion,
    };
}

export function isRecoverableError(error: unknown): boolean {
    const appError = createAppError(error);
    return appError.recoverable;
}

export function getErrorMessage(error: unknown): string {
    const appError = createAppError(error);
    return appError.message;
}

export function getErrorSuggestion(error: unknown): string | undefined {
    const appError = createAppError(error);
    return appError.suggestion;
}

export function logError(error: unknown, context?: string): void {
    const appError = createAppError(error);

    console.error(`[${context || 'PDF Splitter'}] Error:`, {
        code: appError.code,
        message: appError.message,
        details: appError.details,
        recoverable: appError.recoverable,
        suggestion: appError.suggestion,
        originalError: error,
    });
}

export function createUserFriendlyError(error: unknown): AppError {
    const appError = createAppError(error);

    // 사용자에게 표시할 수 있는 에러 정보만 반환
    return {
        code: appError.code,
        message: appError.message,
        details: appError.details,
        recoverable: appError.recoverable,
        suggestion: appError.suggestion,
    };
}
