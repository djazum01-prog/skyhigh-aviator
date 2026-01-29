
import { GoogleGenAI, Type } from "@google/genai";
import { AIAdvice, HistoryItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIAdvice = async (history: HistoryItem[]): Promise<AIAdvice> => {
  // Return generic advice if history is empty to save tokens/quota
  if (history.length === 0) {
    return {
      riskLevel: 'Medium',
      strategy: 'Waiting for round history to provide specialized intelligence.',
      prediction: 'A standard flight sequence is likely.'
    };
  }

  const historyString = history.slice(0, 5).map(h => `${h.multiplier.toFixed(2)}x`).join(', ');
  
  const prompt = `Act as an expert Aviator game analyst. Based on recent history: [${historyString}], provide a short strategy tip.
  Return a JSON object with: 
  1. riskLevel: "Low", "Medium", or "High"
  2. strategy: A catchy 1-sentence piece of advice.
  3. prediction: A short prediction sentence about the next round.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING },
            strategy: { type: Type.STRING },
            prediction: { type: Type.STRING },
          },
          required: ["riskLevel", "strategy", "prediction"],
        }
      }
    });

    return JSON.parse(response.text.trim()) as AIAdvice;
  } catch (error: any) {
    // If we hit quota (429), return silent fallback instead of logging error to user
    if (error?.status === 429 || error?.error?.code === 429) {
      return {
        riskLevel: 'Low',
        strategy: 'Focus on 1.2x to 1.5x cashouts for safe bankroll growth.',
        prediction: 'Model is recalibrating. Play conservatively.'
      };
    }
    
    console.debug("AI Advice Fallback applied due to API error.");
    return {
      riskLevel: 'Medium',
      strategy: 'Stick to small consistent gains.',
      prediction: 'A moderate flight is expected soon.'
    };
  }
};
