import { StockImage } from "@/components/media/stock-image";

import type { StockPhotoKey } from "@/lib/stock-photos";
import type { ReactNode } from "react";

/** A card with an illustrative photo, used for friendly empty states and calls to action. */
export function PhotoCallout({
  photo,
  title,
  description,
  children,
}: {
  photo: StockPhotoKey;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="photo-callout">
      <div className="photo-callout-media">
        <StockImage photo={photo} sizes="(min-width: 48rem) 24rem, 100vw" />
      </div>
      <div className="grid content-center gap-3 p-5 sm:p-7">
        <p className="text-xl font-semibold tracking-tight text-balance">{title}</p>
        <p className="max-w-prose text-sm leading-relaxed text-muted sm:text-base">{description}</p>
        {children && <div className="flex flex-wrap gap-2 pt-1">{children}</div>}
      </div>
    </div>
  );
}
