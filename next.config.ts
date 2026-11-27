import type { NextConfig } from "next";

/**
 * Uploaded images live in Supabase Storage and are rendered through next/image.
 * The optimizer rejects any remote host that is not listed here (production
 * returned 400 INVALID_IMAGE_OPTIMIZE_REQUEST before this was added).
 */
function supabasePatterns() {
  const patterns: NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]> = [
    { protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/**" },
  ];
  try {
    const host = new URL(process.env.SUPABASE_URL ?? "").hostname;
    if (host) patterns.unshift({ protocol: "https", hostname: host, pathname: "/storage/v1/object/public/**" });
  } catch {
    /* SUPABASE_URL is optional; the wildcard above still covers Supabase projects. */
  }
  return patterns;
}

const nextConfig: NextConfig = {
  images: { remotePatterns: supabasePatterns() },
};

export default nextConfig;
