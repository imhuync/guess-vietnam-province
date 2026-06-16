'use client';

import React, { useState, useEffect, useRef } from 'react';
import { GuessAttempt, Province, GameType } from '../hooks/useGameState';
import {
  IconSend,
  IconCircleCheck,
  IconCircleX,
  IconChevronRight,
  IconHelp,
  IconCompass,
} from '@tabler/icons-react';
import { normalizeText } from '../lib/game-utils';

interface GuessNameModeProps {
  currentProvince: Province;
  attempts: number;
  provincesList: Province[];
  onSubmitGuess: (guess: string) => boolean;
  gameState: 'idle' | 'playing' | 'round_end' | 'game_over';
  onNextQuestion: () => void;
  hintLevel: number;
  onUseHint: () => void;
  gameType?: GameType;
  attemptsList?: GuessAttempt[];
  roundTime?: number;
}

export default function GuessNameMode({
  currentProvince,
  attempts,
  provincesList,
  onSubmitGuess,
  gameState,
  onNextQuestion,
  hintLevel,
  onUseHint,
  gameType = 'name',
  attemptsList = [],
  roundTime = 0,
}: GuessNameModeProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<Province[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showResult, setShowResult] = useState<{ correct: boolean; name: string } | null>(null);

  const suggestionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const limit = gameType === 'shape' ? 6 : 3;

  // Auto focus input when playing
  useEffect(() => {
    if (gameState === 'playing') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [gameState, currentProvince]);

  useEffect(() => {
    if (!inputValue.trim()) { setSuggestions([]); return; }
    const norm = normalizeText(inputValue);
    setSuggestions(
      provincesList.filter(p => normalizeText(p.name).includes(norm)).slice(0, 6)
    );
  }, [inputValue, provincesList]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const submitGuess = (guess: string) => {
    const isCorrect = onSubmitGuess(guess);
    setShowResult({ correct: isCorrect, name: currentProvince.name });
    setInputValue('');
    setShowSuggestions(false);
  };

  const regionLabel = (r: string) =>
    r === 'North' ? 'Miền Bắc' : r === 'Central' ? 'Miền Trung' : 'Miền Nam';

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto">
      {/* ── Main card ── */}
      <div
        className="glass relative rounded-[var(--radius-lg)] p-5 flex flex-col gap-4 overflow-hidden"
      >
        {/* Header */}
        <div>
          <h2
            className="text-sm font-bold tracking-wide"
            style={{ color: 'var(--text-primary)' }}
          >
            {gameType === 'shape' ? 'Đoán tỉnh qua hình dạng' : 'Đoán tên tỉnh thành'}
          </h2>
          <p
            className="text-[11px] mt-1 leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {gameType === 'shape'
              ? 'Quan sát hình dạng silhouette bên cạnh và nhập tên tỉnh đó.'
              : 'Tỉnh được tô đen trên bản đồ — nhập tên vào ô bên dưới.'}
          </p>
        </div>

        {/* Input area or result */}
        {gameState === 'playing' ? (
          <form
            onSubmit={e => { e.preventDefault(); if (inputValue.trim()) submitGuess(inputValue); }}
            className="flex flex-col gap-3"
          >
            <div className="relative" ref={suggestionRef}>
              <input
                ref={inputRef}
                id="province-guess-input"
                type="text"
                value={inputValue}
                onChange={e => { setInputValue(e.target.value); setShowSuggestions(true); }}
                onFocus={e => {
                  setShowSuggestions(true);
                  (e.currentTarget as HTMLInputElement).style.borderColor = 'var(--border-active)';
                }}
                onBlur={e => {
                  (e.currentTarget as HTMLInputElement).style.borderColor = 'var(--border-color)';
                }}
                placeholder="Nhập tên tỉnh/thành phố..."
                autoComplete="off"
                className="w-full rounded-[var(--radius-sm)] px-3.5 py-3 pr-12 text-xs outline-none transition-all duration-150"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  caretColor: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-[var(--radius-sm)] transition-all duration-150 cursor-pointer outline-none disabled:opacity-30 disabled:pointer-events-none"
                style={{ background: 'var(--accent)', color: 'var(--accent-inverse)' }}
              >
                <IconSend size={13} stroke={2} />
              </button>

              {/* Suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  className="absolute left-0 right-0 mt-1 z-50 rounded-[var(--radius-sm)] overflow-hidden border animate-shimmer-in shadow-lg"
                  style={{
                    background: 'var(--surface-1)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  {suggestions.map(sug => (
                    <div
                      key={sug.id}
                      onClick={() => submitGuess(sug.name)}
                      className="flex items-center justify-between px-3.5 py-2 cursor-pointer transition-colors duration-100 text-xs hover:bg-[var(--surface-2)]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span className="font-medium">{sug.name}</span>
                      <span
                        className="font-mono text-[9px] px-1.5 py-0.5 rounded border"
                        style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)', borderColor: 'var(--border-color)' }}
                      >
                        {regionLabel(sug.regions)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Attempt counter + hint */}
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[10px]"
                style={{ color: 'var(--text-muted)' }}
              >
                Lượt {attempts}/{limit}
              </span>
              {hintLevel < 2 && (
                <button
                  type="button"
                  onClick={onUseHint}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-150 outline-none cursor-pointer"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <IconHelp size={12} stroke={2} />
                  Gợi ý ({2 - hintLevel})
                </button>
              )}
            </div>

            {/* Hint panel */}
            {hintLevel > 0 && (
              <div
                className="rounded-[var(--radius-sm)] p-3 text-xs leading-relaxed border animate-shimmer-in"
                style={{
                  background: 'var(--accent-dim)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  className="font-mono text-[9px] block uppercase tracking-widest mb-1.5 font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Gợi ý
                </span>
                Vùng: <strong style={{ color: 'var(--text-primary)' }}>{regionLabel(currentProvince.regions)}</strong>
                <br />
                Chữ đầu: <strong style={{ color: 'var(--text-primary)' }}>{currentProvince.name.charAt(0)}</strong>
                {hintLevel === 2 && (
                  <>
                    <br />
                    Độ dài: <strong style={{ color: 'var(--text-primary)' }}>{currentProvince.name.length} ký tự</strong>
                  </>
                )}
              </div>
            )}
          </form>
        ) : (
          /* Round result */
          <div className="flex flex-col items-center text-center py-1 gap-3.5 animate-scale-in">
            {showResult?.correct ? (
              <>
                <IconCircleCheck size={48} stroke={1.5} style={{ color: 'var(--text-primary)' }} />
                <div>
                  <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Chính xác!</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Tỉnh thành cần tìm là <strong style={{ color: 'var(--text-primary)' }}>{showResult.name}</strong>
                  </p>
                  {roundTime > 0 && (
                    <p
                      className="font-mono text-[10px] mt-2 px-2.5 py-0.5 rounded border inline-block"
                      style={{ background: 'var(--surface-2)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    >
                      {roundTime.toFixed(1)}s
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <IconCircleX size={48} stroke={1.5} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Chưa chính xác</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Đáp án đúng là <strong style={{ color: 'var(--text-primary)' }}>{showResult?.name}</strong>
                  </p>
                  {roundTime > 0 && (
                    <p
                      className="font-mono text-[10px] mt-2 px-2.5 py-0.5 rounded border inline-block"
                      style={{ background: 'var(--surface-2)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
                    >
                      {roundTime.toFixed(1)}s
                    </p>
                  )}
                </div>
              </>
            )}

            <button
              id="next-question-btn"
              onClick={() => { setShowResult(null); onNextQuestion(); }}
              className="flex items-center justify-center gap-1.5 w-full py-3 rounded-[var(--radius-sm)] font-bold text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] cursor-pointer outline-none border hover:bg-[var(--card-hover)]"
              style={{ borderColor: 'var(--border-active)', color: 'var(--text-primary)' }}
            >
              Câu tiếp theo
              <IconChevronRight size={14} stroke={2} />
            </button>
          </div>
        )}
      </div>

      {/* ── Shape mode attempt log ── */}
      {gameType === 'shape' && attemptsList.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[9px] tracking-[0.18em] uppercase pl-1" style={{ color: 'var(--text-muted)' }}>
            Lịch sử ({attemptsList.length}/{limit})
          </p>
          <div className="flex flex-col gap-1.5 max-h-[180px] overflow-y-auto">
            {attemptsList.map((attempt, i) => (
              <div
                key={`${attempt.provinceId}-${i}`}
                className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 animate-shimmer-in border"
                style={{ background: 'var(--surface-1)', borderColor: 'var(--border-color)', borderLeft: '3px solid var(--border-active)' }}
              >
                <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {attempt.name}
                </span>
                {attempt.distance !== -1 && (
                  <div className="flex items-center gap-1.5 text-right">
                    <IconCompass size={12} stroke={1.5} style={{ color: 'var(--text-secondary)' }} />
                    <div>
                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-primary)' }}>
                        {attempt.direction}
                      </div>
                      <div className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>
                        {attempt.distance} km
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
