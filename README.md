# HexForum

HexForum is a polished, invitation-only technical forum for security researchers, pentesters, red-teamers, and hardcore developers. Built to run on Cloudflare Workers and Durable Objects, it focuses on high-performance edge UX, threaded conversations, community moderation, and assistive AI features like summaries, suggested replies, and content classification. The application launches as a visually stunning, mobile-first single-page application that progressively enhances with server-backed features including thread and post CRUD, user profiles, tags, hybrid search (vector and lexical), AI-powered summaries, analytics, and admin moderation tools.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cybercodx/hexforum)

## Features

- **High-Performance Edge Delivery**: Leverages Cloudflare Workers for instant global access and low-latency interactions.
- **Threaded Conversations**: Rich thread views with nested replies, inline code highlighting, reactions, and best-answer markers.
- **AI Assistance**: Mock AI endpoints for content summaries, suggested replies, and classification (extensible to real AI bindings).
- **Hybrid Search**: Combines lexical queries with vector similarity for intelligent content discovery.
- **Community Moderation**: Admin dashboard for content review, flagging, and analytics overview.
- **Secure & Invitation-Only**: User profiles, reputation systems, and safety features for controlled access.
- **Rich Media Support**: Markdown composer with syntax highlighting, attachments via R2 storage.
- **Analytics & Insights**: Event tracking for engagement metrics, visualized in the admin panel.
- **Responsive Design**: Mobile-first UI with smooth interactions, built using shadcn/ui and Tailwind CSS.

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, shadcn/ui, Tailwind CSS, React Router, Framer Motion, Lucide React icons, Zustand (state management), TanStack Query (data fetching), Sonner (toasts).
- **Backend**: Hono (routing), Cloudflare Workers, Durable Objects (stateful storage), Drizzle ORM with D1 & Hyperdrive (database).
- **Storage & Bindings**: Cloudflare D1 (relational DB), KV (feature flags), R2 (attachments), Vectorize (embeddings, Phase 3), Analytics Engine.
- **AI & Search**: Abstracted AI adapter for summaries and classification; lightweight vector index in Durable Objects (upgradable).
- **Utilities**: UUID for IDs, Recharts for visualizations, Remark/Rehype for Markdown rendering, Shiki/Prism for syntax highlighting.
- **Development**: Bun (package manager), ESLint (linting), TypeScript (type safety).

## Installation

1. **Prerequisites**:
   - Node.js 18+ (or Bun for faster installs).
   - Cloudflare account and Wrangler CLI (`npm install -g wrangler` or `bunx wrangler`).
   - Git for cloning the repository.

2. **Clone and Install**:
   ```bash
   git clone <repository-url>
   cd hexforum
   bun install
   ```

3. **Environment Setup**:
   - Copy `.env.example` to `.env` and configure Cloudflare bindings (D1 database ID, KV namespaces, etc.) if available in development.
   - For local development, run `bun run cf-typegen` to generate types from Wrangler bindings.

## Development

1. **Start the Development Server**:
   ```bash
   bun run dev
   ```
   The app will be available at `http://localhost:3000`. The worker backend runs integrated via Vite proxy.

2. **Build for Production**:
   ```bash
   bun run build
   ```
   Outputs static assets to `dist/` and worker bundle to `worker/dist/`.

3. **Lint and Type Check**:
   ```bash
   bun run lint
   bunx tsc --noEmit
   ```

4. **Key Development Notes**:
   - **Frontend**: Edit pages in `src/pages/`. Use `AppLayout` for consistent layout. State management follows Zustand patterns with primitive selectors to avoid re-renders.
   - **Backend**: Add routes in `worker/user-routes.ts`. Use entity classes in `worker/entities.ts` for Durable Object interactions. Do not modify `worker/core-utils.ts` or `worker/index.ts`.
   - **Database**: For D1 integration (Phase 2+), run migrations locally with `bunx drizzle-kit generate` and `wrangler d1 execute <db> --local --file=./migrations/schema.sql`.
   - **Mock Data**: Seed initial data via `shared/mock-data.ts`. Ensure AI and vector features use mocks in development.
   - **Testing**: Unit tests can be added with Vitest. Integration tests via Playwright for E2E workflows.
   - **Hot Reload**: Changes to frontend auto-reload. Worker changes require restart (`bun run dev`).

### Usage Examples

- **Creating a Thread**: Navigate to Compose page, use the rich editor for Markdown/code, attach files via R2 uploader, and submit. Optimistic UI updates with toast feedback.
- **Searching Content**: Use the header search bar for autocomplete (lexical + vector suggestions). Filter by tags/boards on the Search page.
- **Viewing Threads**: Thread view loads posts with AI summary sidebar. React with likes or replies; best answers are marked by moderators.
- **Admin Moderation**: Access Admin Dashboard for queue review. Analytics show engagement charts via Recharts.
- **API Calls**: Frontend uses `api-client.ts` for typed fetches (e.g., `api('/api/threads')`). All responses follow `ApiResponse<T>` pattern.

## Deployment

Deploy to Cloudflare Workers for edge execution. The template is pre-configured for zero-configuration deployment.

1. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

2. **Configure Secrets** (if needed):
   - Set bindings in `wrangler.jsonc` (D1, KV, R2). For AI keys: `wrangler secret put AI_API_KEY`.
   - Run `wrangler deploy --dry-run` to validate.

3. **Deploy**:
   ```bash
   bun run deploy
   ```
   Or use Wrangler directly: `wrangler deploy`. Access at `<worker-subdomain>.workers.dev`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cybercodx/hexforum)

### Post-Deployment

- **Custom Domain**: Add via Cloudflare Dashboard > Workers > Your Worker > Triggers > Custom Domain.
- **Migrations**: For D1, use `wrangler d1 execute <db-name> --file=./migrations/schema.sql` in CI/CD.
- **Monitoring**: Enable Observability in `wrangler.jsonc`. View logs/metrics in Cloudflare Dashboard.
- **Scaling**: Durable Objects handle state; Workers auto-scale. Vectorize and Analytics Engine bindings activate in Phase 3.

## Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit changes (`git commit -m 'Add some amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

Follow TypeScript conventions, add tests for new features, and ensure no linting errors. Focus on visual polish and performance.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues, open a GitHub issue. For Cloudflare-specific help, refer to [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/).