import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  console.warn(
    '⚠️ Warning: UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN is not defined in environment variables. ' +
    'Please set these variables in your deployment environment or local .env file.'
  );
}

export const redis = new Redis({
  url: url || '',
  token: token || '',
});
