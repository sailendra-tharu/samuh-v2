## Prerequisites

- Node.js (compatible with the project's Vite version)
- pnpm

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd samuh-v2
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root if required.

```env
VITE_API_URL=http://localhost:5173
```

Replace the example with the actual environment variables used by the application.

### 4. Start the development server

```bash
pnpm dev
```

## Available Scripts

| Command        | Description                         |
| -------------- | ----------------------------------- |
| `pnpm dev`     | Start development server            |
| `pnpm build`   | Type-check and build for production |
| `pnpm lint`    | Run ESLint                          |
| `pnpm preview` | Preview production build            |

## Production Build

Build the application:

```bash
pnpm build
```

Preview the production build:

```bash
pnpm preview
```

## Code Quality

Run ESLint:

```bash
pnpm lint
```

Resolve lint errors before submitting changes.

## Package Management

This project uses **pnpm** as its package manager.

- Use `pnpm install` to install dependencies.
- Use `pnpm add <package>` to add dependencies.
- Use `pnpm add -D <package>` to add development dependencies.
- Use `pnpm remove <package>` to remove dependencies.

Commit `pnpm-lock.yaml` to keep dependency installations consistent.
