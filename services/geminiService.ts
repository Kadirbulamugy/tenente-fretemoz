import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Listing, ListingType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

/**
 * Enhances a simple description into a professional logistics format.
 */
export const enhanceDescription = async (text: string, type: ListingType): Promise<string> => {
  try {
    const prompt = `
      Você é um assistente de logística profissional.
      Reescreva a seguinte descrição curta para um anúncio de ${type === ListingType.CARGO ? 'carga para transporte' : 'camião disponível'}.
      Torne-a profissional, clara e concisa (máximo 2 frases). Mantenha o idioma Português.
      
      Texto original: "${text}"
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Erro ao melhorar descrição:", error);
    return text; // Fallback to original
  }
};

/**
 * Finds the best matching truck/cargo for a given listing.
 */
export const findSmartMatch = async (target: Listing, candidates: Listing[]): Promise<{ matchId: string | null, reason: string }> => {
  if (candidates.length === 0) return { matchId: null, reason: "Nenhum candidato disponível para análise." };

  const candidatesData = candidates.map(c => ({
    id: c.id,
    title: c.title,
    origin: c.origin,
    destination: c.destination,
    specs: c.specifications
  }));

  const targetTypeStr = target.type === ListingType.CARGO ? "Carga" : "Camião";
  const candidateTypeStr = target.type === ListingType.CARGO ? "Camiões Disponíveis" : "Cargas Disponíveis";

  const prompt = `
    Eu tenho um item de logística (${targetTypeStr}):
    Origem: ${target.origin}
    Destino: ${target.destination}
    Especificações: ${target.specifications}
    Descrição: ${target.description}

    Aqui está uma lista de ${candidateTypeStr} candidatos:
    ${JSON.stringify(candidatesData)}

    Analise e encontre a melhor correspondência lógica (rota compatível, capacidade compatível).
    Se houver uma boa correspondência, retorne o ID e uma razão curta em Português.
    Se nenhuma for compatível, retorne null no ID.
  `;

  // Define schema using the @google/genai Type enum
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      matchId: { type: Type.STRING, nullable: true },
      reason: { type: Type.STRING },
    },
    required: ["reason"],
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const json = JSON.parse(response.text || "{}");
    return {
      matchId: json.matchId || null,
      reason: json.reason || "Não foi possível analisar."
    };

  } catch (error) {
    console.error("Erro na correspondência inteligente:", error);
    return { matchId: null, reason: "Erro ao conectar com a IA." };
  }
};