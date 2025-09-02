import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const requestId = crypto.randomUUID()
  console.log(`[${requestId}] Starting client analysis request`)

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      }
    })
  }

  try {
    // Parse request body
    let body
    try {
      body = await req.json()
    } catch (error) {
      console.error(`[${requestId}] Invalid JSON body:`, error)
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const { website_url } = body
    if (!website_url) {
      return new Response(JSON.stringify({ error: 'Website URL is required' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    console.log(`[${requestId}] Analyzing website: ${website_url}`)

    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Get OpenAI API key from settings
    const { data: settings, error: settingsError } = await supabase
      .from('app_be64c0e2f0_settings')
      .select('setting_value')
      .eq('setting_key', 'OPENAI_API_KEY')
      .single()

    if (settingsError || !settings) {
      console.error(`[${requestId}] OpenAI API key not found:`, settingsError)
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const openaiApiKey = settings.setting_value

    // Fetch website content
    console.log(`[${requestId}] Fetching website content`)
    let websiteContent = ''
    try {
      const websiteResponse = await fetch(website_url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; SEO-Manager/1.0)'
        }
      })
      
      if (websiteResponse.ok) {
        const html = await websiteResponse.text()
        // Extract text content from HTML (simple extraction)
        websiteContent = html
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .substring(0, 3000) // Limit content length
      }
    } catch (error) {
      console.warn(`[${requestId}] Could not fetch website content:`, error)
    }

    // Analyze with OpenAI
    console.log(`[${requestId}] Analyzing with OpenAI`)
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert business analyst. Analyze the provided website and extract key business information. Return your response as a JSON object with the following fields: company_name, industry, description, location, company_size, target_audience, main_competitors, business_goals. If information is not available, return null for that field.'
          },
          {
            role: 'user',
            content: `Analyze this website: ${website_url}\n\nWebsite content: ${websiteContent}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      })
    })

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text()
      console.error(`[${requestId}] OpenAI API error:`, errorText)
      return new Response(JSON.stringify({ error: 'Failed to analyze website with AI' }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      })
    }

    const openaiResult = await openaiResponse.json()
    console.log(`[${requestId}] OpenAI analysis completed`)

    let analysis = {}
    try {
      const content = openaiResult.choices[0].message.content
      analysis = JSON.parse(content)
    } catch (error) {
      console.error(`[${requestId}] Failed to parse OpenAI response:`, error)
      // Fallback analysis
      analysis = {
        company_name: new URL(website_url).hostname.replace('www.', '').split('.')[0],
        industry: null,
        description: null,
        location: null,
        company_size: null,
        target_audience: null,
        main_competitors: null,
        business_goals: null
      }
    }

    console.log(`[${requestId}] Analysis completed successfully`)
    return new Response(JSON.stringify(analysis), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })

  } catch (error) {
    console.error(`[${requestId}] Unexpected error:`, error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })
  }
})