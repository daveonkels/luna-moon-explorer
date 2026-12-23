// One allowlist for the local server, static build and Cloudflare upload.
export function assetType(path) {
  if (path === 'index.html') return 'text/html; charset=utf-8';
  if (path === 'favicon.ico') return 'image/x-icon';
  if (path === 'apple-touch-icon.png') return 'image/png';
  if (path === 'site.webmanifest') return 'application/manifest+json';
  if (/^moon-data\/(?:[a-z0-9_-]+|tiles\/\d+)\.js$/i.test(path)) return 'text/javascript; charset=utf-8';
  const image = /^brand\/[a-z0-9_-][a-z0-9_.-]*\.(png|jpe?g|webp)$/i.exec(path);
  if (image) return 'image/' + image[1].toLowerCase().replace(/^jpg$/, 'jpeg');
}
