// Password protection for /admin (browser login prompt, HTTP Basic auth).
// Set ADMIN_PASSWORD (and ADMIN_USERNAME) in Vercel → Settings → Environment Variables.
// With ADMIN_USERNAME set, both must match; without it, any username works.
// Without ADMIN_PASSWORD the admin pages are switched off entirely.

export const adminEnabled = () => Boolean(process.env.ADMIN_PASSWORD);

// Compare without leaking how many characters matched.
function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function isAdminAuthorized(authorization: string | null) {
  const password = process.env.ADMIN_PASSWORD;
  const username = process.env.ADMIN_USERNAME?.trim();
  if (!password || !authorization?.startsWith("Basic ")) return false;
  try {
    const decoded = atob(authorization.slice(6));
    const colon = decoded.indexOf(":");
    if (colon < 0) return false;
    const givenUser = decoded.slice(0, colon).trim();
    const givenPassword = decoded.slice(colon + 1);
    // Check both every time, so a wrong username takes as long as a wrong password.
    const userOk = username ? safeEqual(givenUser, username) : true;
    const passwordOk = safeEqual(givenPassword, password);
    return userOk && passwordOk;
  } catch {
    return false;
  }
}
