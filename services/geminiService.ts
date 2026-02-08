
import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem, GroundingChunk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const fetchLatestNews = async (category: string): Promise<NewsItem[]> => {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `Encontre as 3 notícias mais recentes e relevantes em português do Brasil sobre o tema: "${category}". 
  Foque no setor farmacêutico, direitos dos farmacêuticos e legislação trabalhista. 
  Para cada notícia, preciso do título, um breve resumo de 2 frases e o link oficial.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              url: { type: Type.STRING },
              source: { type: Type.STRING }
            },
            required: ["title", "summary", "url", "source"]
          }
        }
      },
    });

    const text = response.text;
    if (!text) return [];

    const rawData = JSON.parse(text);
    
    return rawData.map((item: any, index: number) => ({
      id: `${Date.now()}-${index}`,
      title: item.title,
      summary: item.summary,
      url: item.url,
      source: item.source || 'Google News',
      date: new Date().toLocaleDateString('pt-BR'),
      category: category as any,
      status: 'pending'
    }));
  } catch (error) {
    console.error("Erro na busca de notícias:", error);
    return [];
  }
};

export const refineSummary = async (news: NewsItem): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Reescreva este resumo de notícia para um canal de Telegram. Use um tom profissional mas engajador, inclua emojis pertinentes e mantenha conciso.
  
  Título: ${news.title}
  Conteúdo original: ${news.summary}`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || news.summary;
  } catch (error) {
    return news.summary;
  }
};
