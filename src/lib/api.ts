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

const REQUEST_TIMEOUT_MS = 25_000;

export async function requestRecommendation(
  payload: RecommendRequest,
): Promise<RecommendApiResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch('/api/recommend', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('The request took too long. Please try again.', 408);
    }
    throw new ApiError(
      "Couldn't reach the server. Check your connection and try again.",
      0,
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    let message = "Couldn't get a recommendation right now. Please try again.";
    try {
      const errorBody = (await response.json()) as { error?: string };
      if (errorBody?.error && typeof errorBody.error === 'string') {
        message = errorBody.error;
      }
    } catch {
      // Keep default message
    }
    throw new ApiError(message, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Received an unexpected response. Please try again.', 502);
  }

  const parsed = RecommendApiResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError(
      'Received an unexpected response. Please try again.',
      502,
    );
  }

  return parsed.data;
}
