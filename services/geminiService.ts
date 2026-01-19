import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

// Initialize Gemini AI
// NOTE: API Key is assumed to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const suggestCategory = async (description: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Categorize this transaction description: "${description}". 
            Return ONLY one of the following exact category names: 
            Food & Dining, Transportation, Housing, Utilities, Entertainment, Healthcare, Shopping, Personal Care, Education, Travel, Investments, Other.
            If unsure, return "Other".`,
        });
        return response.text?.trim() || "Other";
    } catch (error) {
        return "Other";
    }
}