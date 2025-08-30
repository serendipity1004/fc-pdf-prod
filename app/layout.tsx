import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ErrorBoundary } from '@/components/error-boundary'
import { AccessibilityProvider } from '@/components/accessibility'
import { ThemeProvider } from '@/components/theme-provider'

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
            <head>
                {/* Google AdSense */}
                <script
                    async
                    src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR_PUBLISHER_ID"
                    crossOrigin="anonymous"
                />
            </head>
            <body className={inter.className}>
                <ErrorBoundary>
                    <ThemeProvider>
                        <AccessibilityProvider>
                            <div className="min-h-screen bg-background">
                                {children}
                            </div>
                        </AccessibilityProvider>
                    </ThemeProvider>
                </ErrorBoundary>
            </body>
        </html>
    )
}
