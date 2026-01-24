
import { GoogleGenAI, Type } from "@google/genai";
import { DiseaseAnalysis } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzePlantImage = async (base64Image: string): Promise<DiseaseAnalysis> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Analyze this leaf or plant image. Identify if there's a disease, nutrient deficiency, or pest. 
  If the plant is healthy, clearly state "Healthy" as the disease name.
  Provide a professional diagnosis including:
  1. Disease Name
  2. A unique Disease Code (e.g., PL-001)
  3. Reason/Cause of disease
  4. Solutions (Organic, Chemical, Prevention)
  5. Historical Context of the disease/pathogen.
  
  Strictly return valid JSON.`;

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

    if (!response.text) {
      throw new Error("Received empty response from AI model.");
    }

    return JSON.parse(response.text) as DiseaseAnalysis;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const chatWithBotanist = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: 'You are an expert Botanist and Plant Pathologist. Help the user diagnose and treat their plant problems. Be concise, scientific, and helpful. If you previously diagnosed a disease for them, use that context.',
      },
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Botanist Chat Error:", error);
    return "The botanist is currently unavailable due to a network error. Please try again in a moment.";
  }
};
