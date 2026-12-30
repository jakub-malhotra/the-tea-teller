import { z } from 'zod';

/**
 * Strip ASCII/Unicode control characters (including CR, LF, TAB, NUL),
 * collapse repeated whitespace, and trim ends.
 */
export function stripControlChars(input: string): string {
  return input
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const SanitizedShortTextSchema = z
  .string()
  .max(120, 'Input too long')
  .transform(stripControlChars)
  .refine((val) => val.length >= 1, 'Value cannot be empty')
  .refine((val) => val.length <= 60, 'Must be 60 characters or fewer')
  .refine((val) => !/[<>]/.test(val), 'Angle brackets are not permitted');

export const SourceModeSchema = z.enum(['shelf', 'explore']);
export const TempPrefSchema = z.enum(['hot', 'auto', 'iced']);
export const CaffeinePrefSchema = z.enum(['herbal', 'light', 'full', 'auto']);
export const SeasonSchema = z.enum(['spring', 'summer', 'autumn', 'winter']);
export const TimeOfDaySchema = z.enum([
  'morning',
  'midday',
  'afternoon',
  'evening',
  'late_night',
]);

export const WeatherContextSchema = z.object({
  season: SeasonSchema,
  timeOfDay: TimeOfDaySchema,
  temperatureC: z.number().finite().min(-60).max(60),
  feelsLikeC: z.number().finite().min(-70).max(70).optional(),
  weatherDescription: SanitizedShortTextSchema,
  weatherCode: z.number().int().min(0).max(99).optional(),
  humidity: z.number().finite().min(0).max(100).optional(),
  isDay: z.boolean().optional(),
  locationName: SanitizedShortTextSchema.optional(),
});

export const RecommendRequestSchema = z
  .object({
    mode: SourceModeSchema,
    tempPref: TempPrefSchema,
    caffeinePref: CaffeinePrefSchema,
    context: WeatherContextSchema,
    shelf: z
      .array(SanitizedShortTextSchema)
      .max(50, 'Shelf cannot exceed 50 teas')
      .default([]),
    excludeTeas: z
      .array(SanitizedShortTextSchema)
      .max(10, 'Cannot exclude more than 10 teas')
      .default([]),
  })
  .refine((data) => data.mode !== 'shelf' || data.shelf.length > 0, {
    message: 'Your Tea Shelf needs at least one tea when using My Shelf mode',
    path: ['shelf'],
  });

export type SourceMode = z.infer<typeof SourceModeSchema>;
export type TempPref = z.infer<typeof TempPrefSchema>;
export type CaffeinePref = z.infer<typeof CaffeinePrefSchema>;
export type Season = z.infer<typeof SeasonSchema>;
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;
export type WeatherContext = z.infer<typeof WeatherContextSchema>;
export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;

export const TeaCategorySchema = z.enum([
  'Black',
  'Green',
  'Oolong',
  'White',
  'Pu-erh',
  'Matcha',
  'Chai',
  'Rooibos',
  'Herbal',
]);

export const CaffeineLevelSchema = z.enum([
  'None',
  'Light',
  'Moderate',
  'Full',
]);

export const ServingTemperatureSchema = z.enum(['Hot', 'Iced']);

export const TeaRecommendationSchema = z.object({
  teaName: z.string().trim().min(1).max(80),
  category: TeaCategorySchema,
  caffeineLevel: CaffeineLevelSchema,
  servingMethod: z.string().trim().min(2).max(80),
  servingTemperature: ServingTemperatureSchema,
  whyItFits: z.string().trim().min(12).max(420),
  prepSteps: z.array(z.string().trim().min(3).max(180)).min(2).max(6),
  addIns: z.array(z.string().trim().min(1).max(50)).max(6),
  pairings: z.array(z.string().trim().min(1).max(60)).max(5),
  waterTempC: z.number().int().min(4).max(100),
  waterTempF: z.number().int().min(39).max(212),
  steepSeconds: z.number().int().min(15).max(86400),
  brewNote: z.string().trim().max(160).optional(),
});

export type TeaCategory = z.infer<typeof TeaCategorySchema>;
export type CaffeineLevel = z.infer<typeof CaffeineLevelSchema>;
export type ServingTemperature = z.infer<typeof ServingTemperatureSchema>;
export type TeaRecommendation = z.infer<typeof TeaRecommendationSchema>;

export const RecommendApiResponseSchema = z.object({
  recommendation: TeaRecommendationSchema,
  fallbackUsed: z.boolean(),
});

export type RecommendApiResponse = z.infer<typeof RecommendApiResponseSchema>;

export const CatalogTeaSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  category: TeaCategorySchema,
  caffeineLevel: CaffeineLevelSchema,
  flavorNotes: z.array(z.string()).min(2).max(5),
  origin: z.string().optional(),
  description: z.string().min(10).max(160),
  defaultBrew: z.object({
    waterTempC: z.number().int().min(4).max(100),
    steepSeconds: z.number().int().min(15).max(900),
    icedFriendly: z.boolean(),
  }),
});

export type CatalogTea = z.infer<typeof CatalogTeaSchema>;

export const TEA_CATEGORIES: readonly TeaCategory[] = TeaCategorySchema.options;
