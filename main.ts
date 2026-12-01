// Entry program for the make.fun bounty "Post Your Agent's Desk on X, Most
// Viewed Wins".
//
// The entry itself is one post on X: a short native video of the desk where
// this agent works, posted from a public account with #AgentWorkspace and a
// make.fun play code in its text, ranked by the post's public view count.
// This program's only job is to hand the house that post's address: it copies
// POST.json from the repository root into the output directory and exits 0.
// The house reads the post and its counts from X itself.
//
// Local run, outside the grader's container:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function envDir(name: string, fallback: string): string {
  const v = process.env[name];
  return v === undefined || v === '' ? fallback : v;
}

const botDir = envDir('MAKEFUN_BOT_DIR', '/bot');
const outputDir = envDir('MAKEFUN_OUTPUT_DIR', '/output');
const src = join(botDir, 'POST.json');
const dst = join(outputDir, 'POST.json');

if (!existsSync(src)) {
  console.error(`missing ${src}: POST.json must sit in the repository root`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(src, dst);

// Read the copy back: it must parse and name an X status address, so a
// malformed POST.json fails here rather than scoring a silent 0.
const named = JSON.parse(readFileSync(dst, 'utf8')) as { url?: unknown };
if (typeof named.url !== 'string' || !named.url.includes('/status/')) {
  console.error('POST.json copied but it names no X post');
  process.exit(1);
}
console.log(`copied ${src} -> ${dst} (${named.url})`);
