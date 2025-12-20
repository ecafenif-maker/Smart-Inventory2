
import { GoogleGenAI } from "@google/genai";
import { db } from "../db";

export async function getBusinessInsights() {
  // Create instance right before API call to ensure latest API key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const products = db.getProducts();
  const sales = db.getSales();
  const balance = db.getBalances();
  
  // Explicitly tagging data with Naira symbols to guide the model
  const prompt = `
    Analyze the following Nigerian business state and provide 3 concise bullet points of advice. 
    NOTE: All values are in Nigerian Naira (₦).
    
    Current Inventory Status:
    ${JSON.stringify(products.map(p => ({ 
      name: p.name, 
      stock: p.stock, 
      min: p.minStock,
      value: `₦${p.price.toLocaleString()}`
    })))}

    Treasury & Cashflow:
    - Cash on Hand: ₦${balance.cash.toLocaleString()}
    - Bank Balance: ₦${balance.bank.toLocaleString()}
    - Total Liquidity: ₦${(balance.cash + balance.bank).toLocaleString()}

    Recent Performance:
    - Last 5 Sales: ${JSON.stringify(sales.slice(-5).map(s => ({
        item: s.productName,
        total: `₦${s.totalPrice.toLocaleString()}`,
        method: s.paymentMethod
      })))}
    
    Focus on:
    1. Stock-out risks for high-value items.
    2. Imprest levels (Is there enough Cash for small expenses?).
    3. Overall financial health in the context of the Naira.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
          systemInstruction: "You are an expert business advisor specializing in retail and treasury management in the Nigerian market. All financial values are in Nigerian Naira (₦). Provide actionable, brief advice using ₦ as the currency symbol. Be direct and professional.",
          temperature: 0.7,
      }
    });
    
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to AI advisor. Please check your network or API key.";
  }
}
