import {
  type RecommendApiResponse,
  RecommendApiResponseSchema,
  type RecommendRequest,
} from '../shared/schemas.ts';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function requestRecommendation(
  payload: RecommendRequest,
): Promise<RecommendApiResponse> {
  const response = await fetch('/api/recommend', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'The kettle wandered off for a moment. Please try again.';
    try {
      const errorBody = (await response.json()) as { error?: string };
      if (errorBody?.error && typeof errorBody.error === 'string') {
        message = errorBody.error;
      }
    } catch {
      // Keep default friendly message
    }
    throw new ApiError(message, response.status);
  }

  const data: unknown = await response.json();
  const parsed = RecommendApiResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError(
      'Received an unexpected recipe format from the parlor. Please try again.',
      502,
    );
  }

  return parsed.data;
}
