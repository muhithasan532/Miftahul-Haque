"use client";

import { useState } from "react";
import { saveBranding } from "@/app/admin/actions";
import { AdminForm, useDirty } from "./AdminForm";
import { MediaPicker, type MediaItem } from "./MediaPicker";
import { Card } from "./ui";

type Props = {
  logoUrl: string;
  faviconUrl: string;
  monogram: string;
  images: MediaItem[];
};

/** Logo and favicon pickers, stored in site_content by their registry keys. */
export function BrandingEditor(props: Props) {
  return (
    <Card title="Branding" description="Choose a logo and favicon from the Media Library. Leave them empty to keep the current monogram and default icon.">
      <AdminForm action={saveBranding} sticky={false} submitLabel="Save branding">
        <BrandingFields {...props} />
      </AdminForm>
    </Card>
  );
}

function BrandingFields({ logoUrl, faviconUrl, monogram, images }: Props) {
  const { markDirty } = useDirty();
  const [logo, setLogo] = useState(logoUrl);
  const [favicon, setFavicon] = useState(faviconUrl);

  const pickLogo = (m: { url: string }) => { setLogo(m.url); markDirty(); };
  const pickFavicon = (m: { url: string }) => { setFavicon(m.url); markDirty(); };

  return (
    <div className="space-y-6">
      <input type="hidden" name="site.logo_url" value={logo} />
      <input type="hidden" name="site.favicon_url" value={favicon} />

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-paper p-4">
          <p className="text-sm font-medium">Logo</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-ink text-paper">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="h-full w-full object-contain" />
              ) : (
                <span className="text-base font-bold tracking-tighter">{monogram || "MH"}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <MediaPicker images={images} onPick={pickLogo} label={logo ? "Change logo" : "Choose logo"} />
              {logo && <button type="button" onClick={() => { setLogo(""); markDirty(); }} className="btn btn-ghost !min-h-10">Remove</button>}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">Shown in the admin header and the website header and footer. A square PNG or WebP works best.</p>
        </div>

        <div className="rounded-lg border border-line bg-paper p-4">
          <p className="text-sm font-medium">Favicon</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border border-line bg-white">
              {favicon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={favicon} alt="" className="h-8 w-8 object-contain" />
              ) : (
                <span className="text-xs font-bold tracking-tighter text-muted">ICON</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <MediaPicker images={images} onPick={pickFavicon} label={favicon ? "Change favicon" : "Choose favicon"} />
              {favicon && <button type="button" onClick={() => { setFavicon(""); markDirty(); }} className="btn btn-ghost !min-h-10">Remove</button>}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">Shown in the browser tab. A square PNG or WebP, at least 64 × 64 px, works best.</p>
        </div>
      </div>
    </div>
  );
}
