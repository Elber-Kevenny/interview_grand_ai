import axios from "axios";

process.loadEnvFile(".env");

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-3.5-flash-lite:generateContent";
const API_URL = `${BASE}/${MODEL}?key=${process.env.GEMINI_API_KEY}`;

async function generateResponse(prompt: string): Promise<any> {
  try {
    const { data } = await axios.post(
      API_URL,
      {
        contents: [
          {
            role: "user",
            parts: [
              {
                text:
                  "Você é um assistente de ia que ajuda usuários a" +
                  "aprender programação e se prepararem para entrevistas técnias" +
                  "Forneça explicações claras com exemplos quando necessário",
              }],
          },
          {role: "user", parts: [{text: prompt}]}
        ],
      },
      {
        headers: {
          "x-goog-api-key": `${process.env.GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    return (
      data?.candidates?.[0].content?.parts?.[0].text ||
      "No response received from AI"
    );
  } catch (error: any) {
    console.log(`Erro no catch da api do gemini`);
    return {
      error: "Failed to fetch AI response",
      details: error.response?.data || error.message,
    };
  }
}

const prompt = "Em uma sentença me explique o Node.js";
const response = await generateResponse(prompt);
console.log("AI response: ", response);
