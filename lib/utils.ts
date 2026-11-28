export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
export const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);
export function numbered(code: string) {
  return code.split("\n").map((l, i) => `${i + 1}| ${l}`).join("\n");
}
export function b64encode(s: string) { return btoa(unescape(encodeURIComponent(s))); }
export function b64decode(s: string) { return decodeURIComponent(escape(atob(s))); }
