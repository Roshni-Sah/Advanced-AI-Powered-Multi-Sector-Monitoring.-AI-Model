import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = "AIzaSyBDn06twasxDxd-ZUJPjPkbB-X1o0ARPTw";
  return new GoogleGenAI({ apiKey });
};

const withRetry = async <T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isRateLimit = error?.message?.includes('429') || error?.status === 'RESOURCE_EXHAUSTED' || error?.message?.includes('quota');
      if (isRateLimit && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        console.warn(`AI Rate limit hit. Retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
};

export const chatWithAI = async (message: string, history: any[] = []) => {
  const ai = getAI();
  if (!ai) return "SENTRIX AI is currently offline. Please configure the GEMINI_API_KEY in settings.";
  
  try {
    return await withRetry(async () => {
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are SENTRIX AI, the central intelligence for a multi-sector monitoring system. You provide concise, professional, and tactical information about defence, industry, and campus security.",
        },
      });

      const response = await chat.sendMessage({ message });
      return response.text;
    });
  } catch (error) {
    console.error("AI Chat failed:", error);
    return "SENTRIX AI is experiencing high traffic. Please try again in a moment.";
  }
};

export const generateSystemReport = async (sector: string, context: string) => {
  const ai = getAI();
  if (!ai) return null;

  try {
    return await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a detailed, professional, and tactical system report for the ${sector} sector. 
        Context: ${context}
        The report should be in a formal audit format with sections like:
        - EXECUTIVE SUMMARY
        - CORE METRICS ANALYSIS
        - SECURITY & SAFETY LOGS
        - OPERATIONAL RECOMMENDATIONS
        Use a technical, authoritative tone.`,
      });
      return response.text;
    });
  } catch (error) {
    console.error("AI Report generation failed:", error);
    return null; // Fallback to local report generation in component
  }
};

export const generateVeoVideo = async (imageBuffer: string, prompt: string) => {
  const ai = getAI();
  if (!ai) throw new Error("SENTRIX AI is offline. Please configure the GEMINI_API_KEY.");
  
  return await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt || 'Animate this scene with cinematic motion',
    image: {
      imageBytes: imageBuffer,
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });
};

export const pollVeoOperation = async (operation: any) => {
  const ai = getAI();
  if (!ai) throw new Error("SENTRIX AI is offline.");
  
  let currentOp = operation;
  while (!currentOp.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    currentOp = await ai.operations.getVideosOperation({ operation: currentOp });
  }
  return currentOp;
};

export const fetchVeoVideo = async (downloadLink: string) => {
  const apiKey = "AIzaSyBDn06twasxDxd-ZUJPjPkbB-X1o0ARPTw";
  
  const response = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': apiKey,
    },
  });
  
  if (!response.ok) throw new Error("Failed to fetch video");
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const getMapsInfo = async (query: string, location?: { latitude: number, longitude: number }) => {
  const ai = getAI();
  if (!ai) return { text: "Maps intelligence is offline.", chunks: [] };
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: location ? {
        retrievalConfig: {
          latLng: location
        }
      } : undefined
    },
  });

  return {
    text: response.text,
    chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
