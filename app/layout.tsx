import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ErrorBoundary } from '@/components/error-boundary'
import { AccessibilityProvider } from '@/components/accessibility'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'PDF Splitter - 페이지별 분할 서비스',
    description: 'PDF 파일을 페이지별로 분할하여 다운로드할 수 있는 서비스입니다.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="ko">
            <body className={inter.className}>
                <ErrorBoundary>
                    <AccessibilityProvider>
                        <div className="min-h-screen bg-gray-50">
                            {children}
                        </div>
                    </AccessibilityProvider>
                </ErrorBoundary>
            </body>
        </html>
    )
}
