import Link from "next/link";
import { getContent } from "@/lib/data";

export default async function NotFound() {
  const c = await getContent();
  return (
    <div className="wrap flex min-h-screen flex-col items-start justify-center py-24">
      <p className="eyebrow mb-6">{c["notfound.eyebrow"]}</p>
      <h1 className="display text-[clamp(2.6rem,8vw,6rem)]">{c["notfound.heading"]}</h1>
      <p className="mt-6 max-w-md text-lg text-muted">{c["notfound.text"]}</p>
      <div className="mt-10 flex gap-3">
        <Link href="/" className="btn btn-primary">{c["notfound.home"]}</Link>
        <Link href="/work" className="btn btn-ghost">{c["notfound.work"]}</Link>
      </div>
    </div>
  );
}
