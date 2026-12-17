import { Redis } from '@upstash/redis';

// Vercel の Upstash 連携は KV_REST_API_* か UPSTASH_REDIS_REST_* のどちらかで入る
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;
export const ID_RE = /^[a-z0-9]{16,40}$/;
