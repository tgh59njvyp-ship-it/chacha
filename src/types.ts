export type CategoryType = 
  | 'キャラクター設定' 
  | '会話セリフ' 
  | 'ロールプレイシナリオ' 
  | '画像プロンプト' 
  | 'システムルール';

export interface PromptItem {
  id: string;
  title: string;
  summary: string;
  category: CategoryType;
  tags: string[];
  firstPerson?: string;
  secondPerson?: string;
  tone?: string;
  personality?: string;
  appearance?: string;
  dialogueExamples?: string;
  content: string;
  imagePrompt?: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  version?: number;
}

export interface VariableReplaceMap {
  userName: string;
  charName: string;
  settingName: string;
}

export interface GeneratedPromptResult {
  title: string;
  summary: string;
  category: CategoryType;
  tags: string[];
  firstPerson: string;
  secondPerson: string;
  tone: string;
  personality: string;
  appearance: string;
  dialogueExamples: string;
  content: string;
  imagePrompt: string;
}
