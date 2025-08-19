import { useEffect, useRef, useState, useCallback } from 'react';

export interface PerformanceMetrics {
    memoryUsage: number; // MB
    processingTime: number; // ms
    fileSize: number; // bytes
    pageCount: number;
    timestamp: number;
}

export interface PerformanceThresholds {
    memoryWarning: number; // MB
    memoryCritical: number; // MB
    processingTimeout: number; // ms
    fileSizeWarning: number; // bytes
}

const DEFAULT_THRESHOLDS: PerformanceThresholds = {
    memoryWarning: 100, // 100MB
    memoryCritical: 200, // 200MB
    processingTimeout: 30000, // 30초
    fileSizeWarning: 25 * 1024 * 1024, // 25MB
};

export function usePerformanceMonitor(
    thresholds: Partial<PerformanceThresholds> = {}
) {
    const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);
    const [warnings, setWarnings] = useState<string[]>([]);
    const [isMonitoring, setIsMonitoring] = useState(false);
    const startTimeRef = useRef<number>(0);
    const intervalRef = useRef<NodeJS.Timeout>();

    const finalThresholds = { ...DEFAULT_THRESHOLDS, ...thresholds };

    const getMemoryUsage = useCallback((): number => {
        if ('memory' in performance) {
            const memory = (performance as any).memory;
            return memory ? memory.usedJSHeapSize / (1024 * 1024) : 0;
        }
        return 0;
    }, []);

    const startMonitoring = useCallback(() => {
        setIsMonitoring(true);
        startTimeRef.current = performance.now();

        // 메모리 사용량을 주기적으로 모니터링
        intervalRef.current = setInterval(() => {
            const memoryUsage = getMemoryUsage();
            const currentTime = performance.now();
            const processingTime = currentTime - startTimeRef.current;

            const currentMetrics: PerformanceMetrics = {
                memoryUsage,
                processingTime,
                fileSize: 0,
                pageCount: 0,
                timestamp: Date.now(),
            };

            setMetrics(prev => [...prev, currentMetrics]);

            // 메모리 사용량 경고 체크
            if (memoryUsage > finalThresholds.memoryCritical) {
                setWarnings(prev => [...prev, `메모리 사용량이 임계치(${finalThresholds.memoryCritical}MB)를 초과했습니다.`]);
            } else if (memoryUsage > finalThresholds.memoryWarning) {
                setWarnings(prev => [...prev, `메모리 사용량이 높습니다: ${memoryUsage.toFixed(1)}MB`]);
            }

            // 처리 시간 경고 체크
            if (processingTime > finalThresholds.processingTimeout) {
                setWarnings(prev => [...prev, `처리 시간이 ${(finalThresholds.processingTimeout / 1000).toFixed(0)}초를 초과했습니다.`]);
            }
        }, 1000); // 1초마다 체크
    }, [finalThresholds, getMemoryUsage]);

    const stopMonitoring = useCallback(() => {
        setIsMonitoring(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = undefined;
        }
    }, []);

    const updateFileInfo = useCallback((fileSize: number, pageCount: number) => {
        const currentMetrics = metrics[metrics.length - 1];
        if (currentMetrics) {
            const updatedMetrics = {
                ...currentMetrics,
                fileSize,
                pageCount,
            };

            setMetrics(prev => [...prev.slice(0, -1), updatedMetrics]);

            // 파일 크기 경고 체크
            if (fileSize > finalThresholds.fileSizeWarning) {
                setWarnings(prev => [...prev, `파일 크기가 큽니다: ${(fileSize / (1024 * 1024)).toFixed(1)}MB`]);
            }
        }
    }, [metrics, finalThresholds.fileSizeWarning]);

    const getCurrentMetrics = useCallback((): PerformanceMetrics | null => {
        return metrics.length > 0 ? metrics[metrics.length - 1] : null;
    }, [metrics]);

    const getAverageMemoryUsage = useCallback((): number => {
        if (metrics.length === 0) return 0;
        const total = metrics.reduce((sum, metric) => sum + metric.memoryUsage, 0);
        return total / metrics.length;
    }, [metrics]);

    const getPeakMemoryUsage = useCallback((): number => {
        if (metrics.length === 0) return 0;
        return Math.max(...metrics.map(metric => metric.memoryUsage));
    }, [metrics]);

    const clearWarnings = useCallback(() => {
        setWarnings([]);
    }, []);

    const resetMetrics = useCallback(() => {
        setMetrics([]);
        setWarnings([]);
        startTimeRef.current = 0;
    }, []);

    // 컴포넌트 언마운트 시 정리
    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    return {
        metrics,
        warnings,
        isMonitoring,
        startMonitoring,
        stopMonitoring,
        updateFileInfo,
        getCurrentMetrics,
        getAverageMemoryUsage,
        getPeakMemoryUsage,
        clearWarnings,
        resetMetrics,
        thresholds: finalThresholds,
    };
}
