import {
  ArrowRight,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  ClipboardPlus,
  PawPrint,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { StockImage } from "@/components/media/stock-image";
import { PhotoCallout } from "@/components/ui/photo-callout";
import { PetCard } from "@/features/adoption/components/pet-card";
import { getAdoptedStories, getGallery } from "@/features/adoption/queries";
import { QuickReportLinks } from "@/features/reports/components/quick-report-links";
import { navForward } from "@/lib/navigation";
import { adoption, common } from "@/messages/es-MX";

import type { StockPhotoKey } from "@/lib/stock-photos";

const copy = common.home;
const stepPhotos = ["reporting", "maintenance", "tracking"] as const satisfies StockPhotoKey[];

async function HomePets() {
  const [pets, stories] = await Promise.all([
    getGallery({}).catch(() => []),
    getAdoptedStories(4).catch(() => []),
  ]);
  return (
    <div className="grid gap-10">
      <section aria-labelledby="available-pets" className="grid gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="available-pets" className="text-xl font-semibold tracking-tight">
            {adoption.gallery.title}
          </h2>
          {pets.length > 0 && (
            <Link className="text-sm underline" href="/adopt" transitionTypes={navForward}>
              {adoption.gallery.seeAll}
            </Link>
          )}
        </div>
        {pets.length > 0 ? (
          <>
            <ul className="pet-grid">
              {pets.slice(0, 4).map((pet) => (
                <li key={pet.id}>
                  <PetCard pet={pet} />
                </li>
              ))}
            </ul>
            <Link
              className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-medium underline-offset-4 hover:underline"
              href="/adopt/new"
              transitionTypes={navForward}
            >
              <Plus aria-hidden="true" size={16} />
              {copy.postPet}
            </Link>
          </>
        ) : (
          <PhotoCallout
            photo="dog"
            title={copy.adoptCallout.title}
            description={copy.adoptCallout.description}
          >
            <Link className="button button--primary" href="/adopt" transitionTypes={navForward}>
              <PawPrint aria-hidden="true" size={16} />
              {copy.adoptCallout.browse}
            </Link>
            <Link
              className="button button--secondary"
              href="/adopt/new"
              transitionTypes={navForward}
            >
              <Plus aria-hidden="true" size={16} />
              {copy.adoptCallout.post}
            </Link>
          </PhotoCallout>
        )}
      </section>
      {stories.length > 0 && (
        <section aria-labelledby="recent-adoptions" className="grid gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="recent-adoptions" className="text-xl font-semibold tracking-tight">
              {adoption.adopted.title}
            </h2>
            <Link className="text-sm underline" href="/adopt/adopted" transitionTypes={navForward}>
              {adoption.adopted.seeAll}
            </Link>
          </div>
          <ul className="pet-grid">
            {stories.map((pet) => (
              <li key={pet.id}>
                <PetCard pet={pet} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

const loading = <SkeletonCard />;

export default function HomePage() {
  return (
    <div className="grid gap-12 lg:gap-14">
      <header className="campus-hero">
        <div aria-hidden="true" className="campus-hero-photo">
          <StockImage decorative eager photo="campus" sizes="(min-width: 64rem) 60rem, 100vw" />
        </div>
        <div aria-hidden="true" className="campus-hero-shade" />
        <div className="relative grid max-w-2xl gap-4">
          <p className="font-mono text-sm font-medium tracking-wide text-hero-accent">
            {common.campus}
          </p>
          <h1 className="max-w-[12ch] text-[clamp(2.25rem,7vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.065em]">
            {copy.title}
          </h1>
          <p className="max-w-md text-base leading-relaxed text-hero-muted sm:text-lg">
            {copy.description}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              className="hero-action"
              data-primary
              href="/reports/new"
              transitionTypes={navForward}
            >
              <ClipboardPlus aria-hidden="true" size={18} strokeWidth={1.9} />
              {copy.report}
            </Link>
            <Link className="hero-action" href="/adopt" transitionTypes={navForward}>
              <PawPrint aria-hidden="true" size={18} strokeWidth={1.9} />
              {copy.adopt}
            </Link>
          </div>
          <ul aria-label={copy.trustLabel} className="hero-trust">
            {Object.values(copy.trust).map((item) => (
              <li key={item}>
                <CircleCheck aria-hidden="true" size={15} strokeWidth={2} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section aria-labelledby="quick-report" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="quick-report" className="text-xl font-semibold tracking-tight">
            {copy.quickTitle}
          </h2>
          <p className="text-sm text-muted">{copy.quickDescription}</p>
        </div>
        <QuickReportLinks />
        <Link
          className="inline-flex min-h-11 items-center gap-2 justify-self-start text-sm font-medium underline-offset-4 hover:underline"
          href="/reports/mine"
          transitionTypes={navForward}
        >
          <ClipboardList aria-hidden="true" size={17} strokeWidth={1.8} />
          {copy.mine}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </section>

      <section aria-labelledby="how-it-works" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="how-it-works" className="text-xl font-semibold tracking-tight">
            {copy.how.title}
          </h2>
          <p className="text-sm text-muted">{copy.how.description}</p>
        </div>
        <ol className="how-steps">
          {copy.how.steps.map((step, index) => (
            <li className="how-step" key={step.title}>
              <div className="how-step-media">
                <StockImage
                  decorative
                  photo={stepPhotos[index] ?? "reporting"}
                  sizes="(min-width: 48rem) 20rem, 6.5rem"
                />
              </div>
              <div className="grid content-start gap-1.5 sm:p-1">
                <span aria-hidden="true" className="how-step-number">
                  {index + 1}
                </span>
                <h3 className="font-semibold tracking-tight">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Suspense fallback={loading}>
        <HomePets />
      </Suspense>

      <section aria-labelledby="faq" className="grid gap-4">
        <h2 id="faq" className="text-xl font-semibold tracking-tight">
          {copy.faq.title}
        </h2>
        <div className="faq-list">
          {copy.faq.items.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>
                <span>{item.question}</span>
                <ChevronDown aria-hidden="true" className="faq-chevron" size={18} />
              </summary>
              <p className="max-w-prose pb-4 text-sm leading-relaxed text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
