// Pulls the newest reels from Instagram before the build, so a reel posted on Instagram shows up
// on the site at the next scheduled build. Runs in GitHub Actions with INSTAGRAM_TOKEN (a
// long-lived Instagram API with Instagram Login token for @http.shimil, scope
// instagram_business_basic). Without a token, or if Instagram answers with an error, it leaves
// src/data/reels.json as it is (the reels already on the site) and the build goes on.
//
// Writes:  src/data/reels.json          the reels the home page shows, newest first
//          public/reels/<id>.jpg|.mp4    poster and video, downloaded (Instagram's CDN URLs expire)
// A reel with licensed audio comes back without media_url (Instagram's rule, even for your own
// posts): it is listed with its poster only and plays in Instagram's embed instead.
//
// docs: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started
// docs: https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media
import { mkdir, writeFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const API = "https://graph.instagram.com/v27.0";
const MAX_REELS = 5;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const token = process.env.INSTAGRAM_TOKEN;

function warn(msg) {
  // A GitHub Actions annotation, and a plain line locally.
  console.log(process.env.GITHUB_ACTIONS ? `::warning title=Instagram sync::${msg}` : `instagram-sync: ${msg}`);
}

async function api(path, params = {}) {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  // Never print the URL: it carries the token.
  if (!res.ok) throw new Error(`${path.split("?")[0]} → ${res.status} ${body?.error?.message ?? ""}`.trim());
  return body;
}

async function download(url, file, maxBytes) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new Error(`file too large (${buf.length} bytes)`);
  await writeFile(file, buf);
}

const shortcode = (permalink) => permalink?.match(/\/(?:reel|reels|p|tv)\/([^/?#]+)/)?.[1] ?? "";

async function main() {
  if (!token) {
    warn("INSTAGRAM_TOKEN is not set; keeping the reels already in src/data/reels.json.");
    return;
  }
  // The user's media, newest first (ids only), then each one's fields.
  const list = await api("me/media");
  const ids = (list.data ?? []).map((m) => m.id).slice(0, 25);
  const media = [];
  for (const id of ids) {
    media.push(await api(id, { fields: "id,media_type,media_url,thumbnail_url,permalink,timestamp" }));
  }
  const videos = media
    .filter((m) => m.media_type === "VIDEO")
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))
    .slice(0, MAX_REELS);
  if (videos.length === 0) {
    warn("No video posts came back; keeping the current reels.");
    return;
  }

  const dir = root("public/reels");
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const reels = [];
  for (const m of videos) {
    const reel = { id: m.id, code: shortcode(m.permalink), permalink: m.permalink, timestamp: m.timestamp, poster: "", video: null };
    try {
      if (m.thumbnail_url) {
        await download(m.thumbnail_url, `${dir}/${m.id}.jpg`, 10 * 1024 * 1024);
        reel.poster = `reels/${m.id}.jpg`;
      }
      if (m.media_url) {
        await download(m.media_url, `${dir}/${m.id}.mp4`, MAX_VIDEO_BYTES);
        reel.video = `reels/${m.id}.mp4`;
      }
    } catch (e) {
      warn(`reel ${m.permalink}: ${e.message}; it will open in Instagram's player.`);
    }
    if (reel.poster || reel.code) reels.push(reel);
  }
  await writeFile(root("src/data/reels.json"), `${JSON.stringify(reels, null, 2)}\n`);
  console.log(`instagram-sync: ${reels.length} reels (${reels.filter((r) => r.video).length} with video).`);
}

main().catch((e) => {
  warn(`${e.message}. Keeping the current reels. If the token expired, generate a new one and update the INSTAGRAM_TOKEN secret.`);
});
