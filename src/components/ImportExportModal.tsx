import React, { useRef, useState } from 'react';
import { 
  Download, 
  Upload, 
  X, 
  FileJson, 
  FileText, 
  RotateCcw, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import { PromptItem } from '../types';

interface ImportExportModalProps {
  prompts: PromptItem[];
  onClose: () => void;
  onImportPrompts: (imported: PromptItem[], overwrite: boolean) => void;
  onResetDefaults: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  prompts,
  onClose,
  onImportPrompts,
  onResetDefaults,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(prompts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `chacha_prompts_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export Markdown
  const handleExportMarkdown = () => {
    let md = `# Chacha (旧アニロール) プロンプトVault エクスポート\n\n`;
    md += `出力日時: ${new Date().toLocaleString('ja-JP')}\n`;
    md += `総件数: ${prompts.length}件\n\n---\n\n`;

    prompts.forEach((p, idx) => {
      md += `## ${idx + 1}. ${p.title}\n`;
      md += `- **カテゴリ**: ${p.category}\n`;
      if (p.summary) md += `- **概要**: ${p.summary}\n`;
      if (p.tags.length > 0) md += `- **タグ**: ${p.tags.map(t => `#${t}`).join(' ')}\n`;
      if (p.firstPerson) md += `- **一人称**: ${p.firstPerson}\n`;
      if (p.secondPerson) md += `- **二人称**: ${p.secondPerson}\n`;
      md += `\n\`\`\`text\n${p.content}\n\`\`\`\n\n`;
      if (p.imagePrompt) {
        md += `**画像生成タグ:** \`${p.imagePrompt}\`\n\n`;
      }
      md += `---\n\n`;
    });

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `chacha_prompts_${new Date().toISOString().slice(0,10)}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!Array.isArray(json)) {
          throw new Error('JSONデータが配列ではありません。');
        }

        // Simple validation
        const validItems: PromptItem[] = json.map((item: any, idx) => ({
          id: item.id || `imported-${Date.now()}-${idx}`,
          title: item.title || '無題プロンプト',
          summary: item.summary || '',
          category: item.category || 'キャラクター設定',
          tags: Array.isArray(item.tags) ? item.tags : [],
          firstPerson: item.firstPerson || '',
          secondPerson: item.secondPerson || '',
          tone: item.tone || '',
          personality: item.personality || '',
          appearance: item.appearance || '',
          dialogueExamples: item.dialogueExamples || '',
          content: item.content || '',
          imagePrompt: item.imagePrompt || '',
          isFavorite: !!item.isFavorite,
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || new Date().toISOString(),
          version: item.version || 1,
        }));

        onImportPrompts(validItems, false);
        setImportStatus(`${validItems.length}件のプロンプトを正常にインポートしました！`);
        setImportError(null);
      } catch (err: any) {
        console.error('Import parse error:', err);
        setImportError(`インポート失敗: ${err.message || '正しいJSON形式ではありません。'}`);
        setImportStatus(null);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Download className="w-5 h-5 text-indigo-400" />
            <span>データ管理・入出力</span>
          </h2>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-slate-200">
          
          {/* Export Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              エクスポート（保存データ出力）
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportJSON}
                className="flex items-center justify-center gap-2 p-3 bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
              >
                <FileJson className="w-4 h-4 text-indigo-400" />
                <span>JSONバックアップ (.json)</span>
              </button>

              <button
                onClick={handleExportMarkdown}
                className="flex items-center justify-center gap-2 p-3 bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
              >
                <FileText className="w-4 h-4 text-pink-400" />
                <span>Markdown出力 (.md)</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              インポート（バックアップ復元）
            </h3>

            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 p-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>JSONバックアップファイルを選択して読み込み</span>
            </button>

            {importStatus && (
              <p className="text-xs text-emerald-400 bg-emerald-950/80 p-2.5 rounded-lg border border-emerald-800 flex items-center gap-1.5">
                <Check className="w-4 h-4" /> {importStatus}
              </p>
            )}

            {importError && (
              <p className="text-xs text-rose-400 bg-rose-950/80 p-2.5 rounded-lg border border-rose-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> {importError}
              </p>
            )}
          </div>

          {/* Reset Defaults Section */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              サンプルプロンプトの再読み込み
            </h3>
            <button
              onClick={() => {
                if (confirm('初期サンプルプロンプトを追加しますか？（現在のプロンプトは保持されます）')) {
                  onResetDefaults();
                  onClose();
                }
              }}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>公式サンプルプロンプトをリストに追加する</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700"
          >
            閉じる
          </button>
        </div>

      </div>
    </div>
  );
};
