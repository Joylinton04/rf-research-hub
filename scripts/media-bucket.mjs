/**
 * Copies the media bucket to or from a local folder, for moving uploads
 * between Neon accounts (bucket-to-bucket copy is impossible across accounts).
 *
 *   node --env-file=.env scripts/media-bucket.mjs download [dir]
 *   node --env-file=.env scripts/media-bucket.mjs upload   [dir] NEW_
 *
 * The optional last argument is a prefix for the env var names, so `NEW_`
 * reads NEW_AWS_ENDPOINT_URL_S3, NEW_AWS_ACCESS_KEY_ID, NEW_AWS_SECRET_ACCESS_KEY,
 * NEW_AWS_REGION and NEW_S3_BUCKET. With no prefix it uses the same variables
 * as payload.config.ts. Credentials are never printed.
 */
import { createWriteStream } from 'fs';
import { mkdir, readdir, readFile, stat } from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';

import {
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const [mode, dirArg = 'media-backup', prefix = ''] = process.argv.slice(2);
const dir = path.resolve(dirArg);

const env = (name, fallback) => {
  const value = process.env[prefix + name] ?? fallback;
  if (value === undefined || value === '') {
    console.error(`Missing ${prefix + name} in the environment.`);
    process.exit(1);
  }
  return value;
};

const bucket = env('S3_BUCKET', 'media');
const client = new S3Client({
  region: env('AWS_REGION'),
  endpoint: env('AWS_ENDPOINT_URL_S3'),
  credentials: {
    accessKeyId: env('AWS_ACCESS_KEY_ID'),
    secretAccessKey: env('AWS_SECRET_ACCESS_KEY'),
  },
  // Same two settings payload.config.ts needs for Neon Object Storage.
  forcePathStyle: true,
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});

const CONTENT_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};

const listKeys = async () => {
  const keys = [];
  let token;
  do {
    const page = await client.send(
      new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }),
    );
    for (const obj of page.Contents ?? []) keys.push({ key: obj.Key, size: obj.Size });
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return keys;
};

const walk = async (root, rel = '') => {
  const out = [];
  for (const entry of await readdir(path.join(root, rel), { withFileTypes: true })) {
    const child = path.posix.join(rel, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(root, child)));
    else if (entry.name !== '.DS_Store') out.push(child);
  }
  return out;
};

if (mode === 'download') {
  const keys = await listKeys();
  console.log(`Bucket "${bucket}": ${keys.length} objects`);
  let bytes = 0;
  for (const { key, size } of keys) {
    const target = path.join(dir, key);
    if (!target.startsWith(dir + path.sep)) throw new Error(`Unsafe key: ${key}`);
    const existing = await stat(target).catch(() => null);
    if (existing && existing.size === size) continue;
    await mkdir(path.dirname(target), { recursive: true });
    const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    await pipeline(res.Body, createWriteStream(target));
    bytes += size ?? 0;
  }
  const local = await walk(dir);
  console.log(`Downloaded ${(bytes / 1e6).toFixed(1)} MB. ${local.length} files now in ${dirArg}/`);
} else if (mode === 'upload') {
  const files = await walk(dir);
  const remote = new Map((await listKeys()).map((o) => [o.key, o.size]));
  let sent = 0;
  for (const key of files) {
    const body = await readFile(path.join(dir, key));
    if (remote.get(key) === body.length) continue;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: CONTENT_TYPES[path.extname(key).toLowerCase()] ?? 'application/octet-stream',
      }),
    );
    sent++;
  }
  const after = await listKeys();
  console.log(`Uploaded ${sent} files. Bucket "${bucket}" now holds ${after.length} objects (local: ${files.length}).`);
} else {
  console.error('Usage: node --env-file=.env scripts/media-bucket.mjs <download|upload> [dir] [ENV_PREFIX]');
  process.exit(1);
}
