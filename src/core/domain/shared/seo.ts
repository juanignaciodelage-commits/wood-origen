import { z } from "zod";

export const seoSchema = z
  .object({
    title: z.string().max(70).default(""),
    description: z.string().max(200).default(""),
    canonical: z.string().max(300).default(""),
    indexable: z.boolean().default(true),
    ogImageId: z.string().nullable().default(null),
  })
  .default({ title: "", description: "", canonical: "", indexable: true, ogImageId: null });

export type Seo = z.infer<typeof seoSchema>;

export const slugSchema = z
  .string()
  .min(1, "Slug obligatorio")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones");

export const labelValueSchema = z.object({
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(200),
});
export type LabelValue = z.infer<typeof labelValueSchema>;

export const linkSchema = z.object({
  label: z.string().min(1).max(60),
  href: z.string().min(1).max(300),
});
export type Link = z.infer<typeof linkSchema>;

export const nullableId = z.string().nullable().default(null);
