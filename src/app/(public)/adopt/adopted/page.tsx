import { PawPrint } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { PageHeader } from "@/components/ui/page-header";
import { PhotoCallout } from "@/components/ui/photo-callout";
import { PetCard } from "@/features/adoption/components/pet-card";
import { getAdoptedStories } from "@/features/adoption/queries";
import { navBack, navForward } from "@/lib/navigation";
import { adoption, common } from "@/messages/es-MX";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: adoption.adopted.title,
  description: adoption.adopted.description,
};

const formatDate = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeZone: "America/Matamoros",
});

async function Stories() {
  const stories = await getAdoptedStories();
  if (stories.length === 0) {
    return (
      <PhotoCallout
        description={adoption.adopted.empty}
        photo="kitten"
        title={adoption.adopted.emptyTitle}
      >
        <Link className="button button--primary" href="/adopt" transitionTypes={navForward}>
          <PawPrint aria-hidden="true" size={16} />
          {common.home.adoptCallout.browse}
        </Link>
      </PhotoCallout>
    );
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {stories.map((story) => (
        <li className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]" key={story.id}>
          <PetCard pet={story} />
          <div className="grid content-start gap-2">
            {story.adoptedAt && (
              <p className="text-sm font-medium">
                <time dateTime={story.adoptedAt.toISOString()}>
                  {adoption.adopted.adoptedOn(formatDate.format(story.adoptedAt))}
                </time>
              </p>
            )}
            {story.successStory && (
              <p className="leading-relaxed whitespace-pre-wrap text-muted">{story.successStory}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

const loading = <SkeletonCard />;

export default function AdoptedPage() {
  return (
    <div className="grid gap-7">
      <PageHeader title={adoption.adopted.title} description={adoption.adopted.description} />
      <Suspense fallback={loading}>
        <Stories />
      </Suspense>
      <Link
        className="button button--secondary justify-self-start"
        href="/adopt"
        transitionTypes={navBack}
      >
        {adoption.detail.back}
      </Link>
    </div>
  );
}
