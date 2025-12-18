
import { GoogleGenAI } from "@google/genai";
import { db } from "../db";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getBusinessInsights() {
  const products = db.getProducts();
  const sales = db.getSales();
  const balance = db.getBalances();
  
  const prompt = `
    Analyze the following business state and provide 3 concise bullet points of advice:
    
    Products: ${JSON.stringify(products.map(p => ({ name: p.name, stock: p.stock, min: p.minStock })))}
    Recent Sales: ${JSON.stringify(sales.slice(-5))}
    Financial Balances: Cash: ${balance.cash}, Bank: ${balance.bank}
    
    Format the output as a simple list of advice. Focus on stock warnings or financial health.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
          systemInstruction: "You are an expert business advisor specializing in retail and inventory management. Provide actionable, brief advice.",
          temperature: 0.7,
      }
    });
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to AI advisor. Please check your API key.";
  }
}
