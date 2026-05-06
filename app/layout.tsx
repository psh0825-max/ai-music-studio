import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth'

const siteUrl = 'https://songbit.lightonpluslab.com'
const ogImageUrl = `${siteUrl}/api/og`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Songbit — AI 뮤직 스튜디오',
    template: '%s | Songbit'
  },
  description: '장르와 분위기만 고르면 AI가 가사 작성부터 보컬 곡 생성까지 한번에! 누구나 쉽게 나만의 음악을 만들어보세요.',
  keywords: ['AI', '음악', '작곡', '가사', '뮤직', 'AI 음악', 'AI 작곡', '음악 생성', 'AI Music', '인공지능 작곡', '자동 작곡', '음악 제작'],
  authors: [{ name: 'LightOn+ Lab', url: 'https://lightonpluslab.com' }],
  creator: 'LightOn+ Lab',
  publisher: 'LightOn+ Lab',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'Songbit',
    title: 'Songbit — AI 뮤직 스튜디오',
    description: '버튼 하나로 가사→음악→다운로드까지. AI가 만드는 나만의 음악',
    url: siteUrl,
    locale: 'ko_KR',
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: 'Songbit - AI 뮤직 스튜디오',
        type: 'image/png',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@lightonpluslab',
    creator: '@lightonpluslab',
    title: 'Songbit — AI 뮤직 스튜디오',
    description: '장르와 분위기만 고르면 AI가 나만의 음악을 만들어줘요',
    images: [ogImageUrl],
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [
      { url: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
    ],
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'Songbit',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: '#0a0a0f',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: 'Songbit',
              description: '장르와 분위기만 고르면 AI가 가사 작성부터 보컬 곡 생성까지 한번에! 누구나 쉽게 나만의 음악을 만들어보세요.',
              applicationCategory: 'MusicApplication',
              operatingSystem: 'Any',
              url: siteUrl,
              author: {
                '@type': 'Organization',
                name: 'LightOn+ Lab',
                url: 'https://lightonpluslab.com'
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.8',
                ratingCount: '1250'
              },
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'KRW',
                description: '무료 AI 음악 생성 서비스'
              },
              featureList: [
                'AI 가사 생성',
                'AI 음악 생성',
                '다양한 장르 지원',
                'MP3 다운로드',
                '악보 생성',
                '뮤직비디오 생성'
              ],
              screenshot: ogImageUrl,
              image: ogImageUrl
            })
          }}
        />
      </head>
      <body>
        <AuthProvider>
          <div className="app-container">
            {children}
          </div>
        </AuthProvider>
        
        {/* Service Worker 등록 */}
        <script 
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `
          }}
        />
      </body>
    </html>
  )
}
