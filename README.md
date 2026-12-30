# The Tea Teller

A mobile-first web app that recommends the right tea and serving method based on your live weather, season, time of day, and preferences—built for my girlfriend.

**Live:** [the-tea-teller.vercel.app](https://the-tea-teller.vercel.app)

## About

Yes, this is built on the same architecture and stack as my fragrance recommender, [Sillage](https://github.com/jakub-malhotra/sillage-site). It reuses the core weather + LLM recommendation flow (with incoming/outgoing Zod validation, prompt-injection delimiters, Upstash Redis rate limiting, and Vitest + GitHub Actions CI) and adapts the UI for mobile with a local tea shelf, catalog search, and a built-in steep timer.

## Stack

- **Frontend:** React, TypeScript, Vite, TanStack Query, Tailwind CSS
- **Backend:** Vercel Serverless (`/api/recommend`), Groq (`openai/gpt-oss-120b`), Open-Meteo, Upstash Redis

## Run Locally

```bash
npm install
cp .env.example .env.local # add GROQ_API_KEY (Upstash vars optional locally)
npm run dev
```
