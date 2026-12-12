# DocQuery

<div align="center">

**A workspace-based document question-answering platform with grounded answers and sentence-level citations.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-087ea4?logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-336791?logo=postgresql)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)

[Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Project Structure](#project-structure) · [Documentation](#documentation)

</div>

## Overview

DocQuery turns PDFs, DOCX files, and text documents into searchable knowledge bases. Users create workspaces, upload documents, and ask questions in conversations. Answers are generated only from retrieved document context and include citations that trace claims back to the source.

## Features

- **Grounded answers** with chunk, document, page, and sentence citations
- **Multi-document workspaces** with document-level search and chat
- **Document processing pipeline** with PDF, DOCX, and TXT parsing
- **Vector search** backed by PostgreSQL and pgvector
- **Multiple AI providers** for embeddings and answer generation
- **Workspace permissions** with `OWNER`, `EDITOR`, and `VIEWER` roles
- **Authentication** through credentials, Google, and GitHub
- **Email verification** and password reset workflows
- **Device identification** with HMAC-hashed FingerprintJS identifiers
- **Document controls** including pinning, deleting, and recently viewed history
- **Analytics and audit logs** for workspace activity
- **Supabase Storage** for uploads, with local file storage fallback

## How It Works

```text
Upload
  ↓
Parse PDF / DOCX / TXT
  ↓
Chunk text and preserve page + character boundaries
  ↓
Generate embeddings
  ↓
Store document chunks in PostgreSQL / pgvector
  ↓
Embed the question and retrieve the most relevant chunks
  ↓
Generate a grounded answer with citations
```

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript 5 |
| Database | PostgreSQL with pgvector |
| ORM | Prisma 7 |
| Authentication | Auth.js / NextAuth.js |
| File storage | Supabase Storage or local filesystem |
| Embeddings | Gemini, Voyage, or OpenAI |
| Answer generation | Gemini or OpenAI |
| Testing | Vitest |
| Package management | npm |

## Architecture

DocQuery uses server-side API routes and a workspace-scoped retrieval pipeline:

1. A verified user uploads a document to a workspace.
2. The server extracts text and splits it into overlapping chunks.
3. Each chunk is embedded and stored with page and character boundaries.
4. Questions are embedded and matched against document chunks in the same workspace.
5. The language model receives only the retrieved context and returns a citation-aware answer.
6. Citations are mapped back to source documents and sentence positions.

See [docs/architecture.md](docs/architecture.md) for the detailed system design.

## Project Structure

```text
DocQuery/
├── docs/
│   └── architecture.md          # System design and RAG architecture
├── prisma/
│   ├── migrations/              # Database migrations
│   └── schema.prisma            # Data model and pgvector configuration
├── src/
│   ├── app/
│   │   ├── (auth)/              # Login, signup, verification, password reset
│   │   ├── (marketing)/         # Public marketing and documentation pages
│   │   ├── api/                 # REST API route handlers
│   │   ├── app/                 # Authenticated application entry points
│   │   └── workspace/[id]/      # Workspace and settings pages
│   ├── components/
│   │   ├── chat/                # Chat, input, message, and citation components
│   │   ├── marketing/           # Marketing UI components
│   │   ├── ui/                  # Shared design-system components
│   │   └── workspace/           # Workspace, document, and analytics views
│   ├── lib/
│   │   ├── rag/                 # Parsing, chunking, and embedding utilities
│   │   ├── auth.ts              # Authentication configuration
│   │   ├── db.ts                # Prisma database client
│   │   ├── rbac.ts              # Role and workspace access checks
│   │   └── storage.ts           # Supabase and local storage adapters
│   ├── server/
│   │   ├── actions/             # Server actions
│   │   └── rag.ts               # Document processing and query pipeline
│   ├── generated/prisma/        # Generated Prisma client
│   └── types/                   # Shared application types
├── tests/
│   └── unit/                    # Vitest unit tests
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL 16 or newer with the `pgvector` extension
- A Gemini, Voyage, or OpenAI API key
- Optional: Supabase project for production file storage

### 1. Clone the repository

```bash
git clone https://github.com/ANI214/DocQuery.git
cd DocQuery
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/docquery"
AUTH_SECRET="replace-with-a-long-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Choose Gemini, Voyage, or OpenAI for embeddings.
GEMINI_API_KEY=""
VOYAGE_API_KEY=""
OPENAI_API_KEY=""

# Optional OAuth providers
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""

# Optional Supabase Storage
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY=""
SUPABASE_STORAGE_BUCKET="documents"

# Optional email provider
RESEND_API_KEY=""
EMAIL_FROM="DocQuery <noreply@example.com>"
```

Generate an authentication secret:

```bash
openssl rand -base64 32
```

### 3. Initialize the database

Make sure PostgreSQL is running and that the database exists, then apply the schema:

```bash
npx prisma db push
# or
npm run db:migrate
```

### 4. Configure Supabase Storage

For cloud storage, create a public bucket named `documents` or set `SUPABASE_STORAGE_BUCKET` to another bucket name.

The bucket accepts:

- PDF: `application/pdf`
- DOCX: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- TXT: `text/plain`
- Maximum file size: 50 MB

If Supabase credentials are not configured, DocQuery stores files under `./uploads`.

### 5. Start the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | Session and signing secret |
| `NEXT_PUBLIC_APP_URL` | Yes | Public application URL |
| `GEMINI_API_KEY` | One provider required | Gemini chat and embeddings |
| `VOYAGE_API_KEY` | One provider required | Voyage embeddings |
| `OPENAI_API_KEY` | One provider required | OpenAI chat and embeddings |
| `GEMINI_CHAT_MODEL` | No | Gemini chat model override |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | No | Google OAuth credentials |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | No | GitHub OAuth credentials |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project base URL |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Supabase server-side service role key |
| `SUPABASE_STORAGE_BUCKET` | No | Storage bucket name, default: `documents` |
| `RESEND_API_KEY` | No | Resend API key for verification emails |
| `EMAIL_FROM` | No | Sender used for verification emails |

> Configure at least one embedding provider. The provider priority is Gemini, then Voyage, then OpenAI.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Generate Prisma and create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler |
| `npm run test` | Run the Vitest test suite |
| `npm run db:push` | Synchronize the Prisma schema with PostgreSQL |
| `npm run db:migrate` | Create and apply a Prisma migration |

## Testing

Run the complete test suite:

```bash
npm run test
```

Run static validation:

```bash
npm run lint
npm run typecheck
```

## API Overview

| Endpoint | Purpose |
| --- | --- |
| `/api/workspaces` | List and create workspaces |
| `/api/workspaces/[id]` | Read, update, or delete a workspace |
| `/api/workspaces/[id]/documents` | Upload and list documents |
| `/api/workspaces/[id]/conversations` | Create and list conversations |
| `/api/conversations/[id]/messages` | Ask questions and retrieve answers |
| `/api/documents/[id]/content` | Retrieve document content |
| `/api/documents/[id]/pin` | Pin or unpin a document |
| `/api/audit-log` | Read workspace audit activity |

## Security

- Workspace access is checked server-side for every protected operation
- Document writes require an `EDITOR` role or higher
- Verification is required for protected account actions
- Supabase service credentials are used only on the server
- Visitor fingerprints are HMAC-hashed before storage
- API endpoints include request validation and rate limiting
- Authenticated application routes are marked `noindex, nofollow`

## Roadmap

- [ ] Workspace invitations and member management UI
- [ ] Cross-document comparison queries
- [ ] OCR fallback for scanned PDFs
- [ ] Highlight-based document questions
- [ ] Shared read-only workspace links
- [ ] Expanded export and analytics options

## Documentation

- [System architecture](docs/architecture.md)
- [Getting started page](src/app/(marketing)/docs/getting-started/page.tsx)
- [FAQ](src/app/(marketing)/docs/faq/page.tsx)

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run lint, typecheck, and tests
5. Open a pull request

## License

This project is licensed under the [MIT License](LICENSE).
