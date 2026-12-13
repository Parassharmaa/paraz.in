# paraz.in

Personal portfolio and writing archive for Paras Sharma. Built with Next.js, Three.js, and Velite.

## Development

Use Node 24 and the pnpm release pinned in package.json.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

## Before publishing

```sh
pnpm lint
pnpm typecheck
pnpm audit
pnpm build
pnpm start
```

The production build compiles the D2 diagrams and MDX posts. Preview the homepage on desktop and mobile, then check a post, keyboard navigation, both color themes, and the no-WebGL fallback. Vercel publishes the main branch.

## Editing

- Edit biography, experience, and project descriptions in `src/data/resume-data.tsx`. Studio objects and their corresponding projects are paired in `src/components/room/catalog.ts`.
- Add posts in `content/posts`. Cover artwork is indexed by slug in `src/components/room/editions.ts`.
- The homepage scroll path is in `src/components/room/path.ts`. The interactive room uses the Blender models in `public/models`. Keep the day and night opening frames in `public/images` aligned with the home camera when changing the scene.
- The article archive and individual posts have separate URLs. The site generates the RSS feed and sitemap from published posts.
