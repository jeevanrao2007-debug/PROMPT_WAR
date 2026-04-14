import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = 'gemini-2.5-flash'

async function retryGenerate(model, prompt, retries = 2) {
  try {
    return await model.generateContent(prompt)
  } catch (e) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return retryGenerate(model, prompt, retries - 1)
    }
    throw e
  }
}

export async function generateAIInsight(data) {
  try {
    if (!GEMINI_API_KEY) {
      console.error('Gemini API Error: Missing VITE_GEMINI_API_KEY')
      return 'Crowd conditions are stable but should be monitored closely.'
    }

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })

    const prompt = `
You are a crowd management assistant.

Data:
Gate A: ${data.gateA}
Food Court: ${data.foodCourt}
Seating: ${data.seating}

Give:
- short risk analysis
- one recommendation

Keep it under 2 lines.
`

    const result = await retryGenerate(model, prompt)
    const text = result?.response?.text?.()

    if (!text) {
      return 'Crowd conditions are stable but should be monitored closely.'
    }

    return text
  } catch (e) {
    console.error('Gemini API Error:', e)
    return 'Crowd levels are rising. Consider redirecting users to less congested areas for better flow.'
  }
}
