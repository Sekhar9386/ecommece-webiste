
import { GoogleGenAI, Type } from "@google/genai";
import { Product, SalesData, BillRecord } from "./types";

const DEFAULT_MODEL = "gemini-2.5-flash";

const getApiKey = (): string => {
  const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!key || key === "PLACEHOLDER_API_KEY") {
    throw new Error("Set a valid GEMINI_API_KEY in .env.local.");
  }
  return key;
};

const getAiClient = (): GoogleGenAI => new GoogleGenAI({ apiKey: getApiKey() });

const normalizeGeminiError = (error: unknown): Error => {
  const raw = error instanceof Error ? error.message : JSON.stringify(error);
  if (raw.includes("API key not valid")) {
    return new Error("Invalid Gemini API key. Update GEMINI_API_KEY in .env.local and restart dev server.");
  }
  return error instanceof Error ? error : new Error("AI service request failed.");
};

export const analyzeSalesTrend = async (data: SalesData[]): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Analyze these sales data points and provide a concise summary of the performance and one actionable recommendation for an e-commerce owner: ${JSON.stringify(data)}`,
      config: {
        systemInstruction: "You are a senior e-commerce business analyst. Be concise and data-driven.",
      }
    });
    return response.text || "Unable to generate analysis.";
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

export const chatWithGemini = async (history: { role: string, parts: { text: string }[] }[]) => {
  try {
    const ai = getAiClient();
    const chat = ai.chats.create({
      model: DEFAULT_MODEL,
      config: {
        systemInstruction: "You are 'EzMart AI', a helpful and professional e-commerce consultant assistant. You help users understand their dashboard, sales trends, inventory, and staff management. You are polite, concise, and focused on business growth.",
      }
    });
    
    const lastMessage = history[history.length - 1].parts[0].text;
    const response = await chat.sendMessage({ message: lastMessage });
    return response.text;
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

export const generateTimedReport = async (timeframe: 'day' | 'month' | 'year', stats: any, products: Product[]) => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Generate a professional ${timeframe}ly business report based on these stats: ${JSON.stringify(stats)} and products: ${JSON.stringify(products)}. Include a Executive Summary, Revenue Analysis, and Stock Optimization plan.`,
      config: {
        systemInstruction: "You are a high-level executive consultant. Provide a detailed, structured, and insightful report in Markdown format.",
      }
    });
    return response.text;
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

export const generateAnnualBillingSummary = async (billHistory: BillRecord[], totalSales: number) => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Generate a professional Annual Billing Summary Report based on this transaction history: ${JSON.stringify(billHistory)}. The total annual revenue recorded is $${totalSales}. Provide a high-level financial review, identifying key trends, average transaction values, and a forecast for the upcoming fiscal year.`,
      config: {
        systemInstruction: "You are a Chief Financial Officer. Provide a concise, professional, and insightful financial summary report in Markdown format.",
      }
    });
    return response.text;
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};

export const getSmartInventoryAdvice = async (products: Product[]): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Based on this inventory data, which products should I restock or promote? Data: ${JSON.stringify(products)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });
    try {
      const jsonStr = (response.text || '[]').trim();
      return JSON.parse(jsonStr);
    } catch {
      return ["Optimize low stock items", "Run promotions on slow-moving inventory"];
    }
  } catch (error) {
    throw normalizeGeminiError(error);
  }
};
