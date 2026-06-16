'use client';

import React, { useState } from 'react';
import { GameMode, GameType } from '../hooks/useGameState';
import {
  IconMap,
  IconMapPin,
  IconShape,
  IconPlayerPlayFilled,
  IconChevronRight,
  IconAdjustments,
  IconSun,
  IconMoon,
} from '@tabler/icons-react';

interface ModeSelectorProps {
  onStartGame: (mode: GameMode, gameType: GameType) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const MAP_MODES: { id: GameMode; label: string; sub: string; badge: string }[] = [
  {
    id: '63',
    label: '63 Tỉnh Thành',
    sub: 'Bản đồ cũ hành chính (trước tháng 7/2025).',
    badge: 'Cũ',
  },
  {
    id: '34',
    label: '34 Tỉnh Thành',
    sub: 'Bản đồ mới sáp nhập (áp dụng từ tháng 7/2025).',
    badge: 'Mới',
  },
];

const GAME_TYPES: {
  id: GameType;
  label: string;
  sub: string;
  Icon: React.FC<{ size?: number; stroke?: number; className?: string }>;
}[] = [
  {
    id: 'name',
    label: 'Đoán tên',
    sub: 'Tỉnh được tô sáng, gõ tên chính xác.',
    Icon: ({ size = 18, className }) => (
      <IconMap size={size} stroke={1.5} className={className} />
    ),
  },
  {
    id: 'location',
    label: 'Đoán vị trí',
    sub: 'Nhận tên tỉnh, click đúng vị trí trên bản đồ.',
    Icon: ({ size = 18, className }) => (
      <IconMapPin size={size} stroke={1.5} className={className} />
    ),
  },
  {
    id: 'shape',
    label: 'Đoán hình dạng',
    sub: 'Quan sát silhouette, đoán tên tỉnh đó.',
    Icon: ({ size = 18, className }) => (
      <IconShape size={size} stroke={1.5} className={className} />
    ),
  },
];

export default function ModeSelector({ onStartGame, theme, onToggleTheme }: ModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>('63');
  const [selectedType, setSelectedType] = useState<GameType>('name');

  return (
    <div className="w-full min-h-[100dvh] flex items-center justify-center px-4 py-16 relative">
      {/* Theme Toggle in top-right */}
      <button
        onClick={onToggleTheme}
        className="absolute top-6 right-6 z-50 p-2.5 rounded-[var(--radius-md)] border cursor-pointer transition-colors duration-200 outline-none hover:bg-[var(--card-hover)]"
        style={{
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }}
        title={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
      >
        {theme === 'dark' ? <IconSun size={18} stroke={1.5} /> : <IconMoon size={18} stroke={1.5} />}
      </button>

      <div className="w-full max-w-[640px] flex flex-col gap-8 animate-slide-up">
        {/* ── Identity ── */}
        <div className="flex flex-col gap-2.5 select-none">
          <div
            className="inline-flex items-center gap-1.5 self-start font-mono text-[9px] tracking-[0.25em] uppercase py-1 border-b"
            style={{
              color: 'var(--text-muted)',
              borderColor: 'var(--border-color)',
            }}
          >
            <IconAdjustments size={11} stroke={1.5} />
            ĐỊA LÝ VIỆT NAM
          </div>
          <h1
            className="font-serif text-5xl md:text-6xl tracking-tight leading-[1.05] italic font-normal"
            style={{ color: 'var(--text-primary)' }}
          >
            Đoán Tỉnh Thành
          </h1>
          <p
            className="text-sm leading-relaxed max-w-[45ch]"
            style={{ color: 'var(--text-secondary)' }}
          >
            Thử thách kiến thức địa lý qua ba chế độ chơi <span className="whitespace-nowrap">độc lập</span>.
          </p>
        </div>

        {/* ── Config Panel ── */}
        <div
          className="glass relative rounded-[var(--radius-lg)] p-5 md:p-6 flex flex-col gap-6 overflow-hidden"
        >
          {/* Map variant */}
          <section className="flex flex-col gap-2.5">
            <p
              className="font-mono text-[9px] tracking-[0.22em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              BẢN ĐỒ
            </p>
            <div className="grid grid-cols-2 gap-3">
              {MAP_MODES.map(({ id, label, sub, badge }) => {
                const active = selectedMode === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedMode(id)}
                    className="flex flex-col gap-1 p-3.5 rounded-[var(--radius-md)] text-left cursor-pointer transition-all duration-150 active:scale-[0.98] select-none outline-none border"
                    style={{
                      background: active ? 'var(--accent-dim)' : 'transparent',
                      borderColor: active
                        ? 'var(--accent)'
                        : 'var(--border-color)',
                    }}
                  >
                    <span
                      className="text-xs font-bold tracking-wide flex items-center justify-between w-full"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {label}
                      {badge && (
                        <span
                          className="font-mono text-[8px] tracking-widest uppercase px-1.5 py-0.5 rounded border"
                          style={{
                            borderColor: id === '34' ? 'var(--accent)' : 'var(--border-color)',
                            background: id === '34' ? 'var(--accent-dim)' : 'var(--surface-2)',
                            color: id === '34' ? 'var(--text-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {badge}
                        </span>
                      )}
                    </span>
                    <span
                      className="text-[10px] leading-snug mt-1"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Divider */}
          <div style={{ height: '1px', background: 'var(--border-color)' }} />

          {/* Game type */}
          <section className="flex flex-col gap-2.5">
            <p
              className="font-mono text-[9px] tracking-[0.22em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              CHẾ ĐỘ CHƠI
            </p>
            <div className="flex flex-col gap-1.5">
              {GAME_TYPES.map(({ id, label, sub, Icon }) => {
                const active = selectedType === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedType(id)}
                    className="flex items-center gap-3.5 p-3 rounded-[var(--radius-md)] text-left cursor-pointer transition-all duration-150 active:scale-[0.99] select-none outline-none border"
                    style={{
                      background: active ? 'var(--accent-dim)' : 'transparent',
                      borderColor: active
                        ? 'var(--accent)'
                        : 'transparent',
                    }}
                  >
                    {/* Icon cell */}
                    <div
                      className="shrink-0 w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border"
                      style={{
                        background: active ? 'var(--surface-1)' : 'var(--surface-2)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Icon size={16} />
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-xs font-bold tracking-wide"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {label}
                      </div>
                      <div
                        className="text-[10px] mt-0.5 leading-snug"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {sub}
                      </div>
                    </div>

                    {/* Active indicator */}
                    <IconChevronRight
                      size={14}
                      stroke={2}
                      className="shrink-0 transition-opacity duration-150"
                      style={{
                        color: 'var(--text-primary)',
                        opacity: active ? 1 : 0,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* ── CTA ── */}
        <button
          id="start-game-btn"
          onClick={() => onStartGame(selectedMode, selectedType)}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-[var(--radius-md)] font-bold text-xs tracking-widest uppercase transition-all duration-150 active:scale-[0.98] cursor-pointer select-none outline-none border"
          style={{
            background: 'var(--accent)',
            color: 'var(--accent-inverse)',
            borderColor: 'var(--accent)',
          }}
        >
          <IconPlayerPlayFilled size={12} />
          Bắt Đầu Chơi
        </button>

        <p
          className="text-center font-mono text-[9px] tracking-widest uppercase select-none mt-2"
          style={{ color: 'var(--text-muted)' }}
        >
          63 &amp; 34 Tỉnh thành · La bàn · Silhouette
        </p>
      </div>
    </div>
  );
}
