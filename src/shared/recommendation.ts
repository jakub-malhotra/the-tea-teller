import { readFileSync } from 'node:fs';
import {
  type CaffeineLevel,
  type CatalogTea,
  type RecommendRequest,
  type Season,
  type ServingTemperature,
  type TeaCategory,
  type TeaRecommendation,
  TeaRecommendationSchema,
  type TimeOfDay,
} from './schemas.js';

const FALLBACK_CATALOG: CatalogTea[] = [
  {
    id: 'earl-grey',
    name: 'Earl Grey',
    category: 'Black',
    caffeineLevel: 'Full',
    flavorNotes: ['Bergamot', 'Citrus', 'Floral'],
    origin: 'Blend (India / Sri Lanka)',
    description: 'Classic black tea perfumed with bright Italian bergamot oil.',
    defaultBrew: { waterTempC: 96, steepSeconds: 240, icedFriendly: true },
  },
  {
    id: 'chamomile',
    name: 'Roman Chamomile',
    category: 'Herbal',
    caffeineLevel: 'None',
    flavorNotes: ['Honeyed Apple', 'Daisy', 'Soothing'],
    origin: 'Egypt / Europe',
    description: 'Whole golden blossoms steeping into a soft, calming cup.',
    defaultBrew: { waterTempC: 96, steepSeconds: 300, icedFriendly: true },
  },
  {
    id: 'sencha',
    name: 'Sencha',
    category: 'Green',
    caffeineLevel: 'Moderate',
    flavorNotes: ['Fresh Grass', 'Sweet Pea', 'Umami'],
    origin: 'Shizuoka, Japan',
    description: 'Steamed emerald leaves yielding a vibrant, brisk cup.',
    defaultBrew: { waterTempC: 75, steepSeconds: 75, icedFriendly: true },
  },
];

function loadCatalog(): CatalogTea[] {
  try {
    const raw = readFileSync(new URL('../data/teas.json', import.meta.url), 'utf8');
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as CatalogTea[])
      : FALLBACK_CATALOG;
  } catch {
    return FALLBACK_CATALOG;
  }
}

const CATALOG = loadCatalog();

function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function formatSeason(season: Season): string {
  return season.charAt(0).toUpperCase() + season.slice(1);
}

function formatTimeOfDay(timeOfDay: TimeOfDay): string {
  switch (timeOfDay) {
    case 'morning':
      return 'morning';
    case 'midday':
      return 'midday';
    case 'afternoon':
      return 'afternoon';
    case 'evening':
      return 'evening';
    case 'late_night':
      return 'late night';
  }
}

function inferMetadataFromName(name: string): {
  category: TeaCategory;
  caffeineLevel: CaffeineLevel;
  waterTempC: number;
  steepSeconds: number;
  icedFriendly: boolean;
} {
  const lower = normalize(name);
  const exact = CATALOG.find((tea) => normalize(tea.name) === lower);
  if (exact) {
    return {
      category: exact.category,
      caffeineLevel: exact.caffeineLevel,
      waterTempC: exact.defaultBrew.waterTempC,
      steepSeconds: exact.defaultBrew.steepSeconds,
      icedFriendly: exact.defaultBrew.icedFriendly,
    };
  }

  if (lower.includes('matcha')) {
    return { category: 'Matcha', caffeineLevel: 'Full', waterTempC: 76, steepSeconds: 60, icedFriendly: true };
  }
  if (lower.includes('chai') || lower.includes('masala')) {
    return {
      category: 'Chai',
      caffeineLevel: lower.includes('rooibos') || lower.includes('turmeric') ? 'None' : 'Full',
      waterTempC: 99,
      steepSeconds: 300,
      icedFriendly: true,
    };
  }
  if (lower.includes('rooibos') || lower.includes('honeybush')) {
    return { category: 'Rooibos', caffeineLevel: 'None', waterTempC: 99, steepSeconds: 300, icedFriendly: true };
  }
  if (lower.includes('pu-erh') || lower.includes('puerh')) {
    return { category: 'Pu-erh', caffeineLevel: 'Moderate', waterTempC: 98, steepSeconds: 180, icedFriendly: false };
  }
  if (lower.includes('oolong') || lower.includes('tieguanyin') || lower.includes('da hong pao')) {
    return { category: 'Oolong', caffeineLevel: 'Moderate', waterTempC: 90, steepSeconds: 180, icedFriendly: true };
  }
  if (lower.includes('white') || lower.includes('silver needle') || lower.includes('peony')) {
    return { category: 'White', caffeineLevel: 'Light', waterTempC: 82, steepSeconds: 240, icedFriendly: true };
  }
  if (
    lower.includes('green') ||
    lower.includes('sencha') ||
    lower.includes('genmaicha') ||
    lower.includes('hojicha') ||
    lower.includes('jasmine') ||
    lower.includes('gyokuro') ||
    lower.includes('longjing')
  ) {
    return {
      category: 'Green',
      caffeineLevel: lower.includes('hojicha') ? 'Light' : 'Moderate',
      waterTempC: 80,
      steepSeconds: 150,
      icedFriendly: true,
    };
  }
  if (
    lower.includes('chamomile') ||
    lower.includes('mint') ||
    lower.includes('hibiscus') ||
    lower.includes('ginger') ||
    lower.includes('lavender') ||
    lower.includes('herbal') ||
    lower.includes('tisane') ||
    lower.includes('verbena') ||
    lower.includes('lemon')
  ) {
    return { category: 'Herbal', caffeineLevel: 'None', waterTempC: 96, steepSeconds: 300, icedFriendly: true };
  }

  return { category: 'Black', caffeineLevel: 'Full', waterTempC: 96, steepSeconds: 240, icedFriendly: true };
}

