
import React from 'react';
import { NewsItem } from '../types';
import { Share2, ExternalLink, Trash2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface NewsCardProps {
  news: NewsItem;
  onSend: (id: string) => void;
  onDelete: (id: string) => void;
  onRefine: (id: string) => void;
  isSending: boolean;
}

const NewsCard: React.FC<NewsCardProps> = ({ news, onSend, onDelete, onRefine, isSending }) => {
  const statusColors = {
    pending: 'bg-white border-slate-200',
    sent: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
  };

  return (
    <div className={`p-5 rounded-xl border-2 transition-all duration-300 shadow-sm hover:shadow-md ${statusColors[news.status]}`}>
      <div className="flex justify-between items-start mb-3">
        <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded uppercase tracking-wider">
          {news.category}
        </span>
        <span className="text-slate-400 text-xs">{news.date}</span>
      </div>

      <h3 className="text-lg font-bold text-slate-800 mb-2 leading-tight">
        {news.title}
      </h3>
      
      <p className="text-slate-600 text-sm mb-4 line-clamp-3">
        {news.summary}
      </p>

      <div className="flex items-center gap-2 mb-4 text-xs text-slate-500">
        <ExternalLink size={14} />
        <a href={news.url} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 hover:underline truncate">
          {news.source}
        </a>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-slate-100 gap-2">
        <div className="flex gap-2">
           <button 
            onClick={() => onRefine(news.id)}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            title="Refinar resumo com IA"
          >
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => onDelete(news.id)}
            className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
            title="Remover"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <button
          disabled={isSending || news.status === 'sent'}
          onClick={() => onSend(news.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
            news.status === 'sent' 
              ? 'bg-green-600 text-white cursor-default' 
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg active:scale-95 disabled:opacity-50'
          }`}
        >
          {isSending ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
          ) : news.status === 'sent' ? (
            <CheckCircle size={18} />
          ) : (
            <Share2 size={18} />
          )}
          {news.status === 'sent' ? 'Enviado' : 'Enviar ao Telegram'}
        </button>
      </div>

      {news.status === 'error' && (
        <div className="mt-3 flex items-center gap-2 text-red-600 text-xs font-medium">
          <AlertCircle size={14} />
          Erro ao enviar. Verifique o Bot Token e Chat ID.
        </div>
      )}
    </div>
  );
};

export default NewsCard;
