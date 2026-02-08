
import React, { useState, useEffect } from 'react';
import { Send, Settings, Newspaper, Bell, Plus, RefreshCw, MessageCircle } from 'lucide-react';
import { NewsItem, TelegramConfig } from './types';
import { fetchLatestNews, refineSummary } from './services/geminiService';
import { sendToTelegram } from './services/telegram';
import NewsCard from './components/NewsCard';

const App: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [config, setConfig] = useState<TelegramConfig>(() => {
    const saved = localStorage.getItem('farma_news_config');
    return saved ? JSON.parse(saved) : { botToken: '', chatId: '' };
  });
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    localStorage.setItem('farma_news_config', JSON.stringify(config));
  }, [config]);

  const handleSearch = async (category: string) => {
    setLoading(true);
    try {
      const results = await fetchLatestNews(category);
      setNews(prev => [...results, ...prev]);
    } catch (error) {
      alert("Erro ao buscar notícias. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendToTelegram = async (id: string) => {
    const item = news.find(n => n.id === id);
    if (!item || !config.botToken || !config.chatId) {
      alert("Configure o Telegram antes de enviar!");
      setShowConfig(true);
      return;
    }

    setSendingId(id);
    try {
      const success = await sendToTelegram(config, item);
      setNews(prev => prev.map(n => n.id === id ? { ...n, status: success ? 'sent' : 'error' } : n));
    } catch (error) {
      setNews(prev => prev.map(n => n.id === id ? { ...n, status: 'error' } : n));
    } finally {
      setSendingId(null);
    }
  };

  const handleDelete = (id: string) => {
    setNews(prev => prev.filter(n => n.id !== id));
  };

  const handleRefine = async (id: string) => {
    setSendingId(id);
    try {
      const item = news.find(n => n.id === id);
      if (item) {
        const betterSummary = await refineSummary(item);
        setNews(prev => prev.map(n => n.id === id ? { ...n, summary: betterSummary } : n));
      }
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <Newspaper size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">FarmaNews Hub</h1>
              <p className="text-xs text-slate-500 font-medium">Curadoria de Notícias Setoriais</p>
            </div>
          </div>
          
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className={`p-2 rounded-full transition-colors ${showConfig ? 'bg-emerald-100 text-emerald-700' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Settings size={22} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-8">
        {/* Telegram Config Panel */}
        {showConfig && (
          <div className="mb-8 bg-white p-6 rounded-2xl shadow-lg border border-emerald-100 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-2 mb-6 text-emerald-700">
              <MessageCircle size={20} />
              <h2 className="font-bold text-lg">Configuração do Telegram</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Bot Token</label>
                <input 
                  type="password"
                  placeholder="Seu Token do BotFather"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  value={config.botToken}
                  onChange={e => setConfig({...config, botToken: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Chat ID do Canal</label>
                <input 
                  type="text"
                  placeholder="@nome_do_canal ou ID numérico"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  value={config.chatId}
                  onChange={e => setConfig({...config, chatId: e.target.value})}
                />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
              💡 Para enviar notícias ao seu canal, o seu bot deve ser administrador dele. O Chat ID geralmente começa com @ seguido do nome de usuário público do canal.
            </p>
          </div>
        )}

        {/* Action Bar */}
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-extrabold text-slate-800 mb-4">O que vamos publicar hoje?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { id: 'Farmácia', label: 'Setor Farmacêutico', icon: <Plus size={16} /> },
              { id: 'Direitos', label: 'Direitos Trabalhistas', icon: <Plus size={16} /> },
              { id: 'Carreira', label: 'Carreira & Concursos', icon: <Plus size={16} /> }
            ].map(cat => (
              <button
                key={cat.id}
                disabled={loading}
                onClick={() => handleSearch(cat.id)}
                className="flex items-center gap-2 px-5 py-3 bg-white border-2 border-slate-200 hover:border-emerald-500 hover:text-emerald-600 rounded-full font-bold text-slate-700 transition-all active:scale-95 disabled:opacity-50 shadow-sm"
              >
                {loading ? <RefreshCw className="animate-spin" size={16} /> : cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.length === 0 && !loading && (
            <div className="col-span-full py-20 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 rounded-full text-slate-400 mb-4">
                <Bell size={40} />
              </div>
              <h3 className="text-lg font-bold text-slate-600">Nenhuma notícia carregada</h3>
              <p className="text-slate-400">Clique nos botões acima para buscar as últimas novidades.</p>
            </div>
          )}

          {loading && (
             <div className="col-span-full py-20 text-center">
                <div className="flex justify-center mb-4">
                   <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
                </div>
                <h3 className="text-lg font-bold text-emerald-700">O Gemini está lendo o mundo para você...</h3>
                <p className="text-slate-500">Isso leva apenas alguns segundos.</p>
             </div>
          )}

          {news.map(item => (
            <NewsCard 
              key={item.id}
              news={item}
              onSend={handleSendToTelegram}
              onDelete={handleDelete}
              onRefine={handleRefine}
              isSending={sendingId === item.id}
            />
          ))}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t border-slate-200 pt-8 text-center text-slate-400 text-sm">
        <p>© 2024 FarmaNews Hub • Inteligência Artificial aplicada ao Setor Farmacêutico</p>
      </footer>
    </div>
  );
};

export default App;
