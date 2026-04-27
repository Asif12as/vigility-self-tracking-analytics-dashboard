function parseCookies() {
  return document.cookie
    .split(";")
    .map((c) => c.trim())
    .filter(Boolean)
    .reduce((acc, pair) => {
      const eq = pair.indexOf("=");
      if (eq === -1) return acc;
      const key = decodeURIComponent(pair.slice(0, eq));
      const value = decodeURIComponent(pair.slice(eq + 1));
      acc[key] = value;
      return acc;
    }, {});
}

export function getCookie(name) {
  const all = parseCookies();
  return all[name];
}

export function setCookie(name, value, { days = 30 } = {}) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value,
  )}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

export function removeCookie(name) {
  document.cookie = `${encodeURIComponent(name)}=; Max-Age=0; Path=/; SameSite=Lax`;
}

