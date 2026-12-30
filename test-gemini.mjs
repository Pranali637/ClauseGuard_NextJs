
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

async function testGemini() {
  console.log("Testing model:", model);

  const start = Date.now();

  try {
    const response = await ai.models.generateContent({
      model,
      contents: "Reply with exactly: Gemini is working",
      config: {
        abortSignal: AbortSignal.timeout(30000),
      },
    });

    console.log("Response:", response.text);
    console.log(
      "Time:",
      (Date.now() - start) / 1000,
      "seconds"
    );
  } catch (error) {
    console.error("Gemini test failed:", error);
    console.log(
      "Time:",
      (Date.now() - start) / 1000,
      "seconds"
    );
  }
}

testGemini();
