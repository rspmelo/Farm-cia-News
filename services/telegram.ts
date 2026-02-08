
import { TelegramConfig, NewsItem } from '../types';

export const sendToTelegram = async (config: TelegramConfig, news: NewsItem): Promise<boolean> => {
  const { botToken, chatId } = config;
  if (!botToken || !chatId) {
    throw new Error('Configurações do Telegram ausentes.');
  }

  const message = `
🔔 *${news.title}*

${news.summary}

📌 *Fonte:* ${news.source}
📂 *Categoria:* #${news.category.replace(' ', '')}

🔗 [Leia a notícia completa](${news.url})
  `.trim();

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
        disable_web_page_preview: false,
      }),
    });

    const data = await response.json();
    return data.ok;
  } catch (error) {
    console.error('Erro ao enviar para o Telegram:', error);
    return false;
  }
};
