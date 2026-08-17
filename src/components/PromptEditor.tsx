import React, { useState, useEffect } from 'react';
import { 
  Save, 
  X, 
  Wand2, 
  Sparkles, 
  Plus, 
  Tag as TagIcon, 
  User, 
  MessageSquare, 
  FileText, 
  Image as ImageIcon,
  Check,
  RotateCcw
} from 'lucide-react';
import { PromptItem, CategoryType } from '../types';
import { CATEGORIES } from './Header';

interface PromptEditorProps {
  initialPrompt: Partial<PromptItem> | null;
  onSave: (prompt: PromptItem) => void;
  onCancel: () => void;
  onOpenAIGenerator: () => void;
}

const POPULAR_TAGS = [
  'ツンデレ', '学園', '幼馴染', 'ファンタジー', 'お姉さん', 'クーデレ', 
  '妹', '先輩', '魔法使い', 'メイド', '現代', 'ロールプレイ', 'テンプレート'
];

export const PromptEditor: React.FC<PromptEditorProps> = ({
  initialPrompt,
  onSave,
  onCancel,
  onOpenAIGenerator,
}) => {
  const [title, setTitle] = useState(initialPrompt?.title || '');
  const [summary, setSummary] = useState(initialPrompt?.summary || '');
  const [category, setCategory] = useState<CategoryType>(initialPrompt?.category || 'キャラクター設定');
  const [tags, setTags] = useState<string[]>(initialPrompt?.tags || []);
  const [tagInput, setTagInput] = useState('');

  const [firstPerson, setFirstPerson] = useState(initialPrompt?.firstPerson || '');
  const [secondPerson, setSecondPerson] = useState(initialPrompt?.secondPerson || '');
  const [tone, setTone] = useState(initialPrompt?.tone || '');
  const [personality, setPersonality] = useState(initialPrompt?.personality || '');
  const [appearance, setAppearance] = useState(initialPrompt?.appearance || '');
  const [dialogueExamples, setDialogueExamples] = useState(initialPrompt?.dialogueExamples || '');

  const [content, setContent] = useState(initialPrompt?.content || '');
  const [imagePrompt, setImagePrompt] = useState(initialPrompt?.imagePrompt || '');
  const [isFavorite, setIsFavorite] = useState(initialPrompt?.isFavorite || false);

  useEffect(() => {
    if (initialPrompt) {
      setTitle(initialPrompt.title || '');
      setSummary(initialPrompt.summary || '');
      setCategory(initialPrompt.category || 'キャラクター設定');
      setTags(initialPrompt.tags || []);
      setFirstPerson(initialPrompt.firstPerson || '');
      setSecondPerson(initialPrompt.secondPerson || '');
      setTone(initialPrompt.tone || '');
      setPersonality(initialPrompt.personality || '');
      setAppearance(initialPrompt.appearance || '');
      setDialogueExamples(initialPrompt.dialogueExamples || '');
      setContent(initialPrompt.content || '');
      setImagePrompt(initialPrompt.imagePrompt || '');
      setIsFavorite(initialPrompt.isFavorite || false);
    }
  }, [initialPrompt]);

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim().replace(/^#/, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Auto-generate Chacha [Character("...")] format content from individual form fields
  const handleGenerateChachaFormat = () => {
    const charName = title ? title.replace(/（.*）|\(.*\)|\s.*$/g, '') : 'キャラクター名';
    
    let generated = `[Character("${charName}")]\n`;
    if (firstPerson) generated += `[First-person("${firstPerson}")]\n`;
    if (secondPerson) generated += `[Second-person("${secondPerson}")]\n`;
    if (tone) generated += `[Tone("${tone}")]\n`;
    if (appearance) generated += `[Appearance("${appearance}")]\n`;
    if (personality) generated += `[Personality("${personality}")]\n`;
    
    generated += `\n[Background_Setting]\n`;
    if (summary) {
      generated += `- 概要: ${summary}\n`;
    } else {
      generated += `- {{user}}との関係性や背景設定を記述します。\n`;
    }

    if (dialogueExamples) {
      generated += `\n[Dialogue_Examples]\n${dialogueExamples}\n`;
    }

    generated += `\n[System_Rules]\n`;
    generated += `1. 一人称「${firstPerson || '私'}」、二人称「${secondPerson || 'あなた'}」の口調を常に維持すること。\n`;
    generated += `2. キャラクター崩れを防ぎ、常に設定に忠実な応答を行うこと。`;

    setContent(generated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('タイトルを入力してください。');
      return;
    }
    if (!content.trim()) {
      alert('プロンプト本文を入力してください。');
      return;
    }

    const newPromptItem: PromptItem = {
      id: initialPrompt?.id || 'prompt-' + Date.now(),
      title: title.trim(),
      summary: summary.trim(),
      category,
      tags,
      firstPerson: firstPerson.trim(),
      secondPerson: secondPerson.trim(),
      tone: tone.trim(),
      personality: personality.trim(),
      appearance: appearance.trim(),
      dialogueExamples: dialogueExamples.trim(),
      content: content.trim(),
      imagePrompt: imagePrompt.trim(),
      isFavorite,
      createdAt: initialPrompt?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: (initialPrompt?.version || 0) + 1,
    };

    onSave(newPromptItem);
  };

  const charCount = content.length;
  const tokenEst = Math.round(charCount / 2.5);

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 animate-fade-in">
      
      {/* Editor Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span>{initialPrompt?.id ? 'プロンプト編集' : '新規プロンプト作成'}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            チャチャ（旧アニロール）用のプロンプトを作成・保存します
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAIGenerator}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow hover:opacity-90 transition-opacity"
          >
            <Sparkles className="w-4 h-4" />
            <span>Gemini AIでアイデアから自動生成</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Basic Information Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2">
            基本情報
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                タイトル・キャラクター名 <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                placeholder="例: ツンデレ幼馴染・アリス"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 text-white text-sm px-3.5 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                カテゴリ <span className="text-rose-400">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full bg-slate-950 text-white text-sm px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              >
                {CATEGORIES.filter(c => c !== 'すべて').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Summary */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                概要・一言メモ
              </label>
              <input
                type="text"
                placeholder="例: 学園のアイドルだが主人公の前では素直になれない幼馴染"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full bg-slate-950 text-white text-sm px-3.5 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Tags */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                タグ
              </label>
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                {tags.map(tag => (
                  <span key={tag} className="text-xs bg-slate-950 text-indigo-300 border border-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    #{tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-rose-400 ml-1">×</button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="タグを入力してEnter..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag(tagInput);
                    }
                  }}
                  className="flex-1 bg-slate-950 text-white text-xs px-3 py-1.5 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddTag(tagInput)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  追加
                </button>
              </div>

              {/* Popular Tags Quick Suggestions */}
              <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                <span className="text-[11px] text-slate-500">おすすめタグ:</span>
                {POPULAR_TAGS.map(ptag => (
                  <button
                    key={ptag}
                    type="button"
                    onClick={() => handleAddTag(ptag)}
                    className="text-[11px] text-slate-400 hover:text-white bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800/80 hover:border-indigo-500/50"
                  >
                    +{ptag}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Character Detail Parameters Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <User className="w-4 h-4 text-pink-400" />
              <span>Chacha（アニロール）設定パラメーター</span>
            </h3>

            <button
              type="button"
              onClick={handleGenerateChachaFormat}
              className="flex items-center gap-1 text-xs text-pink-300 hover:text-pink-200 bg-pink-950/60 hover:bg-pink-900/60 px-3 py-1.5 rounded-lg border border-pink-800/60 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>入力値からフォーマット本文を生成</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">一人称</label>
              <input
                type="text"
                placeholder="例: 私, ボク, 俺"
                value={firstPerson}
                onChange={(e) => setFirstPerson(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">二人称</label>
              <input
                type="text"
                placeholder="例: あなた, {{user}}, 君"
                value={secondPerson}
                onChange={(e) => setSecondPerson(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">口調・語尾の特徴</label>
              <input
                type="text"
                placeholder="例: 〜よ / 〜じゃない！ / 〜かしら？"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">性格・特徴</label>
              <textarea
                rows={3}
                placeholder="例: ツンデレで素直になれない。主人公の前では強がるが本当は大好きな一途な性格。"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs p-3 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">外見・雰囲気</label>
              <textarea
                rows={3}
                placeholder="例: 金髪ツインテール、青い瞳、小柄で可愛らしい容姿。"
                value={appearance}
                onChange={(e) => setAppearance(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs p-3 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1">会話例・サンプルセリフ</label>
              <textarea
                rows={3}
                placeholder={`「ちょっと{{user}}！また遅刻しそうになってるじゃない！」\n「べ、別にアンタのためにお弁当作ってきたわけじゃないんだからね！」`}
                value={dialogueExamples}
                onChange={(e) => setDialogueExamples(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs p-3 font-mono rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Full Prompt Content Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-400" />
              <span>プロンプト本文（Chacha/アニロール形式） <span className="text-rose-400">*</span></span>
            </h3>

            <div className="text-xs text-slate-400">
              文字数: <strong className="text-white">{charCount.toLocaleString()}</strong> | 
              想定トークン: <strong className="text-white">約 {tokenEst.toLocaleString()}</strong>
            </div>
          </div>

          <textarea
            rows={12}
            placeholder={`[Character("アリス")]\n[Gender("女性")]\n[First-person("私")]\n[Second-person("{{user}}")]\n...\n\n[Background_Setting]\n...`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-slate-950 text-slate-100 text-xs sm:text-sm font-mono p-4 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500 leading-relaxed"
            required
          />
        </div>

        {/* Image Generation Prompt Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
            <ImageIcon className="w-4 h-4 text-emerald-400" />
            <span>画像生成用プロンプト (任意)</span>
          </h3>
          <input
            type="text"
            placeholder="例: 1girl, blonde hair, twin tails, blue eyes, high school uniform, tsundere expression"
            value={imagePrompt}
            onChange={(e) => setImagePrompt(e.target.value)}
            className="w-full bg-slate-950 text-emerald-300 text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            キャンセル
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 shadow-lg shadow-indigo-600/20 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>プロンプトを保存する</span>
          </button>
        </div>

      </form>
    </div>
  );
};
