 <div align="center">

# NEWSORA

### Independent Journalism. Clear Perspective.

**A modern bilingual news publishing platform built for Bangla and English readers.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

[**🌐 Visit Live Website**](https://newsora-one.vercel.app/bn)

[Live Website](https://newsora-one.vercel.app/bn) · [Features](#features) · [Technology](#technology-stack) · [Installation](#getting-started) · [Security](#security)

</div>

---

## Overview

**Newsora** is a modern bilingual editorial news publishing platform designed to deliver a premium reading experience and an efficient newsroom management workflow.

Built with Next.js and MongoDB, Newsora combines a public-facing news portal with a powerful administrative CMS. It supports Bangla and English publishing, editorial review, scheduled publishing, media management, revision history, and content analytics.

## Features

### Public News Platform
- Bilingual Bangla and English experience.
- Modern editorial homepage.
- Responsive navigation and mobile layouts.
- Dedicated article reading experience.
- Category-based news browsing.
- Search functionality.
- Author profiles and author archives.
- Related articles and social sharing.
- SEO metadata, canonical URLs and structured data.
- Dynamic sitemap.
- Breaking news strip.

### Editorial CMS
- Secure administrator authentication.
- Role-based access control.
- News creation and editing.
- Editorial review and approval workflow.
- Scheduled publishing and rescheduling.
- Rich-text editor powered by TipTap.
- Cloudinary media library.
- Category management.
- Author management.
- User management.
- Admin profile and settings.
- Editorial calendar.
- Article revision history and restoration.
- Editorial analytics dashboard.

### Security & Performance
- Secure session management.
- Password hashing.
- Role-based authorization.
- Zod request validation.
- Rate limiting.
- Request-origin protection.
- Editorial HTML sanitization.
- Security headers.
- Server-side database access.
- Environment configuration validation.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16.5.3 | Application framework |
| React 19.3.1 | UI library |
| TypeScript | Type-safe development |
| Tailwind CSS 4.3.3 | Styling |
| MongoDB Atlas | Database |
| Mongoose | ODM |
| TipTap | Rich-text editor |
| Cloudinary | Media storage |
| Zod | Validation |
| Vitest | Automated testing |
| Vercel | Deployment platform |

## Application Routes

### Public Website

| Route | Description |
|---|---|
| `/bn` | Bangla homepage |
| `/en` | English homepage |
| `/[locale]/news/[slug]` | Article details |
| `/[locale]/category/[slug]` | Category archive |
| `/[locale]/search` | Search |
| `/[locale]/author/[slug]` | Author archive |

### Admin Dashboard

| Route | Description |
|---|---|
| `/admin` | Dashboard |
| `/admin/news` | News management |
| `/admin/news/create` | Create article |
| `/admin/review` | Editorial review |
| `/admin/media` | Media library |
| `/admin/categories` | Categories |
| `/admin/authors` | Authors |
| `/admin/users` | User management |
| `/admin/profile` | Admin profile |
| `/admin/settings` | Settings |
| `/admin/analytics` | Editorial analytics |
| `/admin/calendar` | Editorial calendar |

Access to administrative features depends on the user's assigned role and permissions.

## Getting Started

### Requirements

- Node.js compatible with the project dependencies.
- npm.
- MongoDB connection.
- Cloudinary account for media functionality.

### 1. Clone Repository

```bash
git clone https://github.com/mehedi-web-dev/newsora.git
cd newsora
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create your local environment file:

```bash
cp .env.example .env.local
```

On Windows:

```bat
copy .env.example .env.local
```

Configure the required environment variables using `.env.example` and `DEPLOYMENT.md` as references.

**Never commit real credentials or secret values.**

### 4. Validate Environment

```bash
npm run env:check
```

### 5. Create Super Admin

```bash
npm run admin:create
```

Follow the interactive prompts to provision the initial administrator securely.

### 6. Start Development Server

```bash
npm run dev
```

Open:

- Bangla: `http://localhost:3000/bn`
- English: `http://localhost:3000/en`
- Admin: `http://localhost:3000/admin/login`

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated tests |
| `npm run env:check` | Validate environment |
| `npm run admin:create` | Create initial Super Admin |
| `npm run seed` | Seed development data |

Only run seed operations against a database intended for development or testing.

## Editorial Workflow

Newsora supports a structured editorial publishing workflow:

```text
DRAFT
  |
  v
PENDING REVIEW
  |
  +------ REJECTED
  |
  v
APPROVED
  |
  +------ PUBLISH
  |
  +------ SCHEDULED
              |
              v
          PUBLISHED
```

Editorial permissions and existing publishing services control these transitions.

## Project Structure

```text
newsora/
├── public/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   ├── admin/
│   │   └── api/
│   ├── components/
│   └── lib/
├── .env.example
├── AGENTS.md
├── DEPLOYMENT.md
└── README.md
```

The project uses Next.js Route Handlers for backend API functionality.

## Development Roadmap

| Phase | Feature | Status |
|---|---|---|
| 01 | Foundation & Editorial Design | Completed |
| 02 | Homepage Enhancement | Completed |
| 03 | Article Reading Experience | Completed |
| 04 | Database, API & Authentication | Completed |
| 05 | Admin CMS | Completed |
| 06 | Production Integration Foundations | Completed |
| 07 | Live Database Integration | Completed |
| 08 | Local Completion & QA | Completed |
| 09 | Final Polish & Readiness | Completed |
| 10 | Browser Regression | Completed |
| 11 | Deployment Preparation | Completed |
| 12A | Article Revision History | Completed |
| 12B | Editorial Analytics | Completed |
| 12C | Editorial Calendar | Completed |
| 12D | Dark Mode | Planned |
| 12E | PWA Support | Planned |
| 12F | Live News Updates | Planned |

### Latest Reported Verification — Phase 12C

- Automated tests: **58/58 passed**
- ESLint: **Passed**
- Production build: **Passed**
- Local API verification: **Passed**
- Latest reported commit: `f53d47b`
- Git push: Successful to `origin/main`

These results reflect the reported Phase 12C completion and should be rechecked against the current repository state.

## Security

Security is a core consideration throughout Newsora's development.

- Never commit `.env` or `.env.local`.
- Never expose database credentials, API keys or session secrets.
- Keep private configuration in secured environment variables.
- Use separate credentials and databases for development, preview and production.
- Confirm the target database before running data-changing scripts.
- Preserve authentication and role-based authorization.
- Maintain validation, sanitization and rate-limiting protections.
- Rotate any credential accidentally exposed.

Before pushing changes, inspect:

```bash
git status
git diff --cached
```

If a secret is accidentally committed, revoke or rotate it immediately. Removing it in a later commit does not eliminate the exposure.

## Deployment

Production deployment is separate from development work.

Before deploying:

1. Review `DEPLOYMENT.md`.
2. Run `npm run env:check`.
3. Verify the Vercel project and deployment target.
4. Confirm Preview and Production database isolation.
5. Review scheduled-job compatibility with the Vercel plan.
6. Run tests, lint and production build.
7. Obtain explicit authorization before Production deployment, DNS changes or production database modifications.

## Git Workflow

Before implementation:

```bash
git status
git branch --show-current
git log -1 --oneline
```

After implementation and successful verification:

```bash
git add <relevant-files>
git commit -m "feat: describe the change"
git push origin main
```

Never force-push, rewrite shared history or commit secrets.

## Documentation

- `AGENTS.md` — project development instructions.
- `DEPLOYMENT.md` — environment and deployment guidance.

## License

No license has currently been specified. All rights remain with their respective rights holders unless a license is added to the repository.

---

<div align="center">

### NEWSORA

**Thoughtful Journalism. Better Informed Communities.**

[🌐 Explore Newsora](https://newsora-one.vercel.app/bn)

</div>
