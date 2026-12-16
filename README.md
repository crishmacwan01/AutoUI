<div align="center">

# ⚡ VOID.CORE · AutoUI

### Next-Gen AI-Driven UI Component Studio & Autonomous GitHub PR Agent

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![LangChain](https://img.shields.io/badge/LangChain-Groq-4F46E5?style=for-the-badge)](https://js.langchain.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

Generate, live-edit, preview, and **autonomously ship** dark-mode glassmorphic React components directly to any GitHub repository via Pull Requests.

</div>

---

## ✨ What is AutoUI?

**AutoUI (`VOID.CORE`)** is an AI-powered frontend engineering workspace built with **Next.js 16 (App Router)**, **LangChain + Groq**, **Monaco Editor**, **`react-live`**, and **Octokit**.

Instead of copy-pasting generic snippets from chat windows, AutoUI gives you an end-to-end loop:

1. **Describe a UI component** (or ask to modify an existing one) in natural language.
2. **Watch it render live** in a sandboxed `react-live` preview alongside a full **Monaco TypeScript/React Web IDE**.
3. **Save it to your local registry** or trigger **Void.Agent** to inspect a target GitHub repository, match its stack & conventions, and open a **Pull Request** automatically.

---

## 🚀 Key Features

### 1. 🧠 Neural Hub (`/dashboard`)
- Interactive component gallery backed by a local RAG-ready component store (`src/data/components/*.json`) and workspace TSX registry (`src/components/ui/`).
- Instant live previews via `DynamicPreview` (`react-live` with Lucide, React Icons, and Framer Motion pre-wired into scope).
- Split-screen **Code & Live Preview** inspector (`ComponentTabs`) with Prism syntax highlighting (`vscDarkPlus`), one-click copy, and direct **Deploy with Git Agent** handoff.

### 2. 🎨 AI Component Playground (`PlaygroundModal`)
- Conversational UI generation and iterative edits powered by **Groq (`ChatGroq`)** via `/api/agent/generate`.
- Token-efficient local RAG context (`getComponentRAGContext` in `src/lib/ragStore.ts`) injects design system tokens and a relevant reference component into prompts.
- Built-in **Monaco Editor** (`WebIDE`) for live code tweaking with instant hot-preview updates.
- Flexible export workflow:
  - 📋 **Copy TSX** to clipboard
  - 💾 **Save to Local Workspace** (`src/components/ui/<Component>.tsx` via Server Action)
  - ⬇️ **Download `.tsx`** file
  - 🚀 **Deploy via Git Agent** directly to GitHub

### 3. 🤖 Void.Agent — Autonomous GitHub PR Sidebar (`RightSidebarBot`)
A persistent slide-over AI engineering assistant with two modes:
- **Chat Mode (`/api/agent/chat`)**: Fast, context-aware React, Tailwind CSS, and UI design assistant.
- **Autonomous Git Mode (`/api/agent/github`)**: Powered by LangChain tool-calling + Octokit (`src/lib/githubTools.ts`):
  1. Fetches your accessible GitHub repositories (`/api/agent/github/repos`).
  2. Explores the target repo directory structure (`list_repo_directory`).
  3. Reads `package.json`, `tsconfig.json`, styling configs, and existing components (`read_github_file`) to match dependencies, Tailwind version, icon libraries, and path aliases.
  4. Adapts the component, creates a fresh branch (`ai-agent-update-<timestamp>`), commits the file, and opens a **GitHub Pull Request** (`create_pull_request`) with full execution step traces in the chat UI.

### 4. 🔐 Authentication & Protected Workspace
- Glassmorphic login & signup pages (`/login`, `/signup` using `GlassAuthForm`).
- **NextAuth.js v4** supporting **Google OAuth**, **GitHub OAuth**, and **Email/Password** (`bcryptjs` + MongoDB `User` model).
- Protected `/dashboard/:path*` routes via NextAuth middleware (`src/proxy.ts`).

---

## 🏗️ Architecture Overview

```mermaid
flowchart LR
    U[Developer / Browser] --> UI[Next.js 16 App Router UI]
    UI -->|Generate / Edit TSX| GEN[/api/agent/generate]
    GEN -->|RAG Context| RAG[(src/data/components/*.json)]
    GEN -->|ChatGroq| GROQ[Groq LLM]

    UI -->|Autonomous PR| GH[/api/agent/github]
    GH -->|Tool Calls| TOOLS[Octokit Tools]
    TOOLS -->|Branch + Commit + PR| GITHUB[(GitHub Repository)]

    UI -->|Auth & Sessions| AUTH[/api/auth/...nextauth]
    AUTH -->|Users| MONGO[(MongoDB)]
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.2.4` (App Router), React `19.2.4`, TypeScript `5` |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, `next-themes`, Lucide React, React Icons |
| **AI & Orchestration** | LangChain (`@langchain/core`, `@langchain/groq`, `@langchain/langgraph`), Groq |
| **Editor & Live Sandbox** | `@monaco-editor/react`, `react-live`, `react-syntax-highlighter` |
| **GitHub Automation** | `octokit`, `zod` |
| **Auth & Persistence** | `next-auth` v4, `mongoose`, `bcryptjs`, local JSON RAG store |

---

## 📁 Project Structure

```text
AutoUI/
├── README.md
├── .gitignore
└── frontend/
    ├── .env.example                 # Environment variable template (safe to commit)
    ├── .gitignore
    ├── package.json
    └── src/
        ├── proxy.ts                 # NextAuth route guard for /dashboard/*
        ├── app/
        │   ├── page.tsx             # Landing page (VOID.CORE)
        │   ├── layout.tsx           # Root layout, ThemeProvider, AuthProvider, RightSidebarBot
        │   ├── login/page.tsx       # Login page
        │   ├── signup/page.tsx      # Signup page
        │   ├── dashboard/           # Neural Hub dashboard & layout
        │   ├── actions/registry.ts  # Server actions to read/write src/components/ui/*.tsx
        │   └── api/
        │       ├── components/      # GET & DELETE local RAG components
        │       ├── auth/            # NextAuth handler & /register endpoint
        │       └── agent/
        │           ├── chat/        # Conversational Void.Agent endpoint
        │           ├── generate/    # AI UI component generator endpoint
        │           └── github/      # Autonomous GitHub PR agent & /repos endpoint
        ├── components/
        │   ├── ComponentTabs.tsx    # Code + Live Preview modal
        │   ├── DynamicPreview.tsx   # react-live renderer
        │   ├── PlaygroundModal.tsx  # AI Chat + Monaco IDE + Live Preview studio
        │   ├── RightSidebarBot.tsx  # Void.Agent autonomous PR drawer
        │   └── ui/                  # Reusable & saved TSX components
        ├── data/components/         # Local JSON component & RAG store
        └── lib/
            ├── githubTools.ts       # Octokit DynamicStructuredTools (list, read, PR)
            ├── mongodb.ts           # Cached Mongoose connection helper
            ├── ragStore.ts          # Local component persistence & RAG context builder
            └── models/User.ts       # Mongoose User schema
```

---

## ⚡ Getting Started

### Prerequisites

- **Node.js** `18+` (or `20+` recommended)
- **MongoDB** database (Atlas or local instance)
- **Groq API Key** ([console.groq.com](https://console.groq.com))
- **GitHub Personal Access Token (PAT)** with `repo` scope (for Autonomous Git Mode)

### 1. Clone the repository

```bash
git clone https://github.com/crishmacwan01/AutoUI.git
cd AutoUI/frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example template and fill in your local credentials (never commit `.env.local`):

```bash
cp .env.example .env.local
```

Required and optional variables in `frontend/.env.local`:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGODB_URI` | ✅ | MongoDB connection string for user accounts |
| `NEXTAUTH_SECRET` | ✅ | Random secret used to sign NextAuth JWT sessions |
| `NEXTAUTH_URL` | ✅ | Base URL of the app (e.g., `http://localhost:3000`) |
| `GROQ_API_KEY` | ✅ | Groq API key used by LangChain `ChatGroq` |
| `GROQ_MODEL` | ❌ | Groq model ID (defaults to `openai/gpt-oss-120b`) |
| `GITHUB_PAT` | ⚡ | GitHub PAT for listing repos & creating Pull Requests via Void.Agent |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | ❌ | Google OAuth credentials for NextAuth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | ❌ | GitHub OAuth credentials for NextAuth |

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser, sign up or log in, and enter the **Neural Hub** at `/dashboard`.

---

## 📜 Available Scripts

Run inside `frontend/`:

```bash
npm run dev      # Start Next.js development server
npm run build    # Create production build
npm run start    # Run production server
npm run lint     # Run ESLint checks
```

---

## 🔒 Security Note

- All `.env*` files (including `frontend/.env.local`) are excluded via `.gitignore` — only `.env.example` with placeholder values is tracked.
- API keys (`GROQ_API_KEY`, `GITHUB_PAT`, `MONGODB_URI`, OAuth secrets) are only accessed server-side inside Next.js Route Handlers.

---

<div align="center">

Built with ❤️ by [crishmacwan01](https://github.com/crishmacwan01)

</div>
