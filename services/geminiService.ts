import { GoogleGenAI, Type } from "@google/genai";
import { DiseaseAnalysis } from "../types.ts";

const getApiKey = () => {
  try {
    return (window as any).process?.env?.API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : "");
  } catch (e) {
    return "";
  }
};

export const analyzePlantImage = async (base64Image: string): Promise<DiseaseAnalysis> => {
  const key = getApiKey();
  if (!key) {
    throw new Error("API Key not found. Please ensure it is set in your environment.");
  }

  const ai = new GoogleGenAI({ apiKey: key });
  
  const prompt = `Analyze this leaf image. If healthy, name it "Healthy". 
  Otherwise, provide the disease name, code, reason, solution (organic, chemical, prevention), and history.
  Return valid JSON only.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          { text: prompt }
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plantName: { type: Type.STRING },
            diseaseName: { type: Type.STRING },
            diseaseCode: { type: Type.STRING },
            confidence: { type: Type.STRING },
            reason: { type: Type.STRING },
            solution: {
              type: Type.OBJECT,
              properties: {
                organic: { type: Type.ARRAY, items: { type: Type.STRING } },
                chemical: { type: Type.ARRAY, items: { type: Type.STRING } },
                prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['organic', 'chemical', 'prevention']
            },
            history: { type: Type.STRING },
          },
          required: ['plantName', 'diseaseName', 'diseaseCode', 'confidence', 'reason', 'solution', 'history'],
        },
      },
    });

    if (!response.text) throw new Error("Empty AI response");
    return JSON.parse(response.text) as DiseaseAnalysis;
  } catch (error) {
    console.error("Diagnosis failed:", error);
    throw error;
  }
};

export const chatWithBotanist = async (history: any[], newMessage: string) => {
  const key = getApiKey();
  if (!key) return "System key not found.";

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: 'You are an expert Botanist. Help diagnose plant diseases based on history and provide advice.',
      },
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "No response received.";
  } catch (error) {
    return "The botanist is busy tending to the greenhouse. Please try again soon.";
  }
};