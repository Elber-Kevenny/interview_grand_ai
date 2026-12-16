import axios from "axios";

process.loadEnvFile(".env");

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-3.5-flash-lite:generateContent";
const API_URL = `${BASE}/${MODEL}?key=${process.env.GEMINI_API_KEY}`;

export async function generateResponseWithSummary(
  prompt: string,
  learningProfile: string,
): Promise<any> {
  try {
    const requestData = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Você é um assistente de ia que ajuda usuários a
                    aprender programação. O usuario tem o seguinte perfil de aprendizado: "${learningProfile}". Com base nisso, responda a consulta
                    e atualize o perfil com um resumo de uma frase com pontos fortes e fracos. (responda com o formato JSON válido,
                    {
                      "response": "Sua resposta gerada por IA",
                      "updatedProfileSummary": "Updated profile summary",
                    }`,
            },
            { text: `User query: ${prompt}` },
          ],
        },
      ],
    };

    const response = await axios.post(API_URL, requestData, {
      headers: { "Content-Type": "application/json" },
    });
    const rawText = response?.data?.candidates?.[0]?.content?.parts?.[0]?.text || {};
    const cleanedJson = rawText.replace(/```json|```/g, "").trim();

    try {
      const parsedResponse = JSON.parse(cleanedJson);
      return {
        answer: parsedResponse.response || "No valid response received",
        updatedProfileSummary:
          parsedResponse.updatedProfileSummary || learningProfile,
      };
    } catch (error: any) {
      console.error("Invalid JSON format from API: ", cleanedJson);
      return { error: "Invalid JSON response", details: cleanedJson };
    }
  } catch (error: any) {
    console.log(`Erro no catch da api do gemini`);
    console.error("API error:", error.response?.data || error.message);
    return {
      error: "Failed to generate response",
      details: error.response?.data || error.message,
    };
  }
}
