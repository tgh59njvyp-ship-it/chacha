import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Wand2, 
  Check, 
  RefreshCw, 
  ArrowRight,
  ShieldCheck,
  Tag as TagIcon
} from 'lucide-react';
import { PromptItem } from '../types';

interface AIRefineModalProps {
  prompt: PromptItem | null;
  onClose: () => void;
  onApplyRefinement: (updatedPrompt: PromptItem) => void;
}

const PRESET_INSTRUCTIONS = [
  'Chacha（アニロール）形式 [Character("...")] タグ構造に整形する',
  '一人称・二人称・口調がブレないよう対話ルールを補強する',
  'キャラクターの会話例（サンプルセリフ）を増やす',
  '文字数を圧縮してプロンプト枠を節約する',
  '画像生成用の英語プロンプトタグを追加・更新する'
];

export const AIRefineModal: React.FC<AIRefineModalProps> = ({
  prompt,
  onClose,
  onApplyRefinement,
}) => {
  if (!prompt) return null;

  const [selectedPreset, setSelectedPreset] = useState(PRESET_INSTRUCTIONS[0]);
  const [customInstruction, setCustomInstruction] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [refinedData, setRefinedData] = useState<{
    refinedContent: string;
    explanation: string;
    suggestedTags?: string[];
  } | null>(null);

  const handleRefine = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const finalInstruction = customInstruction.trim() || selectedPreset;

    try {
      const response = await fetch('/api/gemini/refine-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText: prompt.content,
          instruction: finalInstruction,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '校正に失敗しました');
      }

      setRefinedData(data.result);
    } catch (err: any) {
      console.error('AI Refine Error:', err);
      setErrorMsg(err.message || 'Gemini AIによる校正に失敗しました。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!refinedData) return;

    const mergedTags = new Set([...prompt.tags, ...(refinedData.suggestedTags || [])]);

    const updated: PromptItem = {
      ...prompt,
      content: refinedData.refinedContent,
      tags: Array.from(mergedTags),
      updatedAt: new Date().toISOString(),
      version: (prompt.version || 0) + 1,
    };

    onApplyRefinement(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-pink-950/40 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md shadow-pink-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Gemini AI プロンプト校正・最適化</span>
                <span className="text-[10px] bg-pink-500/20 text-pink-300 border border-pink-500/30 px-2 py-0.5 rounded-full">
                  対象: {prompt.title}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                AIがブレにくく指示に従いやすいプロンプトへブラッシュアップします
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Preset Instruction Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              改善指示を選択するか自由入力してください:
            </label>

            <div className="flex flex-wrap gap-2">
              {PRESET_INSTRUCTIONS.map((instruction) => (
                <button
                  key={instruction}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(instruction);
                    setCustomInstruction('');
                  }}
                  className={`text-xs px-3 py-1.5 rounded-lg border text-left transition-colors ${
                    selectedPreset === instruction && !customInstruction
                      ? 'bg-pink-600 text-white border-pink-500 font-semibold'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  ✨ {instruction}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="または独自の修正指示を入力 (例: 語尾に『〜だゾ』を追加して会話例を3つ増やす)"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              className="w-full bg-slate-950 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-pink-500"
            />

            <button
              onClick={handleRefine}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-600 via-rose-600 to-indigo-600 hover:opacity-90 shadow-lg disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gemini AIがプロンプトを分析・校正中...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>校正を実行する</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-200 text-xs p-3 rounded-xl">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Side-by-Side Comparison if Refined */}
          {refinedData && (
            <div className="space-y-4 animate-fade-in border-t border-slate-800 pt-4">
              
              {/* Explanation Note */}
              <div className="bg-indigo-950/60 border border-indigo-800 p-3.5 rounded-xl text-xs text-indigo-200">
                <span className="font-bold block mb-1 flex items-center gap-1 text-indigo-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  主な改善内容:
                </span>
                <p>{refinedData.explanation}</p>
              </div>

              {/* Side by side comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Original */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                    変更前
                  </span>
                  <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {prompt.content}
                  </pre>
                </div>

                {/* Refined */}
                <div className="bg-slate-950 p-3.5 rounded-xl border border-pink-500/40">
                  <span className="text-[11px] font-bold text-pink-400 uppercase block mb-1">
                    校正後（Chacha最適化）
                  </span>
                  <pre className="text-xs text-pink-100 font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {refinedData.refinedContent}
                  </pre>
                </div>

              </div>

              {/* Apply Action */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800"
                >
                  破棄
                </button>
                <button
                  onClick={handleApply}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20"
                >
                  <Check className="w-4 h-4" />
                  <span>この校正結果を反映して保存</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
