import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://songbit.lightonpluslab.com'
  const currentDate = new Date()

  return [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/api/og`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.5,
    }
  ]
}