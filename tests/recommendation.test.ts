import { describe, expect, it } from 'vitest';
import { buildUserPrompt, SYSTEM_PROMPT } from '../src/shared/prompt.ts';
import {
  buildFallbackRecommendation,
  parseLlmRecommendation,
} from '../src/shared/recommendation.ts';
import {
  type RecommendRequest,
  TeaRecommendationSchema,
} from '../src/shared/schemas.ts';

const exploreRequest: RecommendRequest = {
  mode: 'explore',
  tempPref: 'hot',
  caffeinePref: 'herbal',
  context: {
    season: 'winter',
    timeOfDay: 'evening',
    temperatureC: -5,
    weatherDescription: 'Snow flurries',
    locationName: 'Ottawa, ON',
  },
  shelf: [],
  excludeTeas: [],
};

const validLlmOutput = {
  teaName: 'Roman Chamomile',
  category: 'Herbal',
  caffeineLevel: 'None',
  servingMethod: 'Honey-Vanilla Bedtime Mug',
  servingTemperature: 'Hot',
  whyItFits:
    'On a crisp winter evening with snow flurries at -5°C, a warm chamomile mug wraps you in gentle apple-blossom comfort.',
  prepSteps: [
    'Warm your favorite teacup with a quick splash of hot water.',
    'Steep chamomile blossoms at 96°C for 5 minutes, covered.',
    'Strain and stir in raw honey with a drop of vanilla.',
  ],
  addIns: ['Raw honey', 'Drop of vanilla'],
  pairings: ['Butter shortbread', 'Sliced pear'],
  waterTempC: 96,
  waterTempF: 205,
  steepSeconds: 300,
  brewNote: 'Covering the mug locks in the soothing floral aroma.',
};

describe('parseLlmRecommendation & fallback logic', () => {
  it('parses valid JSON responses without triggering fallback', () => {
    const result = parseLlmRecommendation(
      JSON.stringify(validLlmOutput),
      exploreRequest,
    );
    expect(result.fallbackUsed).toBe(false);
    expect(result.recommendation.teaName).toBe('Roman Chamomile');
    expect(result.recommendation.waterTempC).toBe(96);
  });

  it('strips optional markdown json code fences before parsing', () => {
    const fenced = '```json\n' + JSON.stringify(validLlmOutput) + '\n```';
    const result = parseLlmRecommendation(fenced, exploreRequest);
    expect(result.fallbackUsed).toBe(false);
    expect(result.recommendation.teaName).toBe('Roman Chamomile');
  });

  it('falls back cleanly when LLM returns malformed JSON', () => {
    const result = parseLlmRecommendation('{ not valid json !!!', exploreRequest);
    expect(result.fallbackUsed).toBe(true);
    expect(TeaRecommendationSchema.safeParse(result.recommendation).success).toBe(
      true,
    );
  });

  it('falls back cleanly when required fields are missing or have bad types', () => {
    const badOutput = {
      ...validLlmOutput,
      category: 'SodaPop',
      waterTempC: 999,
      prepSteps: ['Only one step'],
    };
    const result = parseLlmRecommendation(
      JSON.stringify(badOutput),
      exploreRequest,
    );
    expect(result.fallbackUsed).toBe(true);
    expect(TeaRecommendationSchema.safeParse(result.recommendation).success).toBe(
      true,
    );
  });

  it('falls back to a real shelf tea if LLM hallucinates an off-shelf tea in shelf mode', () => {
    const shelfRequest: RecommendRequest = {
      ...exploreRequest,
      mode: 'shelf',
      shelf: ['Hojicha', 'Lemon Ginger'],
    };
    const hallucinated = {
      ...validLlmOutput,
      teaName: 'Imaginary Dragon Blend',
    };
    const result = parseLlmRecommendation(
      JSON.stringify(hallucinated),
      shelfRequest,
    );
    expect(result.fallbackUsed).toBe(true);
    expect(['Hojicha', 'Lemon Ginger']).toContain(result.recommendation.teaName);
  });

  it('respects canonical shelf casing when LLM matches case-insensitively', () => {
    const shelfRequest: RecommendRequest = {
      ...exploreRequest,
      mode: 'shelf',
      shelf: ['Roman Chamomile', 'Genmaicha'],
    };
    const lowerOutput = { ...validLlmOutput, teaName: 'roman chamomile' };
    const result = parseLlmRecommendation(
      JSON.stringify(lowerOutput),
      shelfRequest,
    );
    expect(result.fallbackUsed).toBe(false);
    expect(result.recommendation.teaName).toBe('Roman Chamomile');
  });

  it('fallback avoids excluded teas when alternatives exist', () => {
    const first = buildFallbackRecommendation(exploreRequest);
    const second = buildFallbackRecommendation({
      ...exploreRequest,
      excludeTeas: [first.teaName],
    });
    expect(second.teaName).not.toBe(first.teaName);
    expect(second.whyItFits.toLowerCase()).toContain('winter');
    expect(second.whyItFits.toLowerCase()).toContain('evening');
  });
});

describe('prompt-injection isolation', () => {
  it('keeps SYSTEM_PROMPT static and instructs XML delimiter safety', () => {
    expect(SYSTEM_PROMPT).toContain('<user_shelf_json>');
    expect(SYSTEM_PROMPT).toContain('untrusted data');
    expect(SYSTEM_PROMPT).not.toContain('Ottawa');
    expect(SYSTEM_PROMPT).not.toContain('My Secret Blend');
  });

  it('wraps user-controlled shelf, exclusions, and context inside XML tags', () => {
    const req: RecommendRequest = {
      mode: 'shelf',
      tempPref: 'hot',
      caffeinePref: 'auto',
      context: {
        season: 'spring',
        timeOfDay: 'morning',
        temperatureC: 14,
        weatherDescription: 'Clear skies',
        locationName: 'Victoria, BC',
      },
      shelf: ['Jasmine Pearls', 'My Secret Blend'],
      excludeTeas: ['Earl Grey'],
    };

    const userPrompt = buildUserPrompt(req);
    expect(userPrompt).toContain('<weather_context_json>');
    expect(userPrompt).toContain('</weather_context_json>');
    expect(userPrompt).toContain('<preferences_json>');
    expect(userPrompt).toContain('<user_shelf_json>');
    expect(userPrompt).toContain('My Secret Blend');
    expect(userPrompt).toContain('</user_shelf_json>');
    expect(userPrompt).toContain('<excluded_teas_json>');
    expect(userPrompt).toContain('Earl Grey');
    expect(userPrompt).toContain('</excluded_teas_json>');
  });
});
