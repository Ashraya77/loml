import Image from "@/components/gallery/photograph";
import type { CSSProperties } from "react";
import { heroPhotographs } from "./photographs";
import { worldHeroCopy as copy } from "./content";
import styles from "./world-hero.module.css";

export function WorldHero({ active }: { active: boolean }) {
  const backdrop = heroPhotographs[0];

  return (
    <section className={styles.hero} data-world-hero aria-label="A world of you" aria-hidden={!active}>
      <div className={styles.backdrop} data-hero-backdrop>
        <Image src={backdrop.src} alt={backdrop.alt} fill sizes="(max-width: 640px) 100vw, 58vw" preload fetchPriority="high" className={styles.backdropImage} />
      </div>
      <div className={styles.colorWash} aria-hidden="true" />
      <div className={styles.photoField}>
        {heroPhotographs.slice(1).map((photo) => (
          <figure
            key={photo.id}
            data-hero-photo
            data-depth={photo.depth}
            data-rotation={photo.rotation}
            className={`${styles.photo} ${styles[`photo_${photo.id}`]}`}
            style={{ "--photo-angle": `${photo.rotation}deg` } as CSSProperties}
          >
            <div className={styles.depthLayer} data-depth-layer>
              <div className={styles.floatLayer} data-float-layer>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 34vw, 18vw"
                  loading={photo.id === "sunshine" ? "eager" : "lazy"}
                  className={styles.photoImage}
                />
              </div>
            </div>
          </figure>
        ))}
      </div>

      <div className={styles.copy} data-hero-copy>
        <p className={styles.eyebrow} data-hero-eyebrow>{copy.eyebrow}</p>
        <h1 className={styles.title} data-hero-title tabIndex={-1}>
          {copy.lines.map((line) => (
            <span className={styles.lineMask} key={line}><span className={styles.line} data-hero-line>{line}</span></span>
          ))}
        </h1>
        <p className={styles.supporting} data-hero-supporting>{copy.supporting}</p>
      </div>

      <div className={styles.scrollCue} data-hero-scroll aria-hidden="true">
        <span>{copy.scroll}</span><i />
      </div>
      <div className={styles.exitVeil} data-hero-exit aria-hidden="true" />
    </section>
  );
}
