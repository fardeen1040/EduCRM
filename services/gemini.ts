import { GoogleGenAI } from "@google/genai";
import { Lead, CallLog } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API_KEY is not defined.");
        return null;
    }
    return new GoogleGenAI({ apiKey });
}

export const generateCallScript = async (lead: Lead): Promise<string> => {
  const client = getClient();
  if (!client) return "Error: API Key missing.";

  try {
    const prompt = `
      Act as a professional and persuasive education consultant agent.
      Create a phone call script for a lead with the following details:
      - Student Name: ${lead.name}
      - Interested Course: ${lead.course}
      - Location/State: ${lead.state}
      - Current Status: ${lead.status}
      
      The script should be natural, engaging, and aim to move them to the next stage (Enrollment).
      Include a friendly opening, value proposition about the course, and a closing question.
      Keep it under 150 words.
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate script.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating script. Please check your connection.";
  }
};

export const summarizeCallHistory = async (logs: CallLog[], leadName: string): Promise<string> => {
    const client = getClient();
    if (!client) return "Error: API Key missing.";

    if (logs.length === 0) return "No calls recorded yet.";

    try {
        const historyText = logs.map(l => 
            `- ${new Date(l.timestamp).toLocaleDateString()}: ${l.outcome} (${l.notes})`
        ).join('\n');

        const prompt = `
            Summarize the call history for student ${leadName}.
            Here are the logs:
            ${historyText}

            Provide a 1-sentence summary of the relationship health and recommended next action.
        `;

        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || "Could not summarize history.";

    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Error analyzing history.";
    }
}
