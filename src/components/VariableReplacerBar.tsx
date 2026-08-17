import React from 'react';
import { Sliders, ToggleLeft, ToggleRight, User, UserCheck } from 'lucide-react';
import { VariableReplaceMap } from '../types';

interface VariableReplacerBarProps {
  replaceMap: VariableReplaceMap;
  setReplaceMap: React.Dispatch<React.SetStateAction<VariableReplaceMap>>;
  enableReplacement: boolean;
  setEnableReplacement: (enabled: boolean) => void;
}

export const VariableReplacerBar: React.FC<VariableReplacerBarProps> = ({
  replaceMap,
  setReplaceMap,
  enableReplacement,
  setEnableReplacement,
}) => {
  return (
    <div className="bg-slate-950 border-b border-slate-800/80 px-4 py-2.5 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        
        {/* Toggle Title */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEnableReplacement(!enableReplacement)}
            className="flex items-center gap-2 font-medium text-slate-300 hover:text-white transition-colors"
          >
            {enableReplacement ? (
              <ToggleRight className="w-5 h-5 text-indigo-400" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-slate-500" />
            )}
            <span className={enableReplacement ? 'text-indigo-300 font-semibold' : 'text-slate-400'}>
              コピー時 変数置換 ({enableReplacement ? 'ON' : 'OFF'})
            </span>
          </button>
          <span className="text-slate-500 text-[11px] hidden md:inline">
            ※ {"{{user}}"} や {"{{char}}"} をコピー時に指定名に自動置換します
          </span>
        </div>

        {/* Variable Inputs */}
        <div className={`flex items-center gap-3 transition-opacity ${enableReplacement ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
            <User className="w-3.5 h-3.5 text-pink-400" />
            <span className="text-slate-400 font-mono text-[11px]">{`{{user}}`}</span>
            <span className="text-slate-600">→</span>
            <input
              type="text"
              placeholder="例: 主人公"
              value={replaceMap.userName}
              onChange={(e) => setReplaceMap({ ...replaceMap, userName: e.target.value })}
              className="w-24 bg-slate-950 text-slate-100 px-1.5 py-0.5 rounded text-xs border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400 font-mono text-[11px]">{`{{char}}`}</span>
            <span className="text-slate-600">→</span>
            <input
              type="text"
              placeholder="例: アリス"
              value={replaceMap.charName}
              onChange={(e) => setReplaceMap({ ...replaceMap, charName: e.target.value })}
              className="w-24 bg-slate-950 text-slate-100 px-1.5 py-0.5 rounded text-xs border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

      </div>
    </div>
  );
};
