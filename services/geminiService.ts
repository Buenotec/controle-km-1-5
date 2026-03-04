import { GoogleGenAI } from "@google/genai";

export const analyzeFleetKMs = async (data: any) => {
  // Inicializa o cliente com a chave de ambiente configurada no Netlify
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analise estes dados de KM e sugira melhorias na eficiência da frota ou identifique anomalias (como KMs produtivo negativos ou excessivos): ${JSON.stringify(
        data
      )}`,
    });

    return response.text;
  } catch (error) {
    console.error("Erro na análise do Gemini:", error);
    return "Não foi possível realizar a análise automática no momento. Verifique se a API_KEY está correta no Netlify.";
  }
};

export const getArchitecturalAdvice = async (topic: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Como arquiteto de software sênior, explique de forma técnica e objetiva as melhores práticas para: ${topic} no contexto de um aplicativo mobile de logística e transporte.`,
      config: {
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingBudget: 1024 },
      },
    });

    return response.text;
  } catch (error) {
    console.error("Erro no conselho arquitetural:", error);
    return "Conselho indisponível no momento. Verifique a configuração da variável API_KEY.";
  }
};