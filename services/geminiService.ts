
import { GoogleGenAI, Type } from "@google/genai";
import { DiseaseAnalysis } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzePlantImage = async (base64Image: string): Promise<DiseaseAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Analyze this leaf/plant image. Identify if there's a disease. If healthy, state it. 
  Provide the result in the following JSON format strictly. 
  If multiple issues, focus on the most prominent one.`;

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
          diseaseCode: { type: Type.STRING, description: 'Unique scientific or catalog code for the disease' },
          confidence: { type: Type.STRING, description: 'Percentage like 95%' },
          reason: { type: Type.STRING, description: 'Detailed reason/pathogen for the disease' },
          solution: {
            type: Type.OBJECT,
            properties: {
              organic: { type: Type.ARRAY, items: { type: Type.STRING } },
              chemical: { type: Type.ARRAY, items: { type: Type.STRING } },
              prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['organic', 'chemical', 'prevention']
          },
          history: { type: Type.STRING, description: 'Short history/origin of this disease' },
        },
        required: ['plantName', 'diseaseName', 'diseaseCode', 'confidence', 'reason', 'solution', 'history'],
      },
    },
  });

  return JSON.parse(response.text || "{}") as DiseaseAnalysis;
};

export const chatWithBotanist = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: 'You are an expert Botanist and Plant Pathologist. Help the user diagnose and treat their plant problems. Be concise, scientific, and helpful.',
    },
  });

  // Since the Chat object doesn't have a history setter in the same way, we'll use generateContent with history context or manage the messages ourselves.
  // Standard chat implementation:
  const response = await chat.sendMessage({ message: newMessage });
  return response.text;
};
