/**
 * Identifier for the running deployment. It changes on every Vercel build, so
 * the admin panel can tell whether the page it is showing predates a deploy.
 */
export function buildId() {
  return process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "";
}
