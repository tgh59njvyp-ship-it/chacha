import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Wand2, 
  Check, 
  Save, 
  Edit3, 
  RefreshCw,
  Zap,
  Lightbulb
} from 'lucide-react';
import { PromptItem, GeneratedPromptResult } from '../types';

interface AIGeneratorModalProps {
  onClose: () => void;
  onSaveGeneratedPrompt: (prompt: PromptItem) => void;
  onOpenInEditor: (prompt: Partial<PromptItem>) => void;
}

const SAMPLE_IDEAS = [
  { label: 'ツンデレ生徒会長', idea: '学園で誰もが憧れる生徒会長。陰では主人公のことが好きで素直になれない', genre: '学園ロマンス', tone: 'ツンデレ・強がり', role: '生徒会長と一般生徒' },
  { label: '異世界ギルドの受付嬢', idea: '頼りになるギルドの看板娘。主人公の危険な冒険を心配しつつ笑顔で応援する', genre: 'ファンタジー', tone: '丁寧で親しみやすい', role: '受付嬢と新米冒険者' },
  { label: '近未来ハッカーお姉さん', idea: '不愛想だが面倒見の良いサイバーパンク街の凄腕ハッカー', genre: 'SF / サイバーパンク', tone: 'クール・面倒見が良い', role: '相棒・頼れるお姉さん' },
  { label: 'ヤンデレ幼馴染', idea: '主人公の世話を焼きすぎる幼馴染。主人公が他の女子と話すと束縛が強くなる', genre: '現代・サスペンス', tone: 'おっとり・重め', role: '幼馴染' }
];

export const AIGeneratorModal: React.FC<AIGeneratorModalProps> = ({
  onClose,
  onSaveGeneratedPrompt,
  onOpenInEditor,
}) => {
  const [idea, setIdea] = useState('');
  const [genre, setGenre] = useState('学園');
  const [tone, setTone] = useState('ツンデレ');
  const [targetRole, setTargetRole] = useState('幼馴染');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<GeneratedPromptResult | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) {
      alert('キャラクターのアイデアを入力してください。');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/gemini/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea,
          genre,
          tone,
          targetRole,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'プロンプト生成に失敗しました');
      }

      setGeneratedResult(data.prompt);
    } catch (err: any) {
      console.error('AI Generator Error:', err);
      setErrorMsg(err.message || 'AI生成中にエラーが発生しました。時間を置いて再試行してください。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyPreset = (preset: typeof SAMPLE_IDEAS[0]) => {
    setIdea(preset.idea);
    setGenre(preset.genre);
    setTone(preset.tone);
    setTargetRole(preset.role);
  };

  const handleSaveDirect = () => {
    if (!generatedResult) return;
    const newPrompt: PromptItem = {
      id: 'ai-prompt-' + Date.now(),
      title: generatedResult.title || 'AI生成キャラクター',
      summary: generatedResult.summary || '',
      category: generatedResult.category || 'キャラクター設定',
      tags: generatedResult.tags || ['AI生成', genre],
      firstPerson: generatedResult.firstPerson || '',
      secondPerson: generatedResult.secondPerson || '',
      tone: generatedResult.tone || '',
      personality: generatedResult.personality || '',
      appearance: generatedResult.appearance || '',
      dialogueExamples: generatedResult.dialogueExamples || '',
      content: generatedResult.content || '',
      imagePrompt: generatedResult.imagePrompt || '',
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    };

    onSaveGeneratedPrompt(newPrompt);
  };

  const handleEditDirect = () => {
    if (!generatedResult) return;
    onOpenInEditor({
      title: generatedResult.title,
      summary: generatedResult.summary,
      category: generatedResult.category || 'キャラクター設定',
      tags: generatedResult.tags || ['AI生成', genre],
      firstPerson: generatedResult.firstPerson,
      secondPerson: generatedResult.secondPerson,
      tone: generatedResult.tone,
      personality: generatedResult.personality,
      appearance: generatedResult.appearance,
      dialogueExamples: generatedResult.dialogueExamples,
      content: generatedResult.content,
      imagePrompt: generatedResult.imagePrompt,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-pink-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Gemini AI キャラクタープロンプト自動生成</span>
                <span className="text-[10px] bg-pink-500/20 text-pink-300 border border-pink-500/30 px-2 py-0.5 rounded-full">
                  Chacha (アニロール) 最適化
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                アイデアを入力するだけで、Chacha仕様のAIプロンプトを自動作成します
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
          
          {/* Quick Idea Presets */}
          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-2 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              クイックアイデア例（クリックで自動入力）:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_IDEAS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="text-xs bg-slate-950 hover:bg-slate-800 text-indigo-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:border-indigo-500/40 transition-colors"
                >
                  ✨ {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                キャラクターのアイデア・コンセプト <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="例: 素直になれない金髪ツインテールの幼馴染。毎朝主人公を起こしにきて文句を言いながらお弁当を渡す。"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                className="w-full bg-slate-900 text-white text-xs sm:text-sm p-3 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">ジャンル・世界観</label>
                <input
                  type="text"
                  placeholder="例: 学園, ファンタジー, SF"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">口調・雰囲気</label>
                <input
                  type="text"
                  placeholder="例: ツンデレ, クール, 丁寧語"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">あなたとの関係性</label>
                <input
                  type="text"
                  placeholder="例: 幼馴染, 師匠と弟子"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 shadow-lg shadow-purple-600/20 disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gemini AIがChachaプロンプトを構築中...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Gemini AIでプロンプトを生成する</span>
                </>
              )}
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-800 text-rose-200 text-xs p-3 rounded-xl">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Generated Result Preview */}
          {generatedResult && (
            <div className="bg-slate-950 p-5 rounded-2xl border border-purple-500/40 space-y-4 animate-fade-in shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider block">
                    AI生成完了プレビュー
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {generatedResult.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs bg-purple-950 text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-800">
                    一人称: {generatedResult.firstPerson || '未指定'}
                  </span>
                  <span className="text-xs bg-pink-950 text-pink-300 px-2.5 py-0.5 rounded-full border border-pink-800">
                    二人称: {generatedResult.secondPerson || '未指定'}
                  </span>
                </div>
              </div>

              {generatedResult.summary && (
                <p className="text-xs text-slate-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  {generatedResult.summary}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">生成されたプロンプト本文:</label>
                <pre className="bg-slate-900 text-slate-100 text-xs font-mono p-3.5 rounded-xl border border-slate-800 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {generatedResult.content}
                </pre>
              </div>

              {generatedResult.imagePrompt && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">画像生成用タグ:</label>
                  <p className="bg-slate-900 text-emerald-300 text-xs font-mono p-2.5 rounded-lg border border-slate-800">
                    {generatedResult.imagePrompt}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  onClick={handleEditDirect}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>エディタで調整してから保存</span>
                </button>

                <button
                  onClick={handleSaveDirect}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>このままマイプロンプトに保存</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
