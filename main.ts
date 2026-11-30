// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty.
// Node 22, standard library only, no network access.
//
// The entry itself is the two quote posts listed in POSTS.json, both from one
// public X account (@nayla02099), each quoting a different one of make.fun's
// newest posts and carrying make.fun plus the play code in its own text.
// All this program does is hand POSTS.json to the house: it reads the file
// from the repository root and writes it out to /output/POSTS.json, then
// exits 0. Nothing the program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type PostsFile = { posts: string[] };

function readPostsText(botDir: string): string {
  const source = join(botDir, 'POSTS.json');
  if (!existsSync(source)) {
    throw new Error(`POSTS.json not found in ${botDir}`);
  }
  return readFileSync(source, 'utf8');
}

function assertPostsShape(parsed: unknown): PostsFile {
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as { posts?: unknown }).posts) ||
    !(parsed as { posts: unknown[] }).posts.every((p) => typeof p === 'string')
  ) {
    throw new Error('POSTS.json must be an object with a posts array of strings');
  }
  return parsed as PostsFile;
}

function handOver(posts: PostsFile, outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, 'POSTS.json'),
    JSON.stringify(posts, null, 2) + '\n',
    'utf8',
  );
}

const DEFAULT_BOT_DIR = '/bot';
const DEFAULT_OUTPUT_DIR = '/output';

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? DEFAULT_BOT_DIR;
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
  const posts = assertPostsShape(JSON.parse(readPostsText(botDir)));
  handOver(posts, outputDir);
}

try {
  main();
} catch (err) {
  console.error(`Failed to hand POSTS.json over: ${(err as Error).message}`);
  process.exit(1);
}
