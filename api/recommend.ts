import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleRecommendRequest } from '../src/server/handler.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: 'Request body must be valid JSON.' });
      return;
    }
  }

  try {
    const result = await handleRecommendRequest({
      method: req.method ?? 'GET',
      headers: req.headers,
      body,
    });

    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[api/recommend] Unexpected error:', error);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res
      .status(500)
      .json({ error: 'Something went wrong on the server. Please try again.' });
  }
}
