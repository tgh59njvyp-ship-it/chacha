import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Edit3, 
  Bookmark, 
  Sparkles, 
  Image as ImageIcon, 
  User, 
  MessageSquare, 
  FileText,
  Clock,
  Tag
} from 'lucide-react';
import { PromptItem, VariableReplaceMap } from '../types';

interface PromptDetailModalProps {
  prompt: PromptItem | null;
  onClose: () => void;
  onEdit: (prompt: PromptItem) => void;
  onToggleFavorite: (id: string) => void;
  onOpenAIRefine: (prompt: PromptItem) => void;
  replaceMap: VariableReplaceMap;
  enableReplacement: boolean;
}

export const PromptDetailModal: React.FC<PromptDetailModalProps> = ({
  prompt,
  onClose,
  onEdit,
  onToggleFavorite,
  onOpenAIRefine,
  replaceMap,
  enableReplacement,
}) => {
  if (!prompt) return null;

  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const processText = (text: string | undefined) => {
    if (!text) return '';
    if (!enableReplacement) return text;
    let res = text;
    if (replaceMap.userName) {
      res = res.replace(/\{\{user\}\}/g, replaceMap.userName);
    }
    if (replaceMap.charName) {
      res = res.replace(/\{\{char\}\}/g, replaceMap.charName);
    }
    return res;
  };

  const handleCopy = (text: string, sectionName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionName);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const charCount = prompt.content.length;
  // Simple token estimate for Japanese/English mixed text (~1 token per 2-3 characters)
  const estimatedTokens = Math.round(charCount / 2.5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-900/90 sticky top-0 z-10">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-medium">
                {prompt.category}
              </span>
              {prompt.tags.map(tag => (
                <span key={tag} className="text-xs text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  #{tag}
                </span>
              ))}
            </div>
            <h2 className="text-xl font-bold text-white mb-1">
              {prompt.title}
            </h2>
            {prompt.summary && (
              <p className="text-sm text-slate-300">
                {prompt.summary}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(prompt.id)}
              className="p-2 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
              title="お気に入り切り替え"
            >
              <Bookmark className={`w-5 h-5 ${prompt.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Scroll Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          
          {/* Status & Stats Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                文字数: <strong className="text-white">{charCount.toLocaleString()}</strong> 文字
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                想定トークン: <strong className="text-white">約 {estimatedTokens.toLocaleString()}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                更新日: {new Date(prompt.updatedAt).toLocaleDateString('ja-JP')}
              </span>
            </div>

            {enableReplacement && (
              <span className="text-indigo-300 font-medium bg-indigo-950/80 px-2.5 py-1 rounded-md border border-indigo-800/80">
                変数置換プレビュー表示中 ({`{{user}}`}: {replaceMap.userName || '未指定'}, {`{{char}}`}: {replaceMap.charName || '未指定'})
              </span>
            )}
          </div>

          {/* Character Parameters Table (if available) */}
          {(prompt.firstPerson || prompt.secondPerson || prompt.tone || prompt.personality || prompt.appearance) && (
            <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User className="w-4 h-4 text-pink-400" />
                キャラクター詳細設定パラメータ
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                {prompt.firstPerson && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block mb-0.5">一人称</span>
                    <span className="font-semibold text-pink-300">{processText(prompt.firstPerson)}</span>
                  </div>
                )}
                {prompt.secondPerson && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-xs text-slate-400 block mb-0.5">二人称</span>
                    <span className="font-semibold text-indigo-300">{processText(prompt.secondPerson)}</span>
                  </div>
                )}
                {prompt.tone && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 md:col-span-2">
                    <span className="text-xs text-slate-400 block mb-0.5">口調・語尾の特徴</span>
                    <span className="text-slate-200">{processText(prompt.tone)}</span>
                  </div>
                )}
                {prompt.personality && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 md:col-span-2">
                    <span className="text-xs text-slate-400 block mb-0.5">性格・特徴</span>
                    <span className="text-slate-200 whitespace-pre-wrap">{processText(prompt.personality)}</span>
                  </div>
                )}
                {prompt.appearance && (
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 md:col-span-2">
                    <span className="text-xs text-slate-400 block mb-0.5">外見・雰囲気</span>
                    <span className="text-slate-200 whitespace-pre-wrap">{processText(prompt.appearance)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dialogue Examples Section */}
          {prompt.dialogueExamples && (
            <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  会話例・サンプルセリフ
                </h3>
                <button
                  onClick={() => handleCopy(processText(prompt.dialogueExamples!), 'dialogue')}
                  className="text-xs text-indigo-300 hover:text-indigo-200 flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded border border-slate-700"
                >
                  {copiedSection === 'dialogue' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>会話例コピー</span>
                </button>
              </div>
              <pre className="bg-slate-900 text-slate-200 p-3 rounded-lg text-xs font-mono whitespace-pre-wrap border border-slate-800/80 leading-relaxed">
                {processText(prompt.dialogueExamples)}
              </pre>
            </div>
          )}

          {/* Full Prompt Content Section */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-rose-400" />
                プロンプト本文（Chacha/アニロールフォーマット）
              </h3>

              <button
                onClick={() => handleCopy(processText(prompt.content), 'content')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition-all"
              >
                {copiedSection === 'content' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>コピー完了!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>プロンプト全文をコピー</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs sm:text-sm font-mono whitespace-pre-wrap border border-slate-800 overflow-x-auto leading-relaxed max-h-[350px]">
                {processText(prompt.content)}
              </pre>
            </div>
          </div>

          {/* Image Generation Prompt (if available) */}
          {prompt.imagePrompt && (
            <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-400" />
                  画像生成用プロンプト (Image Tags)
                </h3>
                <button
                  onClick={() => handleCopy(prompt.imagePrompt!, 'image')}
                  className="text-xs text-emerald-300 hover:text-emerald-200 flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded border border-slate-700"
                >
                  {copiedSection === 'image' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>画像タグコピー</span>
                </button>
              </div>
              <p className="bg-slate-900 text-emerald-200 p-3 rounded-lg text-xs font-mono border border-slate-800">
                {prompt.imagePrompt}
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              onOpenAIRefine(prompt);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-pink-300 border border-pink-500/30 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span>Gemini AIでプロンプトを磨く</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(prompt);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>このプロンプトを編集</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
