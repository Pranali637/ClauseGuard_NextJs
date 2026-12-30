
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error(
    "Please define GEMINI_API_KEY in .env.local"
  );
}

const gemini = new GoogleGenAI({
  apiKey,
});

export const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

export default gemini;
