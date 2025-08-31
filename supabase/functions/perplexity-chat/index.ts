/// <reference path="./deno.d.ts" />

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      }
    })
  }

  try {
    const apiKey = Deno.env.get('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')
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing PERPLEXITY_API_KEY' }), {
        status: 500,
        headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }
      })
    }

    const { messages, model = 'sonar', max_tokens, temperature, top_p, stream } = await req.json()

    const upstream = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens,
        temperature,
        top_p,
        ...(stream ? { stream: true } : {})
      })
    })

    if (!stream) {
      const data = await upstream.json()
      return new Response(JSON.stringify(data), {
        status: upstream.status,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        }
      })
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      }
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Function error', details: String(e) }), {
      status: 500,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }
    })
  }
})
