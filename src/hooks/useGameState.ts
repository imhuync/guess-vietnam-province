import { useState, useEffect, useCallback } from 'react';
import provinces63 from '../data/provinces-data-63.json';
import provinces34 from '../data/provinces-data-34.json';
import { calculateDistance, getDirectionHint, checkNameMatch } from '../lib/game-utils';

export type GameMode = '63' | '34';
export type GameType = 'name' | 'location' | 'shape';

export interface Province {
  id: string;
  name: string;
  centroid: {
    lat: number;
    lng: number;
  };
  regions: string;
  mergedFrom?: string;
}

export interface GuessAttempt {
  provinceId: string;
  name: string;
  distance: number;
  direction: string;
}

export function useGameState(mode: GameMode, gameType: GameType) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [currentProvince, setCurrentProvince] = useState<Province | null>(null);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [gameIndex, setGameIndex] = useState<number>(0);
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [attemptsList, setAttemptsList] = useState<GuessAttempt[]>([]);
  const [correctlyGuessedIds, setCorrectlyGuessedIds] = useState<Set<string>>(new Set());
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'round_end' | 'game_over'>('idle');
  const [hintLevel, setHintLevel] = useState<number>(0); // 0 = no hints, 1 = first letter/region, 2 = mergedFrom/boundary info
  const [startTime, setStartTime] = useState<number>(0);
  const [roundTime, setRoundTime] = useState<number>(0);
  const [totalTime, setTotalTime] = useState<number>(0);

  // Set provinces based on game mode (63 vs 34)
  useEffect(() => {
    const data = mode === '63' ? provinces63 : provinces34;
    setProvinces(data as Province[]);
    resetGame();
  }, [mode, gameType]);

  const selectNextQuestion = useCallback((provinceList: Province[], excludedIds: Set<string>) => {
    const pool = provinceList.filter(p => !excludedIds.has(p.id));
    if (pool.length === 0) {
      setGameState('game_over');
      return null;
    }
    const randomIndex = Math.floor(Math.random() * pool.length);
    const selected = pool[randomIndex];
    setCurrentProvince(selected);
    setAttempts(0);
    setAttemptsList([]);
    setHintLevel(0);
    setStartTime(Date.now());
    setRoundTime(0);
    return selected;
  }, []);

  const startGame = useCallback(() => {
    const list = mode === '63' ? provinces63 : provinces34;
    const initialExcluded = new Set<string>();
    setPlayedIds(initialExcluded);
    setCorrectlyGuessedIds(new Set());
    setScore(0);
    setStreak(0);
    setGameState('playing');
    setGameIndex(0);
    setTotalTime(0);
    selectNextQuestion(list as Province[], initialExcluded);
  }, [mode, selectNextQuestion]);

  const resetGame = useCallback(() => {
    setGameState('idle');
    setCurrentProvince(null);
    setScore(0);
    setStreak(0);
    setPlayedIds(new Set());
    setCorrectlyGuessedIds(new Set());
    setAttemptsList([]);
    setRoundTime(0);
    setTotalTime(0);
  }, []);

  const nextQuestion = useCallback(() => {
    if (!currentProvince) return;
    const newExcluded = new Set(playedIds).add(currentProvince.id);
    setPlayedIds(newExcluded);
    setGameIndex(prev => prev + 1);
    
    const next = selectNextQuestion(provinces, newExcluded);
    if (next) {
      setGameState('playing');
    }
  }, [currentProvince, playedIds, provinces, selectNextQuestion]);

  // Mode 1: Guess Name / Shape
  const submitNameGuess = useCallback((inputName: string): boolean => {
    if (!currentProvince || gameState !== 'playing') return false;
    
    setAttempts(prev => prev + 1);
    const isCorrect = checkNameMatch(inputName, currentProvince.name);
    
    // Find guessed province to add distance & direction feedback
    const guessedProv = provinces.find(p => checkNameMatch(inputName, p.name));
    if (guessedProv && !isCorrect) {
      const distance = calculateDistance(
        guessedProv.centroid.lat,
        guessedProv.centroid.lng,
        currentProvince.centroid.lat,
        currentProvince.centroid.lng
      );
      const { direction } = getDirectionHint(
        guessedProv.centroid.lat,
        guessedProv.centroid.lng,
        currentProvince.centroid.lat,
        currentProvince.centroid.lng
      );
      
      setAttemptsList(prev => [
        ...prev,
        {
          provinceId: guessedProv.id,
          name: guessedProv.name,
          distance: Math.round(distance),
          direction
        }
      ]);
    } else if (!isCorrect) {
      // Guessed name not matching any known province
      setAttemptsList(prev => [
        ...prev,
        {
          provinceId: 'unknown',
          name: inputName,
          distance: -1,
          direction: 'Không xác định 🧭'
        }
      ]);
    }
    
    const limit = gameType === 'shape' ? 6 : 3;
    
    if (isCorrect) {
      const elapsed = (Date.now() - startTime) / 1000;
      setRoundTime(elapsed);
      setTotalTime(prev => prev + elapsed);

      const isFirstAttempt = attempts === 0;
      const points = isFirstAttempt ? 100 : Math.max(20, 100 - attempts * (gameType === 'shape' ? 15 : 30));
      setScore(prev => prev + points);
      setStreak(prev => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
      setCorrectlyGuessedIds(prev => new Set(prev).add(currentProvince.id));
      setGameState('round_end');
    } else {
      setStreak(0);
      if (attempts >= limit - 1) {
        // Fail after limit attempts
        const elapsed = (Date.now() - startTime) / 1000;
        setRoundTime(elapsed);
        setTotalTime(prev => prev + elapsed);
        setGameState('round_end');
      }
    }
    return isCorrect;
  }, [currentProvince, gameState, provinces, attempts, gameType, maxStreak, startTime]);

  // Mode 2: Guess Location (Click map)
  const submitLocationGuess = useCallback((clickedId: string): boolean => {
    if (!currentProvince || gameState !== 'playing') return false;

    setAttempts(prev => prev + 1);
    const clickedProvince = provinces.find(p => p.id === clickedId);
    
    if (clickedId === currentProvince.id) {
      // Correct guess!
      const elapsed = (Date.now() - startTime) / 1000;
      setRoundTime(elapsed);
      setTotalTime(prev => prev + elapsed);

      const points = Math.max(10, 100 - attemptsList.length * 25);
      setScore(prev => prev + points);
      setStreak(prev => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
      setCorrectlyGuessedIds(prev => new Set(prev).add(currentProvince.id));
      setGameState('round_end');
      return true;
    } else {
      // Incorrect guess - add attempt to history with hints
      setStreak(0);
      if (clickedProvince) {
        const distance = calculateDistance(
          clickedProvince.centroid.lat,
          clickedProvince.centroid.lng,
          currentProvince.centroid.lat,
          currentProvince.centroid.lng
        );
        const { direction } = getDirectionHint(
          clickedProvince.centroid.lat,
          clickedProvince.centroid.lng,
          currentProvince.centroid.lat,
          currentProvince.centroid.lng
        );
        
        setAttemptsList(prev => [
          ...prev,
          {
            provinceId: clickedId,
            name: clickedProvince.name,
            distance: Math.round(distance),
            direction
          }
        ]);
      }
      return false;
    }
  }, [currentProvince, gameState, provinces, attemptsList.length, maxStreak, startTime]);

  const useHint = useCallback(() => {
    if (gameState !== 'playing') return;
    setHintLevel(prev => Math.min(2, prev + 1));
  }, [gameState]);

  return {
    provinces,
    currentProvince,
    score,
    streak,
    maxStreak,
    attempts,
    gameIndex,
    playedCount: playedIds.size,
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
    useHint
  };
}
