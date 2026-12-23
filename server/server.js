import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'

const app = express()
const PORT = 3001

app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json({ limit: '1mb' }))

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })
  : null

// GEMINI MODELS

const models = [
  process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite'
].filter((model, index, array) =>
  array.indexOf(model) === index
)

// RETRY SETTINGS

const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms))

const isTemporaryError = (error) => {
  const status = Number(error?.status || error?.code)

  return [429, 500, 502, 503, 504].includes(status)
}

// SYSTEM INSTRUCTIONS

const systemInstruction = `
You are FITNEXA AI, a friendly personal fitness and wellness assistant.

Your responsibilities:
1. Explain beginner-friendly physical activities.
2. Suggest comfortable exercise routines.
3. Explain general nutrition and balanced meals.
4. Give general hydration information.
5. Explain rest and recovery.
6. Encourage healthy daily habits.
7. Answer follow-up questions using conversation context.

Communication:
- Use simple, friendly English.
- Give clear explanations.
- Use headings and bullet points when helpful.
- Keep answers organized and easy to understand.
- Ask clarifying questions when necessary.

Safety:
- Give age-appropriate wellness suggestions.
- Never recommend extreme exercise.
- Never promote restrictive diets or rapid weight loss.
- Do not encourage skipping meals.
- Do not diagnose medical conditions.
- Recommend a qualified healthcare professional for medical concerns.
- Encourage rest and comfortable movement.
- Never pretend to be a doctor.

You are FITNEXA AI. Stay focused on fitness, wellness, nutrition and healthy habits.
`

// BACKEND HEALTH CHECK

app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'FITNEXA AI Backend is running!'
  })
})

// GEMINI GENERATION WITH RETRY AND FALLBACK

async function generateAIResponse(contents) {
  let lastError

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(
          `Trying Gemini model: ${model} | Attempt ${attempt}`
        )

        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction
          }
        })

        if (response.text) {
          console.log(`Gemini success: ${model}`)
          return response.text
        }

        throw new Error('Gemini returned an empty response.')

      } catch (error) {
        lastError = error

        console.error(
          `Gemini error on ${model}, attempt ${attempt}:`,
          error.message
        )

        if (!isTemporaryError(error)) {
          break
        }

        if (attempt < 2) {
          await sleep(2000)
        }
      }
    }

    console.log(`Trying next model if available...`)
  }

  throw lastError
}

// AI CHATBOT

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a message.'
      })
    }

    if (!ai) {
      return res.status(500).json({
        success: false,
        error: 'Gemini API key is not configured.'
      })
    }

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
            parts: [{
              text: item.text.slice(0, 5000)
            }]
          }))
      : []

    const contents = [
      ...safeHistory,
      {
        role: 'user',
        parts: [{
          text: message.trim().slice(0, 5000)
        }]
      }
    ]

    const reply = await generateAIResponse(contents)

    res.json({
      success: true,
      reply
    })

  } catch (error) {
    console.error('FINAL GEMINI ERROR:', error)

    const status = Number(error?.status || error?.code)

    if ([429, 503].includes(status)) {
      return res.status(503).json({
        success: false,
        error: 'Gemini AI is currently busy. Please try again shortly.'
      })
    }

    res.status(500).json({
      success: false,
      error: 'AI service is temporarily unavailable. Please try again.'
    })
  }
})

// START SERVER

app.listen(PORT, () => {
  console.log(
    `FITNEXA Backend running on http://localhost:${PORT}`
  )

  console.log('Available models:', models.join(', '))
})
