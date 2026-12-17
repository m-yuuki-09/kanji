import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({
    sync: !!redis,
    ai: !!redis && !!process.env.ANTHROPIC_API_KEY,
  });
}
