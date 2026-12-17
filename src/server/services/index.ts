import axios from "axios";

process.loadEnvFile(".env");

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-3.5-flash-lite:generateContent";
const API_URL = `${BASE}/${MODEL}?key=${process.env.GEMINI_API_KEY}`;

export async function generateResponseWithSummary(
  prompt: string,
  learningProfile: string,
  feedback: string,
): Promise<any> {
  const words = [
    { explique: "Você deve dar uma explicação detalhada" },
    { codigo: "retorne um exemplo de código no formateo JSON" },
    { pratica: "mostre exemplos de como aplicar esse conceito na vida real" },
  ];
  try {
    const requestData = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Você é um assistente de ia que ajuda usuários a
                    aprender programação. O usuario tem o seguinte perfil de aprendizado: "${learningProfile}". 
                    Com base nisso, responda a consulta
                    e atualize o perfil com pontos fracos e fortes do
                    usuário, por categoria, por exemplo: "fraco em funções", "forte node.js". Quando o usuário enviar uma consulta
                    analise o perfil de aprendizado: '${learningProfile}' para sugerir áreas de melhoria e exibir um feedback com base 
                    nas respostas anteriores de IA e no feedback anterior: '${feedback}'. Se no prompt do usuario conter uma ou mais dessas chaves: '${words}'
                    voce adpta sua resposta com base na orientação do valor que a chave de '${JSON.stringify(words)}' contém. 
                    O perfil do usuário deve refletir seu progresso, destacando as áreas que ele se destaca ou precisa de mais estudo.
                    (responda com o formato JSON válido),
                    {
                      "response": "Sua resposta gerada por IA",
                      "updatedProfileSummary": "Updated profile summary",
                      "feedback": "updated feedback",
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
    const rawText =
      response?.data?.candidates?.[0]?.content?.parts?.[0]?.text || {};
    const cleanedJson = rawText.replace(/```json|```/g, "").trim();

    try {
      const parsedResponse = JSON.parse(cleanedJson);
      return {
        answer: parsedResponse.response || "No valid response received",
        updatedProfileSummary:
          parsedResponse.updatedProfileSummary || learningProfile,
        feedback: parsedResponse.feedback || "No feedback",
      };
    } catch (error: any) {
      console.error("Invalid JSON format from API: ", cleanedJson);
      return { error: "Invalid JSON response", details: cleanedJson };
    }
  } catch (error: any) {
    console.log(`Error in the Gemini API catch block.`);
    console.error("API error:", error.response?.data || error.message);
    return {
      error: "Failed to generate response",
      details: error.response?.data || error.message,
    };
  }
}
