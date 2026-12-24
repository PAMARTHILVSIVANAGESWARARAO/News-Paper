import {useEffect} from 'react';
import {X} from 'lucide-react';
import type {
  EditionPreferences,
  ImageFilterMode,
  PaperTheme,
  TypeScale,
} from '../types/news';

interface SettingsModalProps {
  open: boolean;
  prefs: EditionPreferences;
  onUpdatePrefs: (next: EditionPreferences) => void;
  onClearCache: () => void;
  onClearReadingData: () => void;
  onClose: () => void;
}

const PAPER_OPTIONS: Array<{id: PaperTheme; label: string; desc: string}> = [
  {id: 'broadsheet', label: 'Broadsheet White', desc: 'Classic bright newsprint'},
  {id: 'archival', label: 'Archival Paper', desc: 'Soft warm rag stock'},
  {id: 'evening', label: 'Evening Dark', desc: 'Inverted night edition'},
];

const FILTER_OPTIONS: Array<{id: ImageFilterMode; label: string; desc: string}> = [
  {id: 'classic', label: 'Classic B&W', desc: 'Crisp grayscale ink'},
  {id: 'contrast', label: 'High Contrast', desc: 'Bold halftone print'},
  {id: 'hover', label: 'Color on Hover', desc: 'B&W until inspected'},
];

const SCALE_OPTIONS: Array<{id: TypeScale; label: string}> = [
  {id: 'compact', label: 'Compact'},
  {id: 'standard', label: 'Standard'},
  {id: 'large', label: 'Large'},
];

export function SettingsModal({
  open,
  prefs,
  onUpdatePrefs,
  onClearCache,
  onClearReadingData,
  onClose,
}: SettingsModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="modal modal-open z-[60] bg-black/55 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edition-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-box max-w-lg rounded-none border border-base-content bg-base-100 p-0 text-base-content shadow-none">
        <div className="flex items-center justify-between border-b border-base-content px-5 py-4">
          <h2
            id="edition-settings-title"
            className="font-display text-2xl font-bold leading-none"
          >
            Edition Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="btn btn-ghost btn-sm h-8 min-h-8 w-8 rounded-none p-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5">
          {/* Paper Stock */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
              Paper Stock
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PAPER_OPTIONS.map((opt) => {
                const active = prefs.paperTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdatePrefs({...prefs, paperTheme: opt.id})}
                    className={`border p-3 text-left transition-colors ${
                      active
                        ? 'border-base-content bg-base-content text-base-100'
                        : 'border-base-300 bg-base-100 text-base-content hover:border-base-content'
                    }`}
                  >
                    <p className="font-display text-sm font-semibold">{opt.label}</p>
                    <p className={`mt-0.5 text-[11.5px] ${active ? 'opacity-80' : 'text-base-content/60'}`}>
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photography Filter */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
              Photography Ink Filter
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {FILTER_OPTIONS.map((opt) => {
                const active = prefs.imageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdatePrefs({...prefs, imageFilter: opt.id})}
                    className={`border p-3 text-left transition-colors ${
                      active
                        ? 'border-base-content bg-base-content text-base-100'
                        : 'border-base-300 bg-base-100 text-base-content hover:border-base-content'
                    }`}
                  >
                    <p className="font-display text-sm font-semibold">{opt.label}</p>
                    <p className={`mt-0.5 text-[11.5px] ${active ? 'opacity-80' : 'text-base-content/60'}`}>
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading Type Scale */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
              Type Scale
            </p>
            <div className="mt-2.5 grid grid-cols-3 border border-base-300">
              {SCALE_OPTIONS.map((opt) => {
                const active = prefs.typeScale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdatePrefs({...prefs, typeScale: opt.id})}
                    className={`py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? 'bg-base-content text-base-100 font-semibold'
                        : 'bg-base-100 text-base-content hover:bg-base-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto Refresh Interval */}
          <div className="flex items-center justify-between gap-4 border-t border-base-300 pt-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
                Auto-Refresh Feed
              </p>
              <p className="text-xs text-base-content/60">
                Fetch latest stories in background
              </p>
            </div>
            <select
              value={prefs.autoRefreshMinutes}
              onChange={(e) =>
                onUpdatePrefs({...prefs, autoRefreshMinutes: Number(e.target.value)})
              }
              aria-label="Auto-refresh interval"
              className="select select-bordered h-9 min-h-9 rounded-none border-base-300 bg-base-100 font-mono text-xs focus:border-base-content focus:outline-none"
            >
              <option value={0}>Manual only</option>
              <option value={5}>Every 5 min</option>
              <option value={10}>Every 10 min</option>
              <option value={30}>Every 30 min</option>
            </select>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="border-t border-base-300 pt-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
              Keyboard Shortcuts
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-base-content/75">
              <div className="flex items-center justify-between">
                <span>Search feed</span>
                <kbd className="kbd kbd-xs rounded-none border-base-300 bg-base-200">/</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Refresh edition</span>
                <kbd className="kbd kbd-xs rounded-none border-base-300 bg-base-200">R</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Saved clippings</span>
                <kbd className="kbd kbd-xs rounded-none border-base-300 bg-base-200">B</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Close dialog</span>
                <kbd className="kbd kbd-xs rounded-none border-base-300 bg-base-200">Esc</kbd>
              </div>
            </div>
          </div>

          {/* Storage Maintenance */}
          <div className="flex flex-wrap items-center gap-2 border-t border-base-300 pt-4">
            <button
              type="button"
              onClick={onClearCache}
              className="btn btn-outline btn-sm h-9 min-h-9 rounded-none border-base-300 font-mono text-[10.5px] uppercase tracking-[0.08em] hover:border-base-content hover:bg-base-200 hover:text-base-content"
            >
              Clear Feed Cache
            </button>
            <button
              type="button"
              onClick={onClearReadingData}
              className="btn btn-outline btn-sm h-9 min-h-9 rounded-none border-base-content font-mono text-[10.5px] uppercase tracking-[0.08em] hover:bg-base-content hover:text-base-100"
            >
              Reset Saved &amp; History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
