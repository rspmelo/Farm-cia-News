
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  date: string;
  source: string;
  category: 'Farmácia' | 'Direitos' | 'Carreira';
  status: 'pending' | 'sent' | 'error';
}

export interface TelegramConfig {
  botToken: string;
  chatId: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}
