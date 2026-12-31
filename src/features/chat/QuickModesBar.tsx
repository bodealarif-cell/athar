import React from 'react';
import { StudyMode } from '../../core/types/chat';
import { COPY } from '../../core/content/copy';

interface QuickModesBarProps {
  selectedMode?: StudyMode;
  onSelect: (mode?: StudyMode) => void;
}

const MODE_KEYS: StudyMode[] = ['summarize', 'simplify', 'keyPoints', 'reviewQuestions'];

export const QuickModesBar: React.FC<QuickModesBarProps> = ({ selectedMode, onSelect }) => {
  return (
    <div className="athar-modes-bar" role="group">
      {MODE_KEYS.map((mode) => {
        const active = selectedMode === mode;
        return (
          <button
            key={mode}
            type="button"
            className={`athar-mode-pill ${active ? 'is-active' : ''}`}
            aria-pressed={active}
            onClick={() => onSelect(active ? undefined : mode)}
          >
            {COPY.studyModes[mode]}
          </button>
        );
      })}
    </div>
  );
};