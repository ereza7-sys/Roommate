import { GoogleGenAI } from "@google/genai";
import { Message, Role } from "../types";

// Helper to convert base64 data to strict base64 string without data prefix
const cleanBase64 = (data: string) => {
  const parts = data.split(',');
  return parts.length > 1 ? parts[1] : data;
};

const getMimeType = (data: string) => {
  const match = data.match(/^data:([^;]+);base64,/);
  return match ? match[1] : "image/jpeg";
};

// --- Models ---
// Visual generation/editing: gemini-2.5-flash-image
// Chat/Reasoning: gemini-3-pro-preview

export const generateRoomRestyle = async (
  imageBase64: string,
  stylePrompt: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const mimeType = getMimeType(imageBase64);
  const cleanData = cleanBase64(imageBase64);

  // For image editing/variation, providing the image first as context is often more stable.
  const prompt = `Redesign this room in a ${stylePrompt} style. Maintain the original structural layout and perspective. High quality, photorealistic interior design render.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract image from response parts
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Design generation failed:", error);
    throw error;
  }
};

export const editRoomImage = async (
  imageBase64: string,
  userInstruction: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const mimeType = getMimeType(imageBase64);
  const cleanData = cleanBase64(imageBase64);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanData,
            },
          },
          {
            text: `Edit this image: ${userInstruction}. Maintain high photorealism.`,
          },
        ],
      },
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No edited image generated.");
  } catch (error) {
    console.error("Image edit failed:", error);
    throw error;
  }
};

export const chatWithDesignExpert = async (
  imageBase64: string | null,
  history: Message[],
  userMessage: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Construct the prompt with history
  const parts: any[] = [];
  
  if (imageBase64) {
    const mimeType = getMimeType(imageBase64);
    const cleanData = cleanBase64(imageBase64);
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: cleanData
      }
    });
  }

  // Add a system-like context to the prompt start
  let contextPrompt = "You are a world-class interior designer assisting a user with a room makeover app. ";
  contextPrompt += "If the user asks for shopping advice, provide specific types of items to look for. ";
  contextPrompt += "Keep answers concise, helpful, and friendly. ";
  
  let historyText = "";
  history.forEach(msg => {
    historyText += `${msg.role === Role.USER ? "User" : "Designer"}: ${msg.text}\n`;
  });

  parts.push({
    text: `${contextPrompt}\n\nChat History:\n${historyText}\nUser: ${userMessage}\nDesigner:`
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: parts
      },
      config: {
        thinkingConfig: { thinkingBudget: 1024 }
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Chat failed:", error);
    return "I'm having trouble connecting to the design studio right now. Please try again.";
  }
};