function resolveServingTemperature(req: RecommendRequest): ServingTemperature {
  if (req.tempPref === 'hot') return 'Hot';
  if (req.tempPref === 'iced') return 'Iced';
  const { temperatureC, season, timeOfDay } = req.context;
  if (temperatureC >= 24 && (season === 'summer' || season === 'spring') && timeOfDay !== 'late_night') {
    return 'Iced';
  }
  if (temperatureC >= 28) return 'Iced';
  return 'Hot';
}

function matchesCaffeinePref(level: CaffeineLevel, pref: RecommendRequest['caffeinePref']): boolean {
  switch (pref) {
    case 'herbal':
      return level === 'None';
    case 'light':
      return level === 'Light' || level === 'Moderate';
    case 'full':
      return level === 'Full';
    case 'auto':
      return true;
  }
}

function pickFromCatalog(req: RecommendRequest, servingTemperature: ServingTemperature): CatalogTea {
  const excluded = new Set(req.excludeTeas.map(normalize));
  const candidatesByCaffeine = CATALOG.filter((tea) =>
    matchesCaffeinePref(tea.caffeineLevel, req.caffeinePref),
  );
  const basePool = candidatesByCaffeine.length > 0 ? candidatesByCaffeine : CATALOG;
  const nonExcluded = basePool.filter((tea) => !excluded.has(normalize(tea.name)));
  const pool = nonExcluded.length > 0 ? nonExcluded : basePool;

  const isCoolWeather = req.context.temperatureC <= 12;
  const isLate = req.context.timeOfDay === 'evening' || req.context.timeOfDay === 'late_night';
  const isMorning = req.context.timeOfDay === 'morning';

  const scored = pool.map((tea) => {
    let score = 0;
    if (servingTemperature === 'Iced' && tea.defaultBrew.icedFriendly) score += 4;
    if (servingTemperature === 'Hot' && !tea.defaultBrew.icedFriendly) score += 2;
    if (req.caffeinePref === 'auto') {
      if (isLate && (tea.caffeineLevel === 'None' || tea.caffeineLevel === 'Light')) score += 4;
      if (isMorning && (tea.caffeineLevel === 'Full' || tea.caffeineLevel === 'Moderate')) score += 3;
      if (!isLate && !isMorning && (tea.caffeineLevel === 'Moderate' || tea.caffeineLevel === 'Light')) score += 2;
    }
    if (isCoolWeather && (tea.category === 'Chai' || tea.category === 'Black' || tea.category === 'Pu-erh' || tea.category === 'Rooibos')) {
      score += 2;
    }
    if (!isCoolWeather && servingTemperature === 'Iced' && (tea.category === 'Herbal' || tea.category === 'Green' || tea.category === 'White')) {
      score += 2;
    }
    if (req.context.season === 'autumn' && (tea.category === 'Chai' || tea.category === 'Oolong')) {
      score += 1;
    }
    if (req.context.season === 'spring' && (tea.category === 'Green' || tea.category === 'White')) {
      score += 1;
    }
    return { tea, score };
  });

  scored.sort((a, b) => b.score - a.score || a.tea.name.localeCompare(b.tea.name));
  // Deterministically rotate through top candidates based on excludeTeas length
  const topSlice = scored.slice(0, Math.min(6, scored.length));
  const picked = topSlice[req.excludeTeas.length % topSlice.length] ?? scored[0];
  return picked!.tea;
}

