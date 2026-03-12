import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

const colorEnum = z.enum([
  'primary', 'secondary', 'accent', 'success', 'warning', 'error', 'info', 'neutral',
])

export const aboutCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/about' }),
  schema: z.object({
    presentation: z.object({
      title: z.string(),
      image: z.string(),
      introduction: z.object({
        greeting: z.string(),
        mission: z.string(),
      }),
      values: z.object({
        title: z.string(),
        items: z.array(z.object({ label: z.string(), color: colorEnum })),
      }),
      callToAction: z.object({
        title: z.string(),
        content: z.string(),
      }),
    }),
    differences: z.object({
      title: z.string(),
      image: z.string(),
      introduction: z.object({
        main: z.string(),
        secondary: z.string(),
      }),
      strengths: z.object({
        title: z.string(),
        items: z.array(
          z.object({
            icon: z.string(),
            title: z.string(),
            badge: z.string(),
            badgeVariant: z.enum(['primary', 'secondary', 'neutral']),
            description: z.string(),
            color: colorEnum,
          })
        ),
      }),
      testimonial: z.object({
        quote: z.string(),
        author: z.string(),
        stars: z.number(),
      }),
    }),
    story: z.object({
      title: z.string(),
      image: z.string(),
      introduction: z.object({
        frustration: z.string(),
        realization: z.string(),
      }),
      revelations: z.object({
        title: z.string(),
        items: z.array(
          z.object({
            title: z.string(),
            description: z.string(),
            color: colorEnum,
          })
        ),
      }),
      evolution: z.object({
        approach: z.string(),
        mission: z.string(),
      }),
      quote: z.object({
        text: z.string(),
        author: z.string(),
      }),
    }),
    credentials: z.object({
      title: z.string(),
      description: z.string(),
      accomplishments: z.array(
        z.object({
          icon: z.string(),
          title: z.string(),
          description: z.string(),
          badge: z.string(),
          badgeVariant: z.enum(['primary', 'secondary', 'neutral']),
          action: z.object({ label: z.string(), url: z.string() }).optional(),
        })
      ),
      statistics: z.object({
        title: z.string(),
        items: z.array(
          z.object({
            value: z.string(),
            label: z.string(),
            color: colorEnum,
          })
        ),
      }),
      skills: z.object({
        technical: z.object({
          title: z.string(),
          items: z.array(z.object({ label: z.string(), color: colorEnum })),
        }),
        human: z.object({
          title: z.string(),
          items: z.array(z.object({ label: z.string(), color: colorEnum })),
        }),
      }),
      continuousLearning: z.object({
        title: z.string(),
        description: z.string(),
        badges: z.array(
          z.object({
            label: z.string(),
            variant: z.enum(['primary', 'secondary', 'neutral']),
          })
        ),
        quote: z.object({ text: z.string(), author: z.string() }),
      }),
    }),
  }),
})
