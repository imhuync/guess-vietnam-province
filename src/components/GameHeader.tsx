'use client';

import React from 'react';
import { GameMode, GameType } from '../hooks/useGameState';
import {
  IconTrophy,
  IconFlame,
  IconRefresh,
  IconChevronLeft,
  IconSun,
  IconMoon,
} from '@tabler/icons-react';

interface GameHeaderProps {
  mode: GameMode;
  gameType: GameType;
  score: number;
  streak: number;
  playedCount: number;
  totalQuestions: number;
  onReset: () => void;
  onBack: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function GameHeader({
  mode,
  gameType,
  score,
  streak,
  playedCount,
  totalQuestions,
  onReset,
  onBack,
  theme,
  onToggleTheme,
}: GameHeaderProps) {
  const progressPct = totalQuestions > 0 ? (playedCount / totalQuestions) * 100 : 0;

  const modeLabel =
    gameType === 'name' ? 'Đoán tên' :
    gameType === 'shape' ? 'Đoán hình dạng' : 'Đoán vị trí';

  return (
    <header className="w-full">
      <div
        className="glass rounded-[var(--radius-lg)] px-4 py-3 flex items-center gap-4 relative"
      >
        {/* Left: Back + identity */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            onClick={onBack}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 outline-none cursor-pointer border hover:bg-[var(--card-hover)]"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
              background: 'transparent',
            }}
            title="Quay lại"
          >
            <IconChevronLeft size={16} stroke={2} />
          </button>

          <div className="min-w-0">
            <div
              className="text-xs font-bold tracking-wide"
              style={{ color: 'var(--text-primary)' }}
            >
              {mode === '63' ? '63 Tỉnh' : '34 Tỉnh'} · {modeLabel}
            </div>
            {/* Progress bar */}
            <div className="mt-1 flex items-center gap-2">
              <div
                className="h-1 rounded-full flex-1 overflow-hidden"
                style={{ background: 'var(--surface-3)', maxWidth: '100px' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%`, background: 'var(--accent)' }}
                />
              </div>
              <span
                className="font-mono text-[9px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {playedCount + 1}/{totalQuestions}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Stats & Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Score */}
          <div
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-sm)] border"
            style={{ borderColor: 'var(--border-color)', background: 'transparent' }}
          >
            <IconTrophy size={13} stroke={1.5} style={{ color: 'var(--text-secondary)' }} />
            <span
              className="font-bold text-xs font-mono tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {score}
            </span>
          </div>

          {/* Streak — monochrome styling */}
          {streak > 0 && (
            <div
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-sm)] border animate-scale-in"
              style={{
                borderColor: 'var(--accent)',
                background: 'var(--accent-dim)',
              }}
            >
              <IconFlame size={13} stroke={1.8} style={{ color: 'var(--accent)' }} />
              <span
                className="font-bold text-xs font-mono tabular-nums"
                style={{ color: 'var(--accent)' }}
              >
                {streak}
              </span>
            </div>
          )}

          {/* Theme Switcher */}
          <button
            onClick={onToggleTheme}
            className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 outline-none cursor-pointer border hover:bg-[var(--card-hover)]"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
              background: 'transparent',
            }}
            title={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
          >
            {theme === 'dark' ? <IconSun size={15} stroke={1.8} /> : <IconMoon size={15} stroke={1.8} />}
          </button>

          {/* Restart */}
          <button
            onClick={onReset}
            className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 outline-none cursor-pointer border hover:bg-[var(--card-hover)]"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
              background: 'transparent',
            }}
            title="Chơi lại từ đầu"
          >
            <IconRefresh size={14} stroke={1.8} />
          </button>
        </div>
      </div>
    </header>
  );
}
