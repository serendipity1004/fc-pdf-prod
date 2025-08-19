'use client';

import React, { useState } from 'react';
import { usePerformanceMonitor, PerformanceMetrics } from '@/hooks/use-performance-monitor';

interface PerformanceMonitorProps {
    className?: string;
    showDetails?: boolean;
}

export function PerformanceMonitor({ className = '', showDetails = false }: PerformanceMonitorProps) {
    const [isExpanded, setIsExpanded] = useState(showDetails);
    const {
        metrics,
        warnings,
        isMonitoring,
        getCurrentMetrics,
        getAverageMemoryUsage,
        getPeakMemoryUsage,
        clearWarnings,
        resetMetrics,
        thresholds
    } = usePerformanceMonitor();

    const currentMetrics = getCurrentMetrics();
    const averageMemory = getAverageMemoryUsage();
    const peakMemory = getPeakMemoryUsage();

    if (!isMonitoring && metrics.length === 0) {
        return null;
    }

    return (
        <div className={`bg-white rounded-lg shadow-sm border p-4 ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                    성능 모니터링
                </h3>
                <div className="flex space-x-2">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                        aria-label={isExpanded ? '상세 정보 접기' : '상세 정보 펼치기'}
                    >
                        {isExpanded ? '접기' : '펼치기'}
                    </button>
                    <button
                        onClick={clearWarnings}
                        className="text-sm text-yellow-600 hover:text-yellow-700"
                        aria-label="경고 메시지 지우기"
                    >
                        경고 지우기
                    </button>
                    <button
                        onClick={resetMetrics}
                        className="text-sm text-red-600 hover:text-red-700"
                        aria-label="성능 지표 초기화"
                    >
                        초기화
                    </button>
                </div>
            </div>

            {/* 현재 상태 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                        {currentMetrics ? `${currentMetrics.memoryUsage.toFixed(1)}` : '0.0'}
                    </div>
                    <div className="text-sm text-gray-500">메모리 (MB)</div>
                </div>

                <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {currentMetrics ? `${(currentMetrics.processingTime / 1000).toFixed(1)}` : '0.0'}
                    </div>
                    <div className="text-sm text-gray-500">처리 시간 (초)</div>
                </div>

                <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                        {currentMetrics ? `${(currentMetrics.fileSize / (1024 * 1024)).toFixed(1)}` : '0.0'}
                    </div>
                    <div className="text-sm text-gray-500">파일 크기 (MB)</div>
                </div>

                <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                        {currentMetrics ? currentMetrics.pageCount : 0}
                    </div>
                    <div className="text-sm text-gray-500">페이지 수</div>
                </div>
            </div>

            {/* 경고 메시지 */}
            {warnings.length > 0 && (
                <div className="mb-4">
                    <h4 className="text-sm font-medium text-yellow-800 mb-2">경고</h4>
                    <div className="space-y-2">
                        {warnings.map((warning, index) => (
                            <div
                                key={index}
                                className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-md"
                                role="alert"
                            >
                                <svg className="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <span className="text-sm text-yellow-800">{warning}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 상세 정보 */}
            {isExpanded && (
                <div className="space-y-4">
                    {/* 임계치 정보 */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">임계치 설정</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">메모리 경고:</span>
                                <span className="ml-2 font-medium">{thresholds.memoryWarning}MB</span>
                            </div>
                            <div>
                                <span className="text-gray-500">메모리 임계:</span>
                                <span className="ml-2 font-medium">{thresholds.memoryCritical}MB</span>
                            </div>
                            <div>
                                <span className="text-gray-500">처리 시간 제한:</span>
                                <span className="ml-2 font-medium">{thresholds.processingTimeout / 1000}초</span>
                            </div>
                            <div>
                                <span className="text-gray-500">파일 크기 경고:</span>
                                <span className="ml-2 font-medium">{thresholds.fileSizeWarning / (1024 * 1024)}MB</span>
                            </div>
                        </div>
                    </div>

                    {/* 통계 정보 */}
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">통계</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">평균 메모리:</span>
                                <span className="ml-2 font-medium">{averageMemory.toFixed(1)}MB</span>
                            </div>
                            <div>
                                <span className="text-gray-500">최대 메모리:</span>
                                <span className="ml-2 font-medium">{peakMemory.toFixed(1)}MB</span>
                            </div>
                            <div>
                                <span className="text-gray-500">측정 횟수:</span>
                                <span className="ml-2 font-medium">{metrics.length}회</span>
                            </div>
                        </div>
                    </div>

                    {/* 실시간 그래프 (간단한 텍스트 기반) */}
                    {metrics.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">메모리 사용량 추이</h4>
                            <div className="h-20 bg-gray-100 rounded p-2 flex items-end space-x-1">
                                {metrics.slice(-20).map((metric, index) => {
                                    const height = Math.min((metric.memoryUsage / thresholds.memoryCritical) * 100, 100);
                                    const color = metric.memoryUsage > thresholds.memoryCritical ? 'bg-red-400' :
                                        metric.memoryUsage > thresholds.memoryWarning ? 'bg-yellow-400' : 'bg-blue-400';

                                    return (
                                        <div
                                            key={index}
                                            className={`w-2 ${color} rounded-t`}
                                            style={{ height: `${height}%` }}
                                            title={`${metric.memoryUsage.toFixed(1)}MB`}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* 모니터링 상태 */}
            <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">모니터링 상태:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${isMonitoring
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                        {isMonitoring ? '활성' : '비활성'}
                    </span>
                </div>
            </div>
        </div>
    );
}
