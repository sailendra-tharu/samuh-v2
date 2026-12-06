# Hamro Samuh

Hamro Samuh is a React and TypeScript community financial management application.

## Development

```bash
pnpm install
pnpm dev
```

## Production build

```bash
pnpm build
pnpm preview
```

## Quality checks

```bash
pnpm lint
pnpm build
```

## Environment

Create a `.env.local` file when a backend API is available:

```bash
VITE_API_BASE_URL=https://api.example.com
```

The API client is available at `src/lib/api-client.ts`. Authentication currently uses session storage for UI prototyping and must be replaced by secure server-issued authentication before production use.

## Structure

- `src/routes` - application route configuration
- `src/config` - route constants
- `src/layouts` - shared application layouts
- `src/pages` - route-level pages
- `src/components/ui` - reusable UI primitives
- `src/lib` - shared utilities, authentication, and API client
