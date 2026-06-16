'use client';

import React, { useState, useEffect } from 'react';
import { useGameState, GameMode, GameType } from '../hooks/useGameState';
import { useTheme } from 'next-themes';
import ModeSelector from '../components/ModeSelector';
import GameHeader from '../components/GameHeader';
import VietnamMap from '../components/VietnamMap';
import GuessNameMode from '../components/GuessNameMode';
import GuessLocationMode from '../components/GuessLocationMode';
import ResultOverlay from '../components/ResultOverlay';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const { theme: activeTheme, setTheme } = useTheme();
  const [activeMode, setActiveMode] = useState<GameMode>('63');
  const [activeType, setActiveType] = useState<GameType>('name');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme = (mounted && activeTheme === 'light') ? 'light' : 'dark';

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const {
    provinces,
    currentProvince,
    score,
    streak,
    maxStreak,
    attempts,
    playedCount,
    attemptsList,
    correctlyGuessedIds,
    gameState,
    hintLevel,
    roundTime,
    totalTime,
    startGame,
    resetGame,
    nextQuestion,
    submitNameGuess,
    submitLocationGuess,
    useHint,
  } = useGameState(activeMode, activeType);

  const handleStartGame = (mode: GameMode, type: GameType) => {
    setActiveMode(mode);
    setActiveType(type);
    setIsPlaying(true);
    setTimeout(() => startGame(), 0);
  };

  const handleExitGame = () => {
    setIsPlaying(false);
    resetGame();
  };

  const handleProvinceClick = (id: string) => {
    if (gameState !== 'playing') return;
    if (activeType === 'location') submitLocationGuess(id);
  };

  return (
    <div
      className="min-h-[100dvh] flex flex-col relative overflow-hidden"
      style={{ background: 'var(--background)' }}
    >
      <div className="relative z-10 flex-1 flex flex-col">
        {!isPlaying || gameState === 'idle' ? (
          /* ── Lobby ── */
          <ModeSelector
            onStartGame={handleStartGame}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        ) : (
          /* ── Game ── */
          <div className="flex-1 flex flex-col gap-4 px-4 md:px-6 py-4 w-full max-w-5xl mx-auto animate-slide-up">
            <GameHeader
              mode={activeMode}
              gameType={activeType}
              score={score}
              streak={streak}
              playedCount={playedCount}
              totalQuestions={provinces.length}
              onReset={startGame}
              onBack={handleExitGame}
              theme={theme}
              onToggleTheme={toggleTheme}
            />

            {/* Game layout: map + controls */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Map panel */}
              <div className="lg:col-span-7 flex justify-center">
                {provinces.length > 0 && (
                  <VietnamMap
                    mode={activeMode}
                    gameType={activeType}
                    correctlyGuessedIds={correctlyGuessedIds}
                    highlightedProvinceId={
                      (activeType === 'name' || activeType === 'shape') && currentProvince
                        ? currentProvince.id
                        : undefined
                    }
                    attemptsList={attemptsList}
                    onProvinceClick={handleProvinceClick}
                    selectedId={
                      attemptsList.length > 0
                        ? attemptsList[attemptsList.length - 1].provinceId
                        : undefined
                    }
                    provincesList={provinces}
                    className="w-full"
                    gameState={gameState}
                  />
                )}
              </div>

              {/* Control panel */}
              <div className="lg:col-span-5 flex flex-col">
                {currentProvince && (
                  (activeType === 'name' || activeType === 'shape') ? (
                    <GuessNameMode
                      currentProvince={currentProvince}
                      attempts={attempts}
                      provincesList={provinces}
                      onSubmitGuess={submitNameGuess}
                      gameState={gameState}
                      onNextQuestion={nextQuestion}
                      hintLevel={hintLevel}
                      onUseHint={useHint}
                      gameType={activeType}
                      attemptsList={attemptsList}
                      roundTime={roundTime}
                    />
                  ) : (
                    <GuessLocationMode
                      currentProvince={currentProvince}
                      attemptsList={attemptsList}
                      onSubmitGuess={submitLocationGuess}
                      gameState={gameState}
                      onNextQuestion={nextQuestion}
                      hintLevel={hintLevel}
                      onUseHint={useHint}
                      mode={activeMode}
                      roundTime={roundTime}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Game over overlay */}
      {gameState === 'game_over' && (
        <ResultOverlay
          mode={activeMode}
          gameType={activeType}
          score={score}
          maxStreak={maxStreak}
          correctCount={correctlyGuessedIds.size}
          totalCount={provinces.length}
          totalTime={totalTime}
          onRestart={startGame}
          onExit={handleExitGame}
        />
      )}

      {/* Footer */}
      <footer
        className="relative z-10 py-4 text-center font-mono text-[9px] tracking-widest uppercase select-none"
        style={{ color: 'var(--text-muted)' }}
        suppressHydrationWarning
      >
        Đoán Tỉnh Việt Nam · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
