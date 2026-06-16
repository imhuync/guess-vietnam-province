'use client';

import React, { useEffect } from 'react';
import { GameMode, GameType } from '../hooks/useGameState';
import {
  IconTrophy,
  IconRefresh,
  IconDoorExit,
  IconBolt,
  IconClock,
  IconPercentage,
} from '@tabler/icons-react';
import confetti from 'canvas-confetti';

interface ResultOverlayProps {
  mode: GameMode;
  gameType: GameType;
  score: number;
  maxStreak: number;
  correctCount: number;
  totalCount: number;
  totalTime?: number;
  onRestart: () => void;
  onExit: () => void;
}

export default function ResultOverlay({
  mode,
  gameType,
  score,
  maxStreak,
  correctCount,
  totalCount,
  totalTime = 0,
  onRestart,
  onExit,
}: ResultOverlayProps) {
  useEffect(() => {
    const end = Date.now() + 1500;
    const run = () => {
      if (Date.now() > end) return;
      confetti({
        particleCount: 25,
        spread: 300,
        startVelocity: 24,
        ticks: 50,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        colors: ['#ffffff', '#111111', '#888888', '#aaaaaa'],
        zIndex: 200,
      });
      requestAnimationFrame(run);
    };
    const raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, []);

  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const avgTime = correctCount > 0 ? (totalTime / correctCount).toFixed(1) : '—';
  const modeLabel =
    gameType === 'name' ? 'Đoán tên' :
    gameType === 'shape' ? 'Đoán hình dạng' : 'Đoán vị trí';

  const stats = [
    {
      icon: <IconTrophy size={16} stroke={1.5} />,
      label: 'Tổng điểm',
      value: score.toLocaleString(),
      accent: true,
    },
    {
      icon: <IconBolt size={16} stroke={1.5} />,
      label: 'Chuỗi tốt nhất',
      value: String(maxStreak),
      accent: false,
    },
    {
      icon: <IconPercentage size={16} stroke={1.5} />,
      label: 'Độ chính xác',
      value: `${accuracy}%`,
      sub: `${correctCount}/${totalCount} câu`,
      accent: false,
    },
    {
      icon: <IconClock size={16} stroke={1.5} />,
      label: 'Thời gian TB',
      value: `${avgTime}s`,
      sub: totalTime > 0 ? `Tổng ${totalTime.toFixed(0)}s` : undefined,
      accent: false,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-shimmer-in"
      style={{ background: 'rgba(0, 0, 0, 0.45)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
    >
      <div
        className="w-full max-w-sm glass relative rounded-[var(--radius-lg)] p-6 flex flex-col items-center gap-5 overflow-hidden animate-scale-in"
      >
        {/* Trophy */}
        <div
          className="p-3 rounded-full border"
          style={{ borderColor: 'var(--border-active)', background: 'var(--accent-dim)' }}
        >
          <IconTrophy size={28} stroke={1.5} style={{ color: 'var(--text-primary)' }} />
        </div>

        {/* Title */}
        <div className="text-center">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Hoàn thành vòng chơi!
          </h2>
          <p className="font-mono text-[9px] tracking-[0.15em] uppercase mt-1" style={{ color: 'var(--text-muted)' }}>
            {mode === '63' ? '63 Tỉnh' : '34 Tỉnh'} · {modeLabel}
          </p>
        </div>

        {/* Stats grid — 2x2 */}
        <div className="grid grid-cols-2 gap-2.5 w-full">
          {stats.map(({ icon, label, value, sub, accent }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1 p-3 rounded-[var(--radius-md)] text-center border"
              style={{
                background: accent ? 'var(--accent-dim)' : 'transparent',
                borderColor: accent ? 'var(--border-active)' : 'var(--border-color)',
              }}
            >
              <div style={{ color: 'var(--text-secondary)' }}>
                {icon}
              </div>
              <p className="font-mono text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {label}
              </p>
              <p
                className="text-lg font-bold font-mono tabular-nums mt-0.5"
                style={{ color: 'var(--text-primary)' }}
              >
                {value}
              </p>
              {sub && (
                <p className="font-mono text-[8px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {sub}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 w-full">
          <button
            id="result-restart-btn"
            onClick={onRestart}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-[var(--radius-sm)] font-bold text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] cursor-pointer outline-none border"
            style={{ background: 'var(--accent)', color: 'var(--accent-inverse)', borderColor: 'var(--accent)' }}
          >
            <IconRefresh size={14} stroke={2} />
            Chơi lại
          </button>
          <button
            id="result-exit-btn"
            onClick={onExit}
            className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-[var(--radius-sm)] font-bold text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] cursor-pointer outline-none border hover:bg-[var(--card-hover)]"
            style={{ background: 'transparent', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          >
            <IconDoorExit size={14} stroke={1.8} />
            Thoát
          </button>
        </div>
      </div>
    </div>
  );
}
