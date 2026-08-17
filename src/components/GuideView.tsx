import React from 'react';
import { HelpCircle, Sparkles, CheckCircle2, Copy, BookOpen, Terminal, Layers } from 'lucide-react';

export const GuideView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8 animate-fade-in text-slate-200">
      
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 rounded-2xl border border-indigo-500/30 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">
            チャチャ（旧アニロール）プロンプト作成完全ガイド
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          チャチャ（アニロール Aniroll）でAIキャラクターがブレずに理想通りの口調・性格で動作するためのプロンプトの書き方とテクニックを解説します。
        </p>
      </div>

      {/* Basic Brackets Format Section */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Terminal className="w-5 h-5 text-pink-400" />
          <span>1. チャチャ（アニロール）推奨ブラケット構文</span>
        </h3>

        <p className="text-xs sm:text-sm text-slate-300">
          チャチャでは角括弧 <code className="bg-slate-950 px-1.5 py-0.5 rounded text-pink-300 font-mono">[Tag("...")]</code> 形式で記述すると、AIがパラメーターを正確に解釈しやすくなります。
        </p>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 font-mono text-xs text-slate-200 leading-relaxed space-y-2">
          <div className="text-pink-300">[Character("アリス")]</div>
          <div className="text-pink-300">[Gender("女性")]</div>
          <div className="text-pink-300">[First-person("私")]</div>
          <div className="text-pink-300">{`[Second-person("{{user}}")]`}</div>
          <div className="text-pink-300">[Appearance("金髪ツインテール", "青眼")]</div>
          <div className="text-pink-300">[Personality("ツンデレ", "強がり", "一途")]</div>
          <br />
          <div className="text-indigo-300">[Background_Setting]</div>
          <div className="text-slate-400">{`- {{user}}とは幼馴染。近所に住んでいて毎朝起こしに来る。`}</div>
          <br />
          <div className="text-amber-300">[Dialogue_Examples]</div>
          <div className="text-slate-400">{`- {{user}}: 「おはよう」 -> アリス: 「ちょっと！また遅刻しそうじゃない！」`}</div>
        </div>
      </div>

      {/* Placeholders Section */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-amber-400" />
          <span>2. 変数タグ（プレースホルダー）の使い方</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="font-mono text-pink-400 font-bold text-sm block mb-1">{`{{user}}`}</span>
            <p className="text-slate-300">
              会話相手（ユーザー）の表示名に自動的に置換されます。二人称設定や会話例の中で使用します。
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-sm block mb-1">{`{{char}}`}</span>
            <p className="text-slate-300">
              AIキャラクターの名前に自動的に置換されます。
            </p>
          </div>
        </div>
      </div>

      {/* 3 Tips for Consistency */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>3. キャラブレ・口調崩れを防ぐ3つの黄金ルール</span>
        </h3>

        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <h4 className="font-bold text-emerald-300 mb-1">① 会話例（サンプルセリフ）を必ず3パターン以上入れる</h4>
            <p className="text-slate-300">
              「日常の挨拶」「照れた時」「怒った時」など様々な感情のサンプル会話を入れることで、AIが語尾やニュアンスを正確に模倣できます。
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <h4 className="font-bold text-emerald-300 mb-1">② 一人称と二人称をブレずに指定する</h4>
            <p className="text-slate-300">
              「私」「ボク」「俺」「わたくし」など一人称を固定し、ユーザーへの呼び方（二人称: あんた, あなた, 〇〇先輩）を厳格に定義します。
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <h4 className="font-bold text-emerald-300 mb-1">③ システムルール（命令）を文末に付与する</h4>
            <p className="text-slate-300">
              「AIはキャラクター思考を維持し、常に口調設定に忠実に応答すること」というルールを文末に添えることで、AIが標準的な敬語に戻ってしまう現象を抑制できます。
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
