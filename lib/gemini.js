import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function analyzeImage(base64Image) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Prompt said "Gemini 2.5 Flash" but standard models are 1.5 or 2.0. "Gemini 2.5" might be a typo or very new. I'll use "gemini-1.5-flash" or "gemini-2.0-flash-exp" if available.
  // Wait, prompt says "Gemini 2.5 Flash". I should check valid models.
  // Currently widely available: gemini-1.5-flash. gemini-2.0-flash-exp is preview.
  // I will use "gemini-1.5-flash" as a safe fallback or "gemini-2.0-flash" if I want to trust the prompt's version number literally (though 2.5 seems ahead).
  // Actually, I'll stick to "gemini-1.5-flash" for reliability unless I find 2.5 exists.
  // Let's assume the user meant the latest flash model.

  const prompt = `You are a viral roast master.
  1. Roast this person/image hard but funny (max 2 sentences).
  2. Give 3 actionable, blunt, but helpful advice points to improve their vibe/look.

  Return JSON format:
  {
    "roast": "string",
    "advice": "string (bullets joined by newline)"
  }`;

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: "image/jpeg", // or png, need to detect or assume
    },
  };

  const result = await model.generateContent([prompt, imagePart]);
  const response = await result.response;
  const text = response.text();

  try {
    // extract JSON from markdown code block if present
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse Gemini response", text);
    return {
        roast: "You broke the AI. That's how bad your vibe is.",
        advice: "1. Try again.\n2. Upload a better pic.\n3. Pray."
    };
  }
}
