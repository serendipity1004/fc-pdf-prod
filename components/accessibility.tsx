'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';

// 접근성 컨텍스트
interface AccessibilityContextType {
    announceMessage: (message: string) => void;
    setFocus: (elementId: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

export function useAccessibility() {
    const context = useContext(AccessibilityContext);
    if (!context) {
        throw new Error('useAccessibility must be used within an AccessibilityProvider');
    }
    return context;
}

// 접근성 제공자
export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
    const announceRef = useRef<HTMLDivElement>(null);

    const announceMessage = (message: string) => {
        if (announceRef.current) {
            announceRef.current.textContent = message;
            // 스크린 리더가 메시지를 읽도록 강제
            announceRef.current.setAttribute('aria-live', 'polite');
            setTimeout(() => {
                if (announceRef.current) {
                    announceRef.current.textContent = '';
                }
            }, 1000);
        }
    };

    const setFocus = (elementId: string) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.focus();
        }
    };

    return (
        <AccessibilityContext.Provider value={{ announceMessage, setFocus }}>
            {children}
            {/* 스크린 리더 전용 알림 영역 */}
            <div
                ref={announceRef}
                className="sr-only"
                aria-live="polite"
                aria-atomic="true"
            />
        </AccessibilityContext.Provider>
    );
}

// 키보드 네비게이션을 위한 훅
export function useKeyboardNavigation() {
    const handleKeyDown = (event: React.KeyboardEvent, onEnter?: () => void, onEscape?: () => void) => {
        switch (event.key) {
            case 'Enter':
            case ' ':
                event.preventDefault();
                onEnter?.();
                break;
            case 'Escape':
                event.preventDefault();
                onEscape?.();
                break;
        }
    };

    const handleArrowKeys = (
        event: React.KeyboardEvent,
        onUp?: () => void,
        onDown?: () => void,
        onLeft?: () => void,
        onRight?: () => void
    ) => {
        switch (event.key) {
            case 'ArrowUp':
                event.preventDefault();
                onUp?.();
                break;
            case 'ArrowDown':
                event.preventDefault();
                onDown?.();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                onLeft?.();
                break;
            case 'ArrowRight':
                event.preventDefault();
                onRight?.();
                break;
        }
    };

    return { handleKeyDown, handleArrowKeys };
}

// 접근성 버튼 컴포넌트
interface AccessibleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    description?: string;
    onEnter?: () => void;
    onEscape?: () => void;
}

export function AccessibleButton({
    children,
    description,
    onEnter,
    onEscape,
    ...props
}: AccessibleButtonProps) {
    const { handleKeyDown } = useKeyboardNavigation();

    return (
        <button
            {...props}
            onKeyDown={(e) => handleKeyDown(e, onEnter, onEscape)}
            aria-label={description}
            role="button"
            tabIndex={0}
        >
            {children}
        </button>
    );
}

// 접근성 입력 필드 컴포넌트
interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    description?: string;
    error?: string;
    required?: boolean;
}

export function AccessibleInput({
    label,
    description,
    error,
    required = false,
    id,
    ...props
}: AccessibleInputProps) {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const descriptionId = `${inputId}-description`;
    const errorId = `${inputId}-error`;

    return (
        <div className="space-y-2">
            <label
                htmlFor={inputId}
                className="block text-sm font-medium text-card-foreground"
            >
                {label}
                {required && <span className="text-destructive ml-1">*</span>}
            </label>
            <input
                id={inputId}
                aria-describedby={`${descriptionId} ${errorId}`.trim()}
                aria-invalid={!!error}
                required={required}
                {...props}
                className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-card text-card-foreground ${error ? 'border-destructive' : 'border-border'
                    }`}
            />
            {description && (
                <p id={descriptionId} className="text-sm text-muted-foreground">
                    {description}
                </p>
            )}
            {error && (
                <p id={errorId} className="text-sm text-destructive" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

// 접근성 모달 컴포넌트
interface AccessibleModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    description?: string;
}

export function AccessibleModal({
    isOpen,
    onClose,
    title,
    children,
    description
}: AccessibleModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);
    const { handleKeyDown } = useKeyboardNavigation();

    useEffect(() => {
        if (isOpen) {
            // 모달이 열릴 때 포커스를 모달로 이동
            modalRef.current?.focus();

            // ESC 키로 모달 닫기
            const handleEscape = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    onClose();
                }
            };

            document.addEventListener('keydown', handleEscape);
            return () => document.removeEventListener('keydown', handleEscape);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto"
            aria-modal="true"
            role="dialog"
            aria-labelledby="modal-title"
            aria-describedby={description ? "modal-description" : undefined}
        >
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                {/* 배경 오버레이 */}
                <div
                    className="fixed inset-0 bg-gray-500/75 dark:bg-black/75 transition-opacity"
                    aria-hidden="true"
                    onClick={onClose}
                />

                {/* 모달 컨텐츠 */}
                <div
                    ref={modalRef}
                    className="inline-block align-bottom bg-card rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-border"
                    tabIndex={-1}
                    onKeyDown={(e) => handleKeyDown(e, undefined, onClose)}
                >
                    <div className="bg-card px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                                <h3
                                    id="modal-title"
                                    className="text-lg leading-6 font-medium text-card-foreground"
                                >
                                    {title}
                                </h3>
                                {description && (
                                    <p id="modal-description" className="mt-2 text-sm text-muted-foreground">
                                        {description}
                                    </p>
                                )}
                                <div className="mt-4">
                                    {children}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// 스크린 리더 전용 텍스트
export function ScreenReaderOnly({ children }: { children: React.ReactNode }) {
    return (
        <span className="sr-only">
            {children}
        </span>
    );
}

// 접근성 개선을 위한 포커스 표시기
export function FocusIndicator() {
    return (
        <style jsx global>{`
      *:focus {
        outline: 2px solid hsl(var(--primary));
        outline-offset: 2px;
      }
      
      *:focus:not(:focus-visible) {
        outline: none;
      }
      
      *:focus-visible {
        outline: 2px solid hsl(var(--primary));
        outline-offset: 2px;
      }
    `}</style>
    );
}
