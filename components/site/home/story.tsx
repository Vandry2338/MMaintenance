import { home } from "@/content/site";
import { MediaImage } from "../media";

/**
 * The four-step story. Without motion it is a plain list of four photographs with captions.
 * With motion, the controller pins it and crossfades the steps (DESIGN.md section 5).
 */
export function Story() {
  const s = home.story;
  return (
    <section data-story aria-labelledby="story-title" className="bg-night text-night-ink">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-[72px] md:pt-[120px]">
        <p className="t-label opacity-70">{s.label}</p>
        <h2 id="story-title" className="t-h2 mt-3 max-w-xl">
          {s.title}
        </h2>
      </div>
      <div data-story-stage className="story-stage">
        <ol className="story-steps mx-auto flex max-w-6xl flex-col gap-6 px-6 pb-[72px] md:pb-[120px]">
          {s.steps.map((step, i) => (
            <li
              key={step.title}
              data-story-step
              className="story-step md:grid md:grid-cols-[1.5fr_1fr] md:items-end md:gap-8"
            >
              <div className="story-frame relative aspect-[3/2] overflow-hidden rounded-lg">
                <div data-story-img className="absolute inset-0">
                  <MediaImage
                    file={step.image.file}
                    alt={step.image.alt}
                    sizes="(min-width: 1152px) 1152px, 100vw"
                  />
                </div>
                <div aria-hidden className="grain absolute inset-0" />
              </div>
              <div className="story-caption glass-dark mt-4 rounded-lg p-5 md:mt-0">
                <p className="t-label opacity-80">
                  Step {i + 1} of {s.steps.length}
                </p>
                <h3 className="t-h3 mt-2">{step.title}</h3>
                <p className="mt-2 opacity-90">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div aria-hidden className="story-rail">
          <span data-story-rail className="story-rail-fill" />
        </div>
      </div>
    </section>
  );
}
