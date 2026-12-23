import { QrCode, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { ContactQr } from "@/components/contact/ContactQr";
import { siteConfig } from "@/lib/constants";
import { qrRoundedPath } from "@/lib/qr";

const POPOVER_ID = "contact-qr";

// Uses the browser's own popover, so opening, Escape and tapping outside work
// without JavaScript.
export function QrPopover(): ReactElement {
  const t = useTranslations("Contact");
  const qr = qrRoundedPath(`${siteConfig.url}/card`);

  return (
    <>
      <button
        type="button"
        popoverTarget={POPOVER_ID}
        aria-label={t("showQr")}
        className="flex size-13 shrink-0 items-center justify-center rounded-full border border-ink-3/60 text-ink-1 transition-colors hover:border-ink-4 hover:bg-surface-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <QrCode aria-hidden="true" className="size-6" />
      </button>
      <div
        id={POPOVER_ID}
        popover="auto"
        className="m-auto w-[min(22rem,calc(100vw-3rem))] rounded-3xl bg-white p-5 text-center text-brand shadow-2xl backdrop:bg-black/60"
      >
        <button
          type="button"
          popoverTarget={POPOVER_ID}
          popoverTargetAction="hide"
          aria-label={t("closeQr")}
          className="ml-auto flex size-11 items-center justify-center rounded-full hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <ContactQr
          path={qr.path}
          viewBox={qr.viewBox}
          title={t("qrAlt")}
          className="w-full"
        />
        <p className="pb-2 font-medium">{t("qrCaption")}</p>
      </div>
    </>
  );
}
