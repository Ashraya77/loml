# The experience

`BirthdayExperience` is the single entry component for the envelope, photography hero, 3D memory gallery, four story chapters, Through My Eyes portrait exhibition, Little Things I Love About You scrapbook, A Letter to You, and the Grand Birthday Surprise. It is mounted at `/` and `/birthday`. Its copy, animations, styles, and configuration remain in `features/birthday/`; its photographs and textures remain in `public/birthday/`. The existing GSAP, ScrollTrigger, Lenis, Three.js, React Three Fiber, Drei, Howler, and Next.js Image dependencies are reused. The finale adds no dependencies.

## Preview and routes

In development, visit `/?preview=1` or `/birthday?preview=1` to skip the envelope and inspect the implemented sections immediately. The preview switch is disabled in production. Without the query, the wax seal opens the envelope and reveals the hero. The scroll order is hero, Our Little Universe, The Story of Us, Through My Eyes, Little Things I Love About You, then A Letter to You. Selecting “One last surprise” dispatches `birthday:finale-requested` and opens the finale. “Relive our story” closes it, resets the letter interaction, and scrolls back to the hero without reloading.

To keep the experience only at `/birthday`, replace `app/page.tsx` with another homepage. To remove it completely, remove both route imports, then delete `features/birthday/` and `public/birthday/`.

## Personalization

Edit `photographs.ts` for the hero, `universe-data.ts` for spatial memories, `story-data.ts` for the four chapters, `eyes-data.ts` for the fourteen portraits, `scrapbook-data.ts` for the nine keepsakes, `letter-data.ts` for the complete letter, and `finale-data.ts` for the birthday copy, portrait, ending image, and optional music path. The finale reuses 38 photograph placements from 23 earlier photographs. Add a licensed audio file under `public/birthday/audio/` and set `finaleContent.music.src` to its `/birthday/audio/...` URL to enable the sound control after the envelope opens. A single looping track fades in on request, softens through the letter and rises into the reveal. Replay preserves the listener’s choice. The sunflower illustration is local. Chapter 01 uses three personal photographs confirmed to be from Lumbini. Chapters 02–04 are thematic. Use the central catalog in `lib/content/photographs.ts` and keep matching WebP textures in `public/birthday/textures` for any gallery or heart additions. Never copy raw camera files into public directories.
