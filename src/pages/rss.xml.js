import { getCollection } from 'astro:content'
import config from '../config.js'

export async function GET() {
  const posts = (await getCollection('blog'))
    .map((entry) => ({
      slug: entry.id,
      title: entry.data.title,
      date: entry.data.date.toISOString(),
      pubDate: entry.data.date.toUTCString(),
      excerpt: entry.data.excerpt,
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))

  const escapeXml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')

  const items = posts
    .map((post) => {
      const link = `${config.baseUrl}/blog/${post.slug}`
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${post.pubDate}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Omnizip Blog</title>
    <link>${config.baseUrl}/blog</link>
    <description>Announcements, benchmark write-ups and format deep-dives from the Omnizip team.</description>
    <language>en</language>
    <lastBuildDate>${posts[0] ? new Date(posts[0].date).toUTCString() : new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${config.baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
