import { liveblocks } from '@/lib/liveblocks';
import { auth, currentUser } from '@clerk/nextjs/server';
import { ConvexHttpClient } from 'convex/browser';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: Request) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { room } = await request.json();

  const session = liveblocks.prepareSession(userId, {
    userInfo: {
      name: user.firstName || 'Anonymous',
      picture: user.imageUrl,
    },
  });

  if (room) {
    session.allow(room, session.FULL_ACCESS);
  }

  const { status, body } = await session.authorize();
  return new Response(body, { status });
}
