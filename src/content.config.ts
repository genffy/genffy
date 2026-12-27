// Content Layer definitions. Posts are kept per language because zh and en are written independently
// (not translations of each other): only when both languages happen to have the same slug does the
// language switch jump to the counterpart.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** String list that drops blanks ("tags: [a, \"\"]") and trims each value. */
const stringList = z
  .array(z.string())
  .default([])
  .transform((list) => list.map((item) => item.trim()).filter(Boolean));

/** Frontmatter `description:` left empty parses as null; it becomes "" everywhere. */
const optionalText = z.preprocess((value) => value ?? '', z.string());

const cover = z
  .object({
    image: z.string(),
    alt: z.string().optional(),
    caption: z.string().optional(),
    relative: z.boolean().optional(),
  })
  .optional();

// Same shape as the Hugo frontmatter, field names included, so the posts moved over unchanged.
const postSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  lastmod: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  author: z.string().default('genffy'),
  description: optionalText,
  summary: z.string().optional(),
  tags: stringList,
  categories: stringList,
  series: stringList,
  cover,
  ShowToc: z.boolean().default(true),
  TocOpen: z.boolean().default(false),
  // Hugo-only knobs that still appear in the frontmatter; read by the layout for parity.
  layout: z.string().optional(),
  hideMeta: z.boolean().default(false),
});

const pageSchema = z.object({
  title: z.string(),
  date: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  description: optionalText,
  // Site default was ShowToc: true; about.md opts out explicitly.
  ShowToc: z.boolean().default(true),
  TocOpen: z.boolean().default(false),
  layout: z.string().optional(),
  hideMeta: z.boolean().default(false),
});

const posts = (lang: 'zh' | 'en') =>
  defineCollection({
    loader: glob({ pattern: '**/*.md', base: `./src/content/posts/${lang}` }),
    schema: postSchema,
  });

const pages = (lang: 'zh' | 'en') =>
  defineCollection({
    loader: glob({ pattern: '**/*.md', base: `./src/content/pages/${lang}` }),
    schema: pageSchema,
  });

export const collections = {
  postsZh: posts('zh'),
  postsEn: posts('en'),
  pagesZh: pages('zh'),
  pagesEn: pages('en'),
};
