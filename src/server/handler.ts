import {
  buildFallbackRecommendation,
  parseLlmRecommendation,
} from '../shared/recommendation.js';
import { RecommendRequestSchema } from '../shared/schemas.js';
import { fetchGroqRecommendation } from './groq.js';
import { checkRecommendRateLimit } from './ratelimit.js';

export interface HandlerInput {
  method: string;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
}

export interface HandlerOutput {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export async function handleRecommendRequest(
  input: HandlerInput,
): Promise<HandlerOutput> {
  if (input.method !== 'POST') {
    return {
      status: 405,
      headers: { ...JSON_HEADERS, Allow: 'POST' },
      body: { error: 'Method not allowed. Please send a POST request.' },
    };
  }

  let rateLimitResult: { allowed: boolean; retryAfterSeconds?: number };
  try {
    rateLimitResult = await checkRecommendRateLimit(input.headers);
  } catch (err) {
    console.warn('[ratelimit] Redis check failed, failing open:', err);
    rateLimitResult = { allowed: true };
  }

  if (!rateLimitResult.allowed) {
    const retryAfter = String(rateLimitResult.retryAfterSeconds ?? 3600);
    return {
      status: 429,
      headers: { ...JSON_HEADERS, 'Retry-After': retryAfter },
      body: {
        error:
          "The kettle needs a breather! You've poured 10 recommendations this hour — sip slowly and try again soon.",
      },
    };
  }

  const parsed = RecommendRequestSchema.safeParse(input.body);
  if (!parsed.success) {
    return {
      status: 400,
      headers: JSON_HEADERS,
      body: {
        error: 'Invalid recommendation request.',
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    };
  }

  try {
    const rawLlmText = await fetchGroqRecommendation(parsed.data);
    const result = parseLlmRecommendation(rawLlmText, parsed.data);
    return {
      status: 200,
      headers: JSON_HEADERS,
      body: result,
    };
  } catch (error) {
    console.warn(
      '[recommend] Falling back to parlor house pick:',
      error instanceof Error ? error.message : 'Unknown error',
    );
    return {
      status: 200,
      headers: JSON_HEADERS,
      body: {
        recommendation: buildFallbackRecommendation(parsed.data),
        fallbackUsed: true,
      },
    };
  }
}
