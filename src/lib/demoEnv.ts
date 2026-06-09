export const isPortfolioDemo = true;

export const liveAppUrl = import.meta.env.VITE_LIVE_APP_URL?.trim() || "";

export function assetPath(path: string) {
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${normalizedPath}`;
}