function buildServingPlan(
  category: TeaCategory,
  servingTemperature: ServingTemperature,
  waterTempC: number,
  steepSeconds: number,
): {
  servingMethod: string;
  prepSteps: string[];
  addIns: string[];
  pairings: string[];
  brewNote: string;
} {
  if (servingTemperature === 'Iced') {
    if (category === 'Matcha') {
      return {
        servingMethod: 'Chilled Whisked Oat Milk Latte',
        prepSteps: [
          'Sift 1 tsp matcha into a bowl and add a splash of warm water (not boiling).',
          'Whisk briskly until smooth and lightly frothy on top.',
          'Fill a tall glass with ice and chilled oat milk, then pour the matcha over.',
        ],
        addIns: ['Oat milk', 'Light maple drizzle', 'Pinch of vanilla'],
        pairings: ['Almond biscotti', 'Fresh berries', 'Lemon shortbread'],
        brewNote: 'Double-whisked smooth with no clumps before pouring over ice.',
      };
    }

    return {
      servingMethod: 'Flash-Iced over Citrus',
      prepSteps: [
        `Brew a double-strength concentrate at ${waterTempC}°C for ${Math.round(steepSeconds / 60)} min.`,
        'Fill a tall glass to the brim with fresh ice cubes and a twist of citrus.',
        'Pour the hot tea straight over the ice to lock in bright aromatics.',
        'Stir gently, taste, and add a whisper of honey if desired.',
      ],
      addIns: ['Lemon wheel', 'Fresh mint sprig', 'Raw honey'],
      pairings: ['Cucumber tea sandwich', 'Lemon madeleine', 'Fresh peach'],
      brewNote: 'Flash-icing keeps delicate floral notes crisp and prevents cloudiness.',
    };
  }

  if (category === 'Chai') {
    return {
      servingMethod: 'Spiced Stovetop Simmer',
      prepSteps: [
        'Combine half water and half milk in a small saucepan with the tea.',
        'Bring just to a gentle simmer — watch closely so it never boils over.',
        'Steep softly for about 5 minutes so the spices bloom into velvet.',
        'Strain into a warmed mug and finish with a warm pinch of cinnamon.',
      ],
      addIns: ['Oat or whole milk', 'Brown sugar', 'Fresh grated ginger'],
      pairings: ['Cardamom shortbread', 'Ginger snap cookie', 'Warm scone'],
      brewNote: 'A warm mug holds the spiced perfume right at the rim.',
    };
  }

  if (category === 'Matcha') {
    return {
      servingMethod: 'Frothy Whisked Bowl',
      prepSteps: [
        'Warm your bowl with a splash of hot water, then empty and pat dry.',
        `Sift 1 tsp matcha and pour in 60 ml of ${waterTempC}°C water.`,
        'Whisk in brisk zigzag motions for 20–30 seconds until a fine emerald crema forms.',
      ],
      addIns: ['Warm milk (optional)', 'Tiny touch of honey'],
      pairings: ['Butter shortbread', 'Dark chocolate square', 'Mochi'],
      brewNote: 'Never use boiling water on matcha — gentler heat brings out sweetness.',
    };
  }

  if (category === 'Black') {
    return {
      servingMethod: 'Cozy Parlor Steep & Cream',
      prepSteps: [
        'Rinse your favorite mug with hot water to keep every sip toasty.',
        `Steep the tea in ${waterTempC}°C water for ${Math.round(steepSeconds / 60)} min, covered.`,
        'Remove the leaves gently so the cup stays smooth and never turns bitter.',
        'Finish with a splash of warm milk or a twist of lemon to taste.',
      ],
      addIns: ['Warm oat milk', 'Raw honey', 'Vanilla drop'],
      pairings: ['Clotted cream scone', 'Cinnamon toast', 'Shortbread biscuit'],
      brewNote: 'Steeping covered preserves every bright top note in the cup.',
    };
  }

  return {
    servingMethod: 'Classic Hot Cozy Mug',
    prepSteps: [
      'Pre-warm your favorite teacup with a quick swirl of hot water.',
      `Steep gently at ${waterTempC}°C for ${steepSeconds >= 90 ? `${Math.round(steepSeconds / 60)} min` : `${steepSeconds} sec`}.`,
      'Strain cleanly and pause a moment to breathe in the rising steam.',
    ],
    addIns: ['Wildflower honey', 'Lemon peel', 'Fresh ginger slice'],
    pairings: ['Buttery shortbread', 'Sliced pear', 'Oatmeal cookie'],
    brewNote: 'Take the first sip plain so you catch every delicate note.',
  };
}

