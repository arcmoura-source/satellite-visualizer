const ALLOWED_ORIGINS = [
  'https://sat-radar.web.app',
  'https://sat-radar.firebaseapp.com',
  'https://satellite-visualizer-2026.web.app',
  'https://satellite-visualizer-2026.firebaseapp.com',
];

function getCorsHeaders(origin: string | null): Record<string, string> {
  const isAllowed =
    !origin ||
    ALLOWED_ORIGINS.includes(origin) ||
    origin.endsWith('.vercel.app') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:');

  return {
    'Access-Control-Allow-Origin': isAllowed && origin ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

export async function OPTIONS(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.error('[api/chat] GEMINI_API_KEY is not configured in server environment');
    return Response.json(
      { error: 'AI service not configured on server' },
      { status: 503, headers: corsHeaders }
    );
  }

  let body: {
    systemPrompt?: string;
    contents?: Array<{ role: string; parts: Array<{ text: string }> }>;
  };

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'Invalid JSON request body' },
      { status: 400, headers: corsHeaders }
    );
  }

  if (!Array.isArray(body.contents) || body.contents.length === 0) {
    return Response.json(
      { error: 'Missing required field: contents' },
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    const geminiResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: body.contents.slice(-6),
          ...(body.systemPrompt
            ? { systemInstruction: { parts: [{ text: body.systemPrompt }] } }
            : {}),
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text().catch(() => '');
      console.error(`[api/chat] Gemini upstream error ${geminiResponse.status}: ${errorText.slice(0, 300)}`);
      return Response.json(
        { error: `Upstream AI error (${geminiResponse.status})` },
        { status: 502, headers: corsHeaders }
      );
    }

    const data = await geminiResponse.json();
    const text: string | null = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;

    return Response.json({ text }, { status: 200, headers: corsHeaders });
  } catch (err) {
    console.error('[api/chat] Unexpected error calling Gemini API:', err);
    return Response.json(
      { error: 'Failed to reach AI service' },
      { status: 500, headers: corsHeaders }
    );
  }
}
