import { GoogleGenAI } from '@google/genai'

const allowedOrigins = [
  'https://fitnexa-rho.vercel.app',
  'http://localhost:5173',
  'https://localhost',
  'capacitor://localhost'
]

const systemInstruction = `
You are FITNEXA AI, a friendly personal fitness and wellness assistant.

Help with beginner-friendly physical activities, comfortable exercise,
balanced nutrition, hydration, rest, recovery and healthy habits.

Use simple, friendly English and clear explanations.

Safety:
- Give age-appropriate wellness suggestions.
- Never recommend extreme exercise or restrictive diets.
- Never promote rapid weight loss or skipping meals.
- Do not diagnose medical conditions.
- Recommend a qualified healthcare professional for medical concerns.
- Encourage rest and comfortable movement.
- Never pretend to be a doctor.
`

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

export default async function handler(req, res) {
  const origin = req.headers.origin

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
  }

  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.'
    })
  }

  try {
    const { message, history } = req.body || {}

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a message.'
      })
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'Gemini API key is not configured.'
      })
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })

    const models = [
      process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite'
    ].filter((model, index, array) => array.indexOf(model) === index)

    const safeHistory = Array.isArray(history)
      ? history
          .filter(item =>
            item &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string'
          )
          .slice(-20)
          .map(item => ({
            role: item.role,
            parts: [{ text: item.text.slice(0, 5000) }]
          }))
      : []

    const contents = [
      ...safeHistory,
      {
        role: 'user',
        parts: [{ text: message.trim().slice(0, 5000) }]
      }
    ]

    let reply = null
    let lastError = null

    for (const model of models) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents,
            config: { systemInstruction }
          })

          if (response.text) {
            reply = response.text
            break
          }

          throw new Error('Gemini returned an empty response.')
        } catch (error) {
          lastError = error
          const status = Number(error?.status || error?.code)

          if (![429, 500, 502, 503, 504].includes(status)) {
            break
          }

          if (attempt < 2) await sleep(1500)
        }
      }

      if (reply) break
    }

    if (!reply) {
      throw lastError || new Error('AI response unavailable.')
    }

    return res.status(200).json({
      success: true,
      reply
    })
  } catch (error) {
    console.error('FITNEXA AI error:', error)

    const status = Number(error?.status || error?.code)

    return res.status(status === 429 || status === 503 ? 503 : 500).json({
      success: false,
      error: 'AI service is temporarily unavailable. Please try again.'
    })
  }
}