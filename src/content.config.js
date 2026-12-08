import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

// Blog posts: dated markdown under src/content/blog/ named {date}-{name}.md.
// The filename is canonical — the URL slug is the filename minus `.md`,
// exactly as the old src/models/blog.js derived it. This collection is the
// typed-frontmatter groundwork for the future newsmlg2 emission.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    category: z.string().optional(),
    stats: z
      .array(
        z.object({
          // YAML numbers stay numbers in frontmatter (e.g. `value: 0`);
          // coerce so both render exactly as the old Vue `{{ s.value }}`.
          value: z.coerce.string(),
          label: z.coerce.string(),
        })
      )
      .optional(),
  }),
})

export const collections = { blog }
