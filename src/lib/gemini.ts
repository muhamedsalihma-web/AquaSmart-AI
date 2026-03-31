import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, IrrigationAdvice } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getIrrigationAdvice(data: SensorData[]): Promise<IrrigationAdvice> {
  const latest = data[data.length - 1];
  const history = data.slice(-10); // Last 10 readings

  const prompt = `
    Analyze the following soil sensor data and provide irrigation advice.
    Current Conditions:
    - Soil Moisture: ${latest.moisture}%
    - Temperature: ${latest.temperature}°C
    - Humidity: ${latest.humidity}%
    - Light: ${latest.light} Lux

    Recent History (last 10 readings):
    ${JSON.stringify(history)}

    Provide a recommendation on whether to water the crops now, wait, or if the soil is already saturated.
    Include a confidence score (0-1) and a brief reasoning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: {
              type: Type.STRING,
              enum: ["WATER_NOW", "WAIT", "SATURATED"],
              description: "The irrigation recommendation."
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence score from 0 to 1."
            },
            reasoning: {
              type: Type.STRING,
              description: "Brief explanation for the recommendation."
            },
            nextScheduledWatering: {
              type: Type.STRING,
              description: "Optional estimated time for next watering."
            }
          },
          required: ["recommendation", "confidence", "reasoning"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as IrrigationAdvice;
  } catch (error) {
    console.error("Error fetching AI advice:", error);
    return {
      recommendation: "WAIT",
      confidence: 0.5,
      reasoning: "AI services are currently unavailable. Please check manual sensors."
    };
  }
}
