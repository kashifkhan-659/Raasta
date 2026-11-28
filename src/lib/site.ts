/** Public repo URL (set NEXT_PUBLIC_REPO_URL on Vercel). Used for "Report a mistake". */
export const REPO_URL = process.env.NEXT_PUBLIC_REPO_URL || null;
export const REPORT_URL = REPO_URL ? `${REPO_URL.replace(/\/$/, "")}/issues/new` : null;
