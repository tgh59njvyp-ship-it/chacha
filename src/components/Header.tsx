import React from 'react';
import { 
  Bookmark, 
  PlusCircle, 
  Sparkles, 
  Download, 
  HelpCircle, 
  Search, 
  Tag, 
  Folder,
  Sliders,
  FileText
} from 'lucide-react';
import { CategoryType } from '../types';

interface HeaderProps {
  activeTab: 'library' | 'editor' | 'ai-generator' | 'guide';
  setActiveTab: (tab: 'library' | 'editor' | 'ai-generator' | 'guide') => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  favoritesOnly: boolean;
  setFavoritesOnly: (fav: boolean) => void;
  totalCount: number;
  favoriteCount: number;
  onOpenImportExport: () => void;
  onNewPrompt: () => void;
}

export const CATEGORIES: (CategoryType | 'すべて')[] = [
  'すべて',
  'キャラクター設定',
  '会話セリフ',
  'ロールプレイシナリオ',
  '画像プロンプト',
  'システムルール'
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  favoritesOnly,
  setFavoritesOnly,
  totalCount,
  favoriteCount,
  onOpenImportExport,
  onNewPrompt,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navbar Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between py-4 gap-4">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-pink-500 to-indigo-500 p-0.5 shadow-lg shadow-pink-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="text-xl font-black bg-gradient-to-r from-pink-400 to-indigo-300 bg-clip-text text-transparent">
                  Cha
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">
                  Chacha Prompt Vault
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  旧アニロール対応
                </span>
              </div>
              <p className="text-xs text-slate-400">
                チャチャ（アニロール）用 AIプロンプトの保管・一括管理・AI生成ツール
              </p>
            </div>
          </div>

          {/* Tab Navigation Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'library'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>プロンプト一覧</span>
              <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {totalCount}
              </span>
            </button>

            <button
              onClick={() => {
                onNewPrompt();
                setActiveTab('editor');
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'editor'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>新規作成</span>
            </button>

            <button
              onClick={() => setActiveTab('ai-generator')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'ai-generator'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/25'
                  : 'bg-slate-800/80 text-pink-300 hover:bg-slate-800 border border-pink-500/30'
              }`}
            >
              <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
              <span>AI自動生成</span>
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'guide'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>書き方ガイド</span>
            </button>

            <div className="h-6 w-[1px] bg-slate-800 mx-1 hidden sm:block" />

            <button
              onClick={onOpenImportExport}
              title="バックアップ・入出力"
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar Row (Visible when in Library Tab) */}
        {activeTab === 'library' && (
          <div className="py-3 border-t border-slate-800/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="タイトル、タグ、一人称、キーワードで検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 text-slate-100 text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  クリア
                </button>
              )}
            </div>

            {/* Category Filter Pills & Favorites Toggle */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              {/* Favorites filter toggle */}
              <button
                onClick={() => setFavoritesOnly(!favoritesOnly)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  favoritesOnly
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
                <span>お気に入り ({favoriteCount})</span>
              </button>

              <div className="h-4 w-[1px] bg-slate-800 mx-1" />

              {/* Categories */}
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>
        )}

      </div>
    </header>
  );
};
