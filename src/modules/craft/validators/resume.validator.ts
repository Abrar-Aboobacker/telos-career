import { z } from "zod";

export const personalInfoSchema = z.object({
  name: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  summary: z.string().optional(),
});

export const experienceItemSchema = z.object({
  company: z.string().default(""),
  role: z.string().default(""),
  duration: z.string().default(""),
  bullets: z.array(z.string()).default([]),
});

export const projectItemSchema = z.object({
  name: z.string().default(""),
  role: z.string().optional(),
  duration: z.string().optional(),
  description: z.string().default(""),
  bullets: z.array(z.string()).default([]),
  technologies: z.array(z.string()).optional(),
  link: z.string().optional(),
});

export const educationItemSchema = z.object({
  institution: z.string().default(""),
  degree: z.string().default(""),
  year: z.string().default(""),
});

export const parsedResumeSchema = z.object({
  personalInfo: personalInfoSchema,
  skills: z.array(z.string()).default([]),
  categorizedSkills: z
    .object({
      languages: z.array(z.string()).default([]),
      frameworks: z.array(z.string()).default([]),
      developerTools: z.array(z.string()).default([]),
    })
    .optional(),
  experience: z.array(experienceItemSchema).default([]),
  projects: z.array(projectItemSchema).optional().default([]),
  education: z.array(educationItemSchema).default([]),
});

export type ParsedResume = z.infer<typeof parsedResumeSchema>;
export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
