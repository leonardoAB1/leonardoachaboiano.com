"use client";

import Image from "next/image";
import { type ReactElement, useState } from "react";
import { cn } from "@/lib/utils";
import { ContactQr } from "./ContactQr";

interface ProfileQrToggleProps {
  photoSrc: string;
  photoAlt: string;
  qrAlt: string;
  /** QR geometry from `qrRoundedPath` (generated server-side). */
  qrPath: string;
  qrViewBox: string;
  /** Hint shown under the photo (e.g. "Tap for QR code"). */
  tapHint: string;
  /** Caption shown under the QR (e.g. "Scan to open my links"). */
  qrCaption: string;
  /** Accessible label when the photo is shown (action: reveal QR). */
  showQrLabel: string;
  /** Accessible label when the QR is shown (action: reveal photo). */
  showPhotoLabel: string;
}

// Photo that turns over to a scannable QR code, like a printed card.
export function ProfileQrToggle({
  photoSrc,
  photoAlt,
  qrAlt,
  qrPath,
  qrViewBox,
  tapHint,
  qrCaption,
  showQrLabel,
  showPhotoLabel,
}: ProfileQrToggleProps): ReactElement {
  const [showQr, setShowQr] = useState(false);

  return (
    <figure className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => setShowQr((v) => !v)}
        aria-label={showQr ? showPhotoLabel : showQrLabel}
        aria-pressed={showQr}
        // Rests slightly rotated and straightens on hover, like a photo placed
        // by hand.
        className="relative size-32 -rotate-2 outline-offset-4 transition-transform duration-200 [perspective:40rem] hover:rotate-0 focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span
          className={cn(
            "absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none",
            showQr && "[transform:rotateY(180deg)]",
          )}
        >
          <span
            aria-hidden={showQr}
            className="absolute inset-0 overflow-hidden ring-1 ring-brand/50 [backface-visibility:hidden]"
          >
            <Image
              src={photoSrc}
              alt={photoAlt}
              fill
              sizes="8rem"
              priority
              className="object-cover"
            />
          </span>
          <span
            aria-hidden={!showQr}
            className="absolute inset-0 bg-white text-brand ring-1 ring-brand/50 [backface-visibility:hidden] [transform:rotateY(180deg)]"
          >
            <ContactQr
              path={qrPath}
              viewBox={qrViewBox}
              title={qrAlt}
              className="size-full"
            />
          </span>
        </span>
      </button>

      <figcaption className="text-xs text-ink-3">
        {showQr ? qrCaption : tapHint}
      </figcaption>
    </figure>
  );
}
