// Cloudflare Workers Builds deploy command. Only publish the static assets of
// the existing Luna Worker. Its domain binding stays under dashboard control.
// https://developers.cloudflare.com/workers/static-assets/direct-upload/
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token,
  WORKERS_CI_BRANCH: branch, WORKERS_CI_COMMIT_SHA: sha } = process.env;
if (branch !== 'main' || !/^[a-f0-9]{40}$/.test(sha ?? '')) throw Error('Expected a production build from main');
if (!token) throw Error('Cloudflare deployment token is missing');
if (!/^[a-f0-9]{32}$/.test(account ?? '')) throw Error('Cloudflare account ID is missing');
const root = fileURLToPath(new URL('.', import.meta.url));
const { name, compatibility_date, assets } = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
if (name !== 'luna-moon-explorer' || assets.directory !== './dist') throw Error('Unexpected deploy target');
const dist = join(root, assets.directory);
const headers = readFileSync(join(dist, '_headers'), 'utf8');
if (!headers.includes(`X-Luna-Commit: ${sha}\n`)) throw Error('Rebuild dist for this commit before deploying');

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const manifest = {}, files = new Map();
for (const path of readdirSync(dist, { recursive: true })) {
  if (['moon-data', 'moon-data/tiles', 'brand', '_headers'].includes(path)) continue;
  const type = mime[extname(path).toLowerCase()];
  if (!type || !/^(index\.html|moon-data\/|brand\/)/.test(path)) throw Error('Unexpected static file: ' + path);
  const bytes = readFileSync(join(dist, path));
  // Use the API's 32-hex-character content ID. Distinguish MIME types too.
  const hash = createHash('sha256').update(type).update(bytes).digest('hex').slice(0, 32);
  manifest['/' + path] = { hash, size: bytes.length };
  files.set(hash, { type, bytes });
}
if (!manifest['/index.html'] || !manifest['/moon-data/relief.js']) throw Error('Incomplete site build');

const base = `https://api.cloudflare.com/client/v4/accounts/${account}/workers`;
const script = '/scripts/' + name;
async function send(path, body, bearer = token, method = 'POST') {
  const headers = { Authorization: 'Bearer ' + bearer };
  if (typeof body === 'string') headers['Content-Type'] = 'application/json';
  const res = await fetch(base + path, { method, headers, body, redirect: 'error', signal: AbortSignal.timeout(120000) });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    const codes = data?.errors?.map(e => e.code).join(', ') || 'no code';
    throw Error(`Cloudflare ${method} ${path} failed (HTTP ${res.status}, ${codes})`);
  }
  return data.result;
}

const session = await send(script + '/assets-upload-session', JSON.stringify({ manifest }));
let completion = session.buckets.length ? null : session.jwt;
for (const bucket of session.buckets) {
  const body = new FormData();
  for (const hash of bucket) {
    const { bytes, type } = files.get(hash);
    body.append(hash, new Blob([bytes.toString('base64')], { type }), hash);
  }
  const uploaded = await send('/assets/upload?base64=true', body, session.jwt);
  if (uploaded?.jwt) completion = uploaded.jwt;
}
if (!completion) throw Error('Asset upload did not complete');
const body = new FormData();
body.set('metadata', JSON.stringify({
  compatibility_date,
  assets: { jwt: completion, config: {
    html_handling: assets.html_handling, not_found_handling: assets.not_found_handling, _headers: headers
  } }
}));
await send(script, body, token, 'PUT');
console.log(`Published ${Object.keys(manifest).length} assets to ${name} from ${sha}`);
