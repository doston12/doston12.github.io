/**
 * Content collection schemas. Canonical field definitions: specs/001-sdet-portfolio-site/data-model.md
 * A schema error fails `astro build` with the file path and field name (US6, FR-027).
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { findSkillLevel, isValidPeriod, unsourcedClaims } from './lib/content-rules';

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const year = z.union([z.number().int(), z.string().regex(/^\d{4}$/)]).transform(String);
const date = z.coerce.date();

const yamlIn = (dir: string) => glob({ pattern: '**/*.{yaml,yml}', base: `./src/content/${dir}` });
const mdIn = (dir: string) => glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${dir}` });

const profile = defineCollection({
  loader: yamlIn('profile'),
  schema: ({ image }) =>
    z
      .object({
        name: z.string().min(1),
        headline: z.string().min(1).max(80),
        summary: z.string().min(1).max(400),
        availability: z.object({
          status: z.enum(['available', 'limited', 'unavailable']),
          note: z.string().optional(),
        }),
        location: z.string().min(1),
        timezone: z.string().optional(),
        email: z.email(),
        linkedin: z.url().refine((u) => new URL(u).hostname.endsWith('linkedin.com'), 'Must be a linkedin.com URL'),
        github: z.url().optional(),
        photo: image().optional(),
        photoAlt: z.string().optional(),
        services: z
          .array(z.object({ title: z.string().min(1).max(60), description: z.string().min(1).max(160) }).strict())
          .max(4)
          .default([]),
      })
      .strict(),
});

const experience = defineCollection({
  loader: yamlIn('experience'),
  schema: z
    .object({
      role: z.string().min(1),
      organisation: z.string().min(1),
      confidential: z.boolean().default(false),
      url: z.url().optional(),
      location: z.string().min(1),
      start: yearMonth,
      end: z.union([yearMonth, z.literal('present')]),
      engagement: z.enum(['employee', 'contract', 'freelance']),
      summary: z.string().optional(),
      outcomes: z.array(z.string().min(1)).min(2).max(8),
      technologies: z.array(z.string()).optional(),
      evidence: z.array(z.url()).optional(),
    })
    .strict()
    .superRefine((entry, ctx) => {
      if (!isValidPeriod(entry.start, entry.end)) {
        ctx.addIssue({ code: 'custom', path: ['end'], message: '"end" is before "start"' });
      }
      if (entry.confidential && entry.url) {
        ctx.addIssue({ code: 'custom', path: ['url'], message: 'Confidential entries must not link to the organisation' });
      }
      if (entry.confidential && /^https?:\/\//.test(entry.organisation)) {
        ctx.addIssue({ code: 'custom', path: ['organisation'], message: 'Confidential organisation must be a description, not a URL' });
      }
      for (const message of unsourcedClaims(entry.outcomes, entry.evidence)) {
        ctx.addIssue({ code: 'custom', path: ['outcomes'], message });
      }
    }),
});

const skills = defineCollection({
  loader: yamlIn('skills'),
  schema: z
    .object({
      area: z.string().min(1),
      order: z.number().int(),
      skills: z.array(
        z.string().min(1).superRefine((skill, ctx) => {
          const level = findSkillLevel(skill);
          if (level) ctx.addIssue({ code: 'custom', message: `Skill "${skill}" has a level ("${level}"); levels are not allowed (FR-007)` });
        }),
      ).min(1),
    })
    .strict(),
});

const certifications = defineCollection({
  loader: yamlIn('certifications'),
  schema: z
    .object({
      name: z.string().min(1),
      issuer: z.string().min(1),
      date,
      expires: date.optional(),
      verifyUrl: z.url().optional(),
    })
    .strict(),
});

const education = defineCollection({
  loader: yamlIn('education'),
  schema: z
    .object({
      institution: z.string().min(1),
      qualification: z.string().min(1),
      start: year,
      end: year.optional(),
    })
    .strict(),
});

const topics = defineCollection({
  loader: yamlIn('topics'),
  schema: z.object({ name: z.string().min(1), description: z.string().min(1).max(200) }).strict(),
});

const blog = defineCollection({
  loader: mdIn('blog'),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1).max(90),
        description: z.string().min(50).max(160),
        pubDate: date,
        updatedDate: date.optional(),
        topics: z.array(reference('topics')).min(1),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        draft: z.boolean().default(false),
      })
      .strict()
      .superRefine((post, ctx) => {
        if (post.updatedDate && post.updatedDate < post.pubDate) {
          ctx.addIssue({ code: 'custom', path: ['updatedDate'], message: '"updatedDate" is before "pubDate"' });
        }
        if (post.cover && !post.coverAlt) {
          ctx.addIssue({ code: 'custom', path: ['coverAlt'], message: '"coverAlt" is required when "cover" is set' });
        }
      }),
});

const projects = defineCollection({
  loader: mdIn('projects'),
  schema: z
    .object({
      name: z.string().min(1),
      tagline: z.string().min(1).max(120),
      technologies: z.array(z.string()).min(1),
      status: z.enum(['active', 'maintained', 'archived']),
      role: z.string().min(1),
      links: z
        .object({ repo: z.url().optional(), docs: z.url().optional(), demo: z.url().optional() })
        .strict()
        .refine((l) => Boolean(l.repo || l.docs || l.demo), 'At least one of links.repo, links.docs, links.demo is required'),
      order: z.number().int().optional(),
      featured: z.boolean().default(false),
    })
    .strict(),
});

const courses = defineCollection({
  loader: mdIn('courses'),
  schema: z
    .object({
      title: z.string().min(1),
      level: z.enum(['beginner', 'intermediate', 'advanced']),
      summary: z.string().min(1),
      outcomes: z.array(z.string().min(1)).min(2),
      draft: z.boolean().default(false),
    })
    .strict(),
});

const lessons = defineCollection({
  loader: mdIn('lessons'),
  schema: z
    .object({
      course: reference('courses'),
      order: z.number().int().min(1),
      title: z.string().min(1),
      minutes: z.number().int().positive().optional(),
      youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'YouTube id must be 11 characters').optional(),
      draft: z.boolean().default(false),
    })
    .strict(),
});

const books = defineCollection({
  loader: mdIn('books'),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        author: z.string().min(1),
        finished: date,
        takeaway: z.string().min(1).max(280),
        cover: image().optional(),
        link: z.url().optional(),
      })
      .strict(),
});

export const collections = {
  profile,
  experience,
  skills,
  certifications,
  education,
  topics,
  blog,
  projects,
  courses,
  lessons,
  books,
};