/**
 * Deterministic, schema-validated recommendation used when Groq is unavailable,
 * returns malformed JSON, or violates shelf-mode constraints.
 */
export function buildFallbackRecommendation(req: RecommendRequest): TeaRecommendation {
  const servingTemperature = resolveServingTemperature(req);
  const excluded = new Set(req.excludeTeas.map(normalize));

  let teaName: string;
  let category: TeaCategory;
  let caffeineLevel: CaffeineLevel;
  let waterTempC: number;
  let steepSeconds: number;

  if (req.mode === 'shelf' && req.shelf.length > 0) {
    const nonExcluded = req.shelf.filter((item) => !excluded.has(normalize(item)));
    const pool = nonExcluded.length > 0 ? nonExcluded : req.shelf;
    // Prefer shelf teas matching caffeine preference when metadata is recognizable
    const prefMatches = pool.filter((item) =>
      matchesCaffeinePref(inferMetadataFromName(item).caffeineLevel, req.caffeinePref),
    );
    const finalPool = prefMatches.length > 0 ? prefMatches : pool;
    teaName = finalPool[0]!;
    const meta = inferMetadataFromName(teaName);
    category = meta.category;
    caffeineLevel = meta.caffeineLevel;
    waterTempC = meta.waterTempC;
    steepSeconds = meta.steepSeconds;
  } else {
    const picked = pickFromCatalog(req, servingTemperature);
    teaName = picked.name;
    category = picked.category;
    caffeineLevel = picked.caffeineLevel;
    waterTempC = picked.defaultBrew.waterTempC;
    steepSeconds = picked.defaultBrew.steepSeconds;
  }

  const plan = buildServingPlan(category, servingTemperature, waterTempC, steepSeconds);
  const seasonLabel = formatSeason(req.context.season);
  const todLabel = formatTimeOfDay(req.context.timeOfDay);
  const tempDisplay = `${Math.round(req.context.temperatureC)}°C`;
  const weatherPhrase = req.context.weatherDescription.toLowerCase();

  const tempMood =
    servingTemperature === 'Iced'
      ? `a crisp, refreshing ${plan.servingMethod.toLowerCase()} keeps things bright`
      : `a comforting ${plan.servingMethod.toLowerCase()} feels wonderfully cozy`;

  const whyItFits = `On this ${seasonLabel.toLowerCase()} ${todLabel} with ${weatherPhrase} skies and ${tempDisplay} outside, ${teaName} hits the exact right note — ${tempMood} without straying from your preferences.`;

  return TeaRecommendationSchema.parse({
    teaName,
    category,
    caffeineLevel,
    servingMethod: plan.servingMethod,
    servingTemperature,
    whyItFits,
    prepSteps: plan.prepSteps,
    addIns: plan.addIns,
    pairings: plan.pairings,
    waterTempC,
    waterTempF: cToF(waterTempC),
    steepSeconds,
    brewNote: plan.brewNote,
  });
}

function stripJsonFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fencedMatch ? fencedMatch[1]!.trim() : trimmed;
}

/**
 * Strictly parses and validates raw LLM text against TeaRecommendationSchema.
 * In `shelf` mode, also verifies the returned tea matches one of the user's shelf entries.
 * Returns a deterministic typed fallback on any error or mismatch.
 */
export function parseLlmRecommendation(
  rawText: string,
  req: RecommendRequest,
): { recommendation: TeaRecommendation; fallbackUsed: boolean } {
  try {
    const cleaned = stripJsonFences(rawText);
    const parsedJson: unknown = JSON.parse(cleaned);
    const validated = TeaRecommendationSchema.safeParse(parsedJson);

    if (!validated.success) {
      return {
        recommendation: buildFallbackRecommendation(req),
        fallbackUsed: true,
      };
    }

    const rec = validated.data;

    if (req.mode === 'shelf') {
      const shelfMap = new Map(req.shelf.map((name) => [normalize(name), name]));
      const canonical = shelfMap.get(normalize(rec.teaName));
      if (!canonical) {
        return {
          recommendation: buildFallbackRecommendation(req),
          fallbackUsed: true,
        };
      }
      return {
        recommendation: { ...rec, teaName: canonical },
        fallbackUsed: false,
      };
    }

    return {
      recommendation: rec,
      fallbackUsed: false,
    };
  } catch {
    return {
      recommendation: buildFallbackRecommendation(req),
      fallbackUsed: true,
    };
  }
}
