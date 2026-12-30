import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function localApiPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }

  return {
    name: 'tea-teller-local-api',
    configureServer(server) {
      server.middlewares.use(
        '/api/recommend',
        async (req: IncomingMessage, res: ServerResponse) => {
          try {
            let body: unknown;
            if (req.method === 'POST') {
              try {
                body = await readJsonBody(req);
              } catch {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    error: 'Request body must be valid JSON.',
                  }),
                );
                return;
              }
            }

            const handlerModule = (await server.ssrLoadModule(
              '/src/server/handler.ts',
            )) as {
              handleRecommendRequest: (input: {
                method: string;
                headers: Record<string, string | string[] | undefined>;
                body: unknown;
              }) => Promise<{
                status: number;
                headers: Record<string, string>;
                body: unknown;
              }>;
            };

            const result = await handlerModule.handleRecommendRequest({
              method: req.method ?? 'GET',
              headers: req.headers,
              body,
            });

            res.statusCode = result.status;
            for (const [headerName, headerValue] of Object.entries(
              result.headers,
            )) {
              res.setHeader(headerName, headerValue);
            }
            res.end(JSON.stringify(result.body));
          } catch (error) {
            console.error('[local-api] /api/recommend failed:', error);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: 'The tea parlor hit an unexpected snag. Please try again.',
              }),
            );
          }
        },
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiPlugin(mode)],
}));
