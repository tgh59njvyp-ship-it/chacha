import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VariableReplacerBar } from './components/VariableReplacerBar';
import { PromptCard } from './components/PromptCard';
import { PromptDetailModal } from './components/PromptDetailModal';
import { PromptEditor } from './components/PromptEditor';
import { AIGeneratorModal } from './components/AIGeneratorModal';
import { AIRefineModal } from './components/AIRefineModal';
import { ImportExportModal } from './components/ImportExportModal';
import { GuideView } from './components/GuideView';
import { PromptItem, VariableReplaceMap } from './types';
import { INITIAL_PROMPTS } from './data/defaultPrompts';
import { PlusCircle, Sparkles, FolderOpen } from 'lucide-react';

const STORAGE_KEY = 'chacha_prompts_vault_v1';

export default function App() {
  // Load prompts from LocalStorage or initialize with default sample prompts
  const [prompts, setPrompts] = useState<PromptItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load prompts from storage', e);
    }
    return INITIAL_PROMPTS;
  });

  // Variable Replacement State
  const [replaceMap, setReplaceMap] = useState<VariableReplaceMap>({
    userName: '主人公',
    charName: 'アリス',
    settingName: '',
  });
  const [enableReplacement, setEnableReplacement] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('すべて');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Tab & Modal Navigation State
  const [activeTab, setActiveTab] = useState<'library' | 'editor' | 'ai-generator' | 'guide'>('library');
  const [selectedPromptDetail, setSelectedPromptDetail] = useState<PromptItem | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<Partial<PromptItem> | null>(null);
  const [refiningPrompt, setRefiningPrompt] = useState<PromptItem | null>(null);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
    } catch (e) {
      console.error('Failed to save prompts to storage', e);
    }
  }, [prompts]);

  // CRUD Handlers
  const handleToggleFavorite = (id: string) => {
    setPrompts(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
  };

  const handleSavePrompt = (savedPrompt: PromptItem) => {
    setPrompts(prev => {
      const exists = prev.some(p => p.id === savedPrompt.id);
      if (exists) {
        return prev.map(p => p.id === savedPrompt.id ? savedPrompt : p);
      } else {
        return [savedPrompt, ...prev];
      }
    });
    setEditingPrompt(null);
    setActiveTab('library');
  };

  const handleDuplicatePrompt = (promptToDup: PromptItem) => {
    const dup: PromptItem = {
      ...promptToDup,
      id: 'prompt-' + Date.now(),
      title: `${promptToDup.title} (コピー)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPrompts(prev => [dup, ...prev]);
  };

  const handleDeletePrompt = (id: string) => {
    setPrompts(prev => prev.filter(p => p.id !== id));
    if (selectedPromptDetail?.id === id) {
      setSelectedPromptDetail(null);
    }
  };

  const handleImportPrompts = (imported: PromptItem[], overwrite: boolean) => {
    if (overwrite) {
      setPrompts(imported);
    } else {
      setPrompts(prev => [...imported, ...prev]);
    }
  };

  const handleResetDefaults = () => {
    setPrompts(prev => [...INITIAL_PROMPTS, ...prev]);
  };

  // Filtered Prompt Calculation
  const filteredPrompts = prompts.filter(p => {
    if (favoritesOnly && !p.isFavorite) return false;
    if (selectedCategory !== 'すべて' && p.category !== selectedCategory) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchSummary = p.summary?.toLowerCase().includes(q);
      const matchContent = p.content.toLowerCase().includes(q);
      const matchTag = p.tags.some(t => t.toLowerCase().includes(q));
      const matchFirstPerson = p.firstPerson?.toLowerCase().includes(q);
      const matchSecondPerson = p.secondPerson?.toLowerCase().includes(q);

      return matchTitle || matchSummary || matchContent || matchTag || matchFirstPerson || matchSecondPerson;
    }

    return true;
  });

  const favoriteCount = prompts.filter(p => p.isFavorite).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-rose-500 selection:text-white">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        favoritesOnly={favoritesOnly}
        setFavoritesOnly={setFavoritesOnly}
        totalCount={prompts.length}
        favoriteCount={favoriteCount}
        onOpenImportExport={() => setIsImportExportOpen(true)}
        onNewPrompt={() => setEditingPrompt(null)}
      />

      {/* Variable Replacement Bar */}
      <VariableReplacerBar
        replaceMap={replaceMap}
        setReplaceMap={setReplaceMap}
        enableReplacement={enableReplacement}
        setEnableReplacement={setEnableReplacement}
      />

      {/* Main App Content Area */}
      <main className="flex-1 pb-16">
        
        {/* Tab 1: Library View */}
        {activeTab === 'library' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {filteredPrompts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPrompts.map(prompt => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    onToggleFavorite={handleToggleFavorite}
                    onSelectPrompt={(p) => setSelectedPromptDetail(p)}
                    onEditPrompt={(p) => {
                      setEditingPrompt(p);
                      setActiveTab('editor');
                    }}
                    onDuplicatePrompt={handleDuplicatePrompt}
                    onDeletePrompt={handleDeletePrompt}
                    onOpenAIRefine={(p) => setRefiningPrompt(p)}
                    onTagClick={(tag) => setSearchQuery(tag)}
                    replaceMap={replaceMap}
                    enableReplacement={enableReplacement}
                  />
                ))}
              </div>
            ) : (
              /* Empty Search / Prompt State */
              <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800/80 my-6 max-w-2xl mx-auto p-8">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <FolderOpen className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {searchQuery || favoritesOnly || selectedCategory !== 'すべて' 
                    ? '条件に一致するプロンプトが見つかりませんでした' 
                    : '保存されたプロンプトがありません'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-6">
                  {searchQuery || favoritesOnly || selectedCategory !== 'すべて'
                    ? '検索ワードやカテゴリフィルターを変更して再試行してください。'
                    : '新しいチャチャ（アニロール）プロンプトを作成するか、Gemini AIで自動生成してみましょう！'}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setEditingPrompt(null);
                      setActiveTab('editor');
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>手動で新規作成する</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('ai-generator')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 shadow-md"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Gemini AIで生成する</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Tab 2: Editor View */}
        {activeTab === 'editor' && (
          <PromptEditor
            initialPrompt={editingPrompt}
            onSave={handleSavePrompt}
            onCancel={() => {
              setEditingPrompt(null);
              setActiveTab('library');
            }}
            onOpenAIGenerator={() => setActiveTab('ai-generator')}
          />
        )}

        {/* Tab 3: AI Generator Tab View */}
        {activeTab === 'ai-generator' && (
          <AIGeneratorModal
            onClose={() => setActiveTab('library')}
            onSaveGeneratedPrompt={handleSavePrompt}
            onOpenInEditor={(partPrompt) => {
              setEditingPrompt(partPrompt);
              setActiveTab('editor');
            }}
          />
        )}

        {/* Tab 4: Writing Guide View */}
        {activeTab === 'guide' && (
          <GuideView />
        )}

      </main>

      {/* Modals */}
      {selectedPromptDetail && (
        <PromptDetailModal
          prompt={selectedPromptDetail}
          onClose={() => setSelectedPromptDetail(null)}
          onEdit={(p) => {
            setSelectedPromptDetail(null);
            setEditingPrompt(p);
            setActiveTab('editor');
          }}
          onToggleFavorite={handleToggleFavorite}
          onOpenAIRefine={(p) => setRefiningPrompt(p)}
          replaceMap={replaceMap}
          enableReplacement={enableReplacement}
        />
      )}

      {refiningPrompt && (
        <AIRefineModal
          prompt={refiningPrompt}
          onClose={() => setRefiningPrompt(null)}
          onApplyRefinement={handleSavePrompt}
        />
      )}

      {isImportExportOpen && (
        <ImportExportModal
          prompts={prompts}
          onClose={() => setIsImportExportOpen(false)}
          onImportPrompts={handleImportPrompts}
          onResetDefaults={handleResetDefaults}
        />
      )}

      {/* Subtle Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p>Chacha Prompt Vault — チャチャ（旧アニロール Aniroll）プロンプト管理アプリ</p>
      </footer>

    </div>
  );
}
