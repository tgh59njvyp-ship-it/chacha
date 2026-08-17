import React, { useState } from 'react';
import { 
  Bookmark, 
  Copy, 
  Check, 
  Eye, 
  Edit3, 
  CopyCheck, 
  Trash2, 
  Image as ImageIcon, 
  Sparkles,
  MessageSquare,
  User,
  Wand2
} from 'lucide-react';
import { PromptItem, VariableReplaceMap } from '../types';

interface PromptCardProps {
  prompt: PromptItem;
  onToggleFavorite: (id: string) => void;
  onSelectPrompt: (prompt: PromptItem) => void;
  onEditPrompt: (prompt: PromptItem) => void;
  onDuplicatePrompt: (prompt: PromptItem) => void;
  onDeletePrompt: (id: string) => void;
  onOpenAIRefine: (prompt: PromptItem) => void;
  onTagClick: (tag: string) => void;
  replaceMap: VariableReplaceMap;
  enableReplacement: boolean;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  onToggleFavorite,
  onSelectPrompt,
  onEditPrompt,
  onDuplicatePrompt,
  onDeletePrompt,
  onOpenAIRefine,
  onTagClick,
  replaceMap,
  enableReplacement,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);

  // Apply variable replacement if enabled
  const getProcessedText = (text: string) => {
    if (!enableReplacement || !text) return text;
    let res = text;
    if (replaceMap.userName) {
      res = res.replace(/\{\{user\}\}/g, replaceMap.userName);
    }
    if (replaceMap.charName) {
      res = res.replace(/\{\{char\}\}/g, replaceMap.charName);
    }
    return res;
  };

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = getProcessedText(prompt.content);
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyImagePrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!prompt.imagePrompt) return;
    navigator.clipboard.writeText(prompt.imagePrompt);
    setCopiedImg(true);
    setTimeout(() => setCopiedImg(false), 2000);
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'キャラクター設定':
        return 'bg-pink-500/10 text-pink-300 border-pink-500/30';
      case '会話セリフ':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'ロールプレイシナリオ':
        return 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30';
      case '画像プロンプト':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'システムルール':
        return 'bg-purple-500/10 text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div 
      onClick={() => onSelectPrompt(prompt)}
      className="group bg-slate-900 rounded-xl border border-slate-800/80 hover:border-slate-700 p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden"
    >
      {/* Background Subtle Gradient Glow on Hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${getCategoryColor(prompt.category)}`}>
              {prompt.category}
            </span>
            {enableReplacement && (
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800/60 px-2 py-0.5 rounded font-mono">
                置換可
              </span>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(prompt.id);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
            title="お気に入り切り替え"
          >
            <Bookmark 
              className={`w-4 h-4 ${prompt.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} 
            />
          </button>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-100 group-hover:text-pink-300 transition-colors line-clamp-2 mb-1.5">
          {prompt.title}
        </h3>

        {/* Summary */}
        {prompt.summary && (
          <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">
            {prompt.summary}
          </p>
        )}

        {/* First Person / Second Person Quick Chips */}
        {(prompt.firstPerson || prompt.secondPerson || prompt.tone) && (
          <div className="flex items-center gap-2 flex-wrap mb-3 text-[11px] bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
            {prompt.firstPerson && (
              <span className="text-slate-300 flex items-center gap-1">
                <User className="w-3 h-3 text-pink-400" />
                一人称: <span className="font-semibold text-white">{prompt.firstPerson}</span>
              </span>
            )}
            {prompt.secondPerson && (
              <span className="text-slate-300 flex items-center gap-1">
                二人称: <span className="font-semibold text-white">{prompt.secondPerson}</span>
              </span>
            )}
            {prompt.tone && (
              <span className="text-slate-400 truncate max-w-[180px] hidden sm:inline" title={prompt.tone}>
                ({prompt.tone})
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap mb-4">
            {prompt.tags.map((tag) => (
              <span
                key={tag}
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag);
                }}
                className="text-[11px] text-slate-400 hover:text-indigo-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 hover:border-indigo-500/40 transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Action Row */}
      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-2">
        {/* One-Tap Copy Main Prompt */}
        <button
          onClick={handleCopyPrompt}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-gradient-to-r from-indigo-600 to-rose-600 text-white hover:from-indigo-500 hover:to-rose-500'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>コピー完了!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>プロンプトコピー</span>
            </>
          )}
        </button>

        {/* Secondary Action Icons */}
        <div className="flex items-center gap-1">
          {/* AI Polish/Refine Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenAIRefine(prompt);
            }}
            title="AI校正・最適化"
            className="p-1.5 text-slate-400 hover:text-pink-300 hover:bg-slate-800 rounded-md transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>

          {/* Image Prompt Copy (if present) */}
          {prompt.imagePrompt && (
            <button
              onClick={handleCopyImagePrompt}
              title={copiedImg ? '画像タグコピー完了!' : '画像プロンプトコピー'}
              className={`p-1.5 rounded-md transition-colors ${
                copiedImg ? 'text-emerald-400 bg-emerald-950' : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-800'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
          )}

          {/* View Detail Modal */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectPrompt(prompt);
            }}
            title="詳細を見る"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {/* Edit */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEditPrompt(prompt);
            }}
            title="編集"
            className="p-1.5 text-slate-400 hover:text-indigo-300 hover:bg-slate-800 rounded-md transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          {/* Duplicate */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDuplicatePrompt(prompt);
            }}
            title="複製"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          >
            <CopyCheck className="w-3.5 h-3.5" />
          </button>

          {/* Delete */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('このプロンプトを削除しますか？')) {
                onDeletePrompt(prompt.id);
              }
            }}
            title="削除"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
