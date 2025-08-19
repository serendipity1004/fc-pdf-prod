import React from 'react';

interface ProgressIndicatorProps {
    isProcessing: boolean;
    progress: number;
    currentPage: number;
    totalPages: number;
    error: string | null;
    onClearError: () => void;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
    isProcessing,
    progress,
    currentPage,
    totalPages,
    error,
    onClearError
}) => {
    if (!isProcessing && !error && progress === 0) {
        return null;
    }

    return (
        <div className="bg-card rounded-lg shadow p-6 mb-6 border border-border">
            {/* 에러 표시 */}
            {error && (
                <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-destructive mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <span className="text-destructive font-medium">{error}</span>
                        </div>
                        <button
                            onClick={onClearError}
                            className="text-destructive hover:text-destructive/80 font-medium text-sm transition-colors"
                        >
                            닫기
                        </button>
                    </div>
                </div>
            )}

            {/* 진행률 표시 */}
            {isProcessing && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-card-foreground">
                            PDF 처리 중...
                        </h3>
                        <span className="text-sm text-muted-foreground">
                            {currentPage} / {totalPages} 페이지
                        </span>
                    </div>

                    {/* 진행률 바 */}
                    <div className="w-full bg-muted rounded-full h-3">
                        <div
                            className="bg-primary h-3 rounded-full transition-all duration-300 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* 진행률 퍼센트 */}
                    <div className="text-center">
                        <span className="text-2xl font-bold text-primary">{progress}%</span>
                    </div>

                    {/* 처리 상태 메시지 */}
                    <div className="text-center text-muted-foreground">
                        {progress < 100 ? (
                            <div className="flex items-center justify-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                <span>페이지를 분할하고 있습니다...</span>
                            </div>
                        ) : (
                            <span className="text-green-600 font-medium">처리 완료!</span>
                        )}
                    </div>
                </div>
            )}

            {/* 완료 상태 표시 */}
            {!isProcessing && progress === 100 && !error && (
                <div className="text-center p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="flex items-center justify-center space-x-2 text-green-600">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-lg font-medium">
                            PDF 분할이 완료되었습니다! ({totalPages}페이지)
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};
