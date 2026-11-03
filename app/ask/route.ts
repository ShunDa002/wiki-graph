import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const rawBase =
    process.env.INTERNAL_BACKEND_URL ||
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, '') ||
    'http://host.docker.internal:8001';

  const candidateBases = [rawBase];
  if (rawBase.includes('127.0.0.1') || rawBase.includes('localhost')) {
    candidateBases.push(
      rawBase
        .replace('127.0.0.1', 'host.docker.internal')
        .replace('localhost', 'host.docker.internal')
    );
  }

  try {
    const body = await req.json();

    let backendResponse: Response | null = null;
    let lastError: unknown = null;

    for (const base of candidateBases) {
      try {
        const backendUrl = `${base}/ask`;
        const res = await fetch(backendUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });
        backendResponse = res;
        break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!backendResponse) {
      throw lastError || new Error('Backend connection error');
    }

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      return new Response(errorText, {
        status: backendResponse.status,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    return new Response(backendResponse.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Backend connection error';
    return new Response(JSON.stringify({ message: msg }), {
      status: 502,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
