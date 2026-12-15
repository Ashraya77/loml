# A private little place

The homepage now renders the envelope, photography hero, 3D memory gallery, four cinematic story chapters, the Through My Eyes portrait exhibition, the interactive Little Things I Love About You scrapbook, A Letter to You, and the Grand Birthday Surprise. The same experience is available at `/birthday`. In development, use `/?preview=1` to inspect the completed sections without opening the envelope.

## Work here

| Path | Purpose |
| --- | --- |
| `app/` | Route, metadata, self-hosted fonts, design tokens |
| `components/experience/` | Experience orchestration and Lenis provider |
| `components/gallery/` | Next.js optimized photograph primitive |
| `components/scenes/` | Lazy Three.js canvas and WebGL fallback boundary |
| `components/ui/` | Shared controls and visual primitives in later phases |
| `hooks/` | Reduced motion and user initiated audio hooks |
| `lib/animation/` | GSAP and ScrollTrigger registration |
| `lib/content/` | Names, dates, messages, audio path, photograph catalog |
| `store/` | Small experience preference state |
| `public/birthday/` | WebP photographs, scene textures and sunflower illustration |
| `private/imageandvideos/` | Local originals, excluded from Git and public routes |
| `public/birthday/audio/` | Optional local soundtrack, configured in `finale-data.ts` |

Edit `features/birthday/photographs.ts`, `features/birthday/universe-data.ts`, `features/birthday/story-data.ts`, `features/birthday/eyes-data.ts`, `features/birthday/scrapbook-data.ts`, `features/birthday/letter-data.ts`, and `features/birthday/finale-data.ts` to personalize the experience. The photo catalog in `lib/content/photographs.ts` holds source paths, dimensions, section assignments and desktop and mobile focal points. See `private/inventory.md` locally for the full edit and exclusions. Keep backups of the ignored originals outside the repository. Real personal details should never go into metadata. A `noindex` directive discourages indexing, but it does not secure a publicly deployed URL; use access control if the finished site must be private.

The Lenis provider uses the GSAP ticker as its only frame loop and updates ScrollTrigger on scroll. It disables smooth scrolling when reduced motion is requested. The WebGL scene boundary loads its Canvas only on a capable client and accepts a fallback. The soundtrack hook creates a Howler sound only when `play()` is called from a user gesture.

## Commands

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

The original npm lockfile and Next.js configuration are retained.
