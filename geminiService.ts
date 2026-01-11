import { GoogleGenAI } from "@google/genai";
import { PlayerType, ScoreLog } from "../types";

// Initialize with a fallback to prevent crash if env var is missing. 
// The actual API call will fail gracefully and use fallback messages.
const aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY || "dummy_key" });

// Fallback messages in case API is missing or fails
const FALLBACK_TAUNTS = [
  "這就是你的實力嗎？",
  "我閉著眼睛都能贏。",
  "太簡單了，沒挑戰性。",
  "再準一點吧！",
  "看好了，這才叫飛鏢。"
];

const FALLBACK_PRAISE = [
  "運氣不錯嘛。",
  "還不賴喔。",
  "這手感有點東西。",
  "令人印象深刻。",
  "看來我得認真點了。"
];

export const getAIBanter = async (
  lastScore: ScoreLog, 
  currentDiff: number, 
  isUserTurn: boolean
): Promise<string> => {
  // Check if we are using a dummy key before even trying
  if (!process.env.API_KEY || process.env.API_KEY === "dummy_key") {
     const list = lastScore.value * lastScore.multiplier > 40 ? FALLBACK_PRAISE : FALLBACK_TAUNTS;
     return list[Math.floor(Math.random() * list.length)];
  }

  try {
    const context = isUserTurn 
      ? `玩家剛射出一鏢，得了 ${lastScore.label} (${lastScore.value * lastScore.multiplier} 分)。`
      : `現在輪到你 (AI) 了。目前分數差距為 ${currentDiff} (正數代表玩家領先，負數代表 AI 領先)。`;

    const prompt = `
      你是一位在酒吧裡的飛鏢高手，個性有點傲慢但還算有風度。
      請針對目前的局勢，用一句簡短的「台灣繁體中文」口語做出反應。
      不要太刻薄，帶點競爭意味的垃圾話即可。最多 15 個字。
      ${context}
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        maxOutputTokens: 30,
        temperature: 0.8,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text ? response.text.trim() : "看我的。";
  } catch (error) {
    console.warn("Gemini API Error (using fallback):", error);
    const list = lastScore.value * lastScore.multiplier > 40 ? FALLBACK_PRAISE : FALLBACK_TAUNTS;
    return list[Math.floor(Math.random() * list.length)];
  }
};