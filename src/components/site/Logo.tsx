/** Uses the uploaded logo when set, otherwise the editable monogram mark. */
export function BrandMark({ url, text = "MH", size = 36, dark = false }: { url?: string; text?: string; size?: number; dark?: boolean }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt="" aria-hidden width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-[9px] object-contain" />
    );
  }
  return <LogoMark text={text} size={size} dark={dark} />;
}

export function LogoMark({ text = "MH", size = 36, dark = false }: { text?: string; size?: number; dark?: boolean }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-[9px] font-bold tracking-tighter ${dark ? "bg-paper text-ink" : "bg-ink text-paper"}`}
    >
      {text}
      <span className="absolute right-[5px] top-[5px] h-[5px] w-[5px] rounded-full bg-accent" />
    </span>
  );
}
