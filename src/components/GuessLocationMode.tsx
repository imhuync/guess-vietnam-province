'use client';

import React from 'react';
import { GuessAttempt, Province } from '../hooks/useGameState';
import {
  IconHelp,
  IconCircleCheck,
  IconCompass,
  IconChevronRight,
} from '@tabler/icons-react';

interface GuessLocationModeProps {
  currentProvince: Province;
  attemptsList: GuessAttempt[];
  onSubmitGuess: (id: string) => boolean;
  gameState: 'idle' | 'playing' | 'round_end' | 'game_over';
  onNextQuestion: () => void;
  hintLevel: number;
  onUseHint: () => void;
  mode: string;
  roundTime?: number;
}

export default function GuessLocationMode({
  currentProvince,
  attemptsList,
  gameState,
  onNextQuestion,
  hintLevel,
  onUseHint,
  mode,
  roundTime = 0,
}: GuessLocationModeProps) {
  const regionLabel = (r: string) =>
    r === 'North' ? 'Miền Bắc' : r === 'Central' ? 'Miền Trung' : 'Miền Nam';

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto">
      {/* ── Target province card ── */}
      <div
        className="glass relative rounded-[var(--radius-lg)] p-5 flex flex-col gap-3.5 overflow-hidden"
      >
        {/* Label */}
        <p
          className="font-mono text-[9px] tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Tìm trên bản đồ
        </p>

        {/* Province name — large */}
        <div>
          <h2
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {currentProvince.name}
          </h2>
          {mode === '34' && currentProvince.mergedFrom && (
            <p
              className="text-[11px] mt-1 leading-snug font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Sáp nhập từ: {currentProvince.mergedFrom}
            </p>
          )}
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Chọn đúng vị trí tỉnh này trên bản đồ. Mỗi lượt chọn chưa đúng sẽ hiển thị hướng và khoảng cách gợi ý.
        </p>

        {/* Hint trigger */}
        {gameState === 'playing' && hintLevel < 2 && (
          <button
            onClick={onUseHint}
            className="self-start flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-150 outline-none cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <IconHelp size={12} stroke={2} />
            Gợi ý ({2 - hintLevel} còn lại)
          </button>
        )}

        {/* Hint content */}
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
            {hintLevel === 2 && mode === '63' && (
              <>
                <br />
                Độ dài tên: <strong style={{ color: 'var(--text-primary)' }}>{currentProvince.name.length} ký tự</strong>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Round complete ── */}
      {gameState === 'round_end' && (
        <div
          className="glass relative rounded-[var(--radius-lg)] p-5 flex flex-col items-center gap-3.5 text-center animate-scale-in overflow-hidden"
          style={{ borderColor: 'var(--border-active)' }}
        >
          <IconCircleCheck size={44} stroke={1.5} style={{ color: 'var(--text-primary)' }} />
          <div>
            <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Tìm thấy!</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Đã tìm ra <strong style={{ color: 'var(--text-primary)' }}>{currentProvince.name}</strong> sau{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{attemptsList.length + 1}</strong> lượt thử.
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

          <button
            id="next-province-btn"
            onClick={onNextQuestion}
            className="flex items-center justify-center gap-1.5 w-full py-3 rounded-[var(--radius-sm)] font-bold text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] cursor-pointer outline-none border hover:bg-[var(--card-hover)]"
            style={{ borderColor: 'var(--border-active)', color: 'var(--text-primary)' }}
          >
            Tỉnh tiếp theo
            <IconChevronRight size={14} stroke={2} />
          </button>
        </div>
      )}

      {/* ── Attempt history log ── */}
      {attemptsList.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[9px] tracking-[0.18em] uppercase pl-1" style={{ color: 'var(--text-muted)' }}>
            Lịch sử đoán ({attemptsList.length})
          </p>
          <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto">
            {attemptsList.map((attempt, i) => (
              <div
                key={`${attempt.provinceId}-${i}`}
                className="flex items-center justify-between rounded-[var(--radius-sm)] px-3.5 py-2.5 animate-shimmer-in border"
                style={{ background: 'var(--surface-1)', borderColor: 'var(--border-color)', borderLeft: '3px solid var(--border-color)' }}
              >
                <div>
                  <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    {attempt.name}
                  </div>
                  <div className="font-mono text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Không đúng
                  </div>
                </div>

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
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
