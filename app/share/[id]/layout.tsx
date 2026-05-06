import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://songbit.lightonpluslab.com'

  return {
    title: 'Songbit — AI로 만든 곡',
    description: 'AI가 작사·작곡한 나만의 곡을 들어보세요! Songbit에서 무료로 만들어보세요.',
    openGraph: {
      title: 'Songbit — AI로 만든 곡 🎵',
      description: 'AI가 작사·작곡한 나만의 곡을 들어보세요!',
      url: `${baseUrl}/share/${id}`,
      siteName: 'Songbit',
      images: [`${baseUrl}/api/og?id=${id}`],
      type: 'music.song',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Songbit — AI로 만든 곡 🎵',
      description: 'AI가 작사·작곡한 나만의 곡을 들어보세요!',
    },
  }
}

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return children
}
