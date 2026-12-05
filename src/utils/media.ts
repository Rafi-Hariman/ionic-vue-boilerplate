export function getVideoEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    if (
      ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname) &&
      /^\/embed\/[\w-]+$/.test(url.pathname)
    )
      return `https://www.youtube-nocookie.com${url.pathname}`;
    if (url.hostname === 'player.vimeo.com' && /^\/video\/\d+$/.test(url.pathname))
      return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
  return null;
}
