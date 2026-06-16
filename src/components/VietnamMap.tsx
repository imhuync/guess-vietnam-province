'use client';

import React, { useMemo, useState } from 'react';
import geojson63 from '../data/vietnam-geojson-63.json';
import geojson34 from '../data/vietnam-geojson-34.json';
import { GameMode, GameType, GuessAttempt, Province } from '../hooks/useGameState';

interface VietnamMapProps {
  mode: GameMode;
  gameType?: GameType;
  correctlyGuessedIds: Set<string>;
  highlightedProvinceId?: string; // Used in Guess Name / Shape mode
  attemptsList: GuessAttempt[];
  onProvinceClick: (id: string) => void;
  selectedId?: string;
  className?: string;
  provincesList: Province[];
  gameState?: 'idle' | 'playing' | 'round_end' | 'game_over';
}

export default function VietnamMap({
  mode,
  gameType = 'name',
  correctlyGuessedIds,
  highlightedProvinceId,
  attemptsList,
  onProvinceClick,
  selectedId,
  className = '',
  provincesList,
  gameState,
}: VietnamMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const geojson = useMemo(() => {
    const baseGeojson = mode === '63' ? geojson63 : geojson34;
    if (gameType === 'shape' && highlightedProvinceId) {
      return {
        ...baseGeojson,
        features: baseGeojson.features.filter((f: any) => f.properties.id === highlightedProvinceId)
      };
    }
    return baseGeojson;
  }, [mode, gameType, highlightedProvinceId]);

  // Bounding box and aspect ratio calculation
  const projection = useMemo(() => {
    const width = 500;
    const height = 750;

    let minLng = Infinity, maxLng = -Infinity;
    let minLat = Infinity, maxLat = -Infinity;

    geojson.features.forEach((f: any) => {
      if (!f.geometry) return;
      
      const processRing = (ring: number[][]) => {
        ring.forEach(p => {
          const lng = p[0];
          const lat = p[1];
          if (lng < minLng) minLng = lng;
          if (lng > maxLng) maxLng = lng;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        });
      };

      if (f.geometry.type === 'Polygon') {
        f.geometry.coordinates.forEach(processRing);
      } else if (f.geometry.type === 'MultiPolygon') {
        f.geometry.coordinates.forEach((poly: any) => poly.forEach(processRing));
      }
    });

    const lngRange = maxLng - minLng;
    const latRange = maxLat - minLat;
    const latAvg = (minLat + maxLat) / 2;
    const cosLatAvg = Math.cos((latAvg * Math.PI) / 180);

    const mapWidthVal = lngRange * cosLatAvg;
    const mapHeightVal = latRange;

    // Scaling factors to fit viewport with 4% padding
    const scale = Math.min(width / mapWidthVal, height / mapHeightVal) * 0.96;
    const xOffset = (width - mapWidthVal * scale) / 2;
    const yOffset = (height - mapHeightVal * scale) / 2;

    const project = (lng: number, lat: number) => {
      const x = (lng - minLng) * cosLatAvg * scale + xOffset;
      const y = height - ((lat - minLat) * scale + yOffset);
      return { x, y };
    };

    return { project, width, height };
  }, [geojson]);

  // Convert geojson features into SVG paths
  const paths = useMemo(() => {
    return geojson.features.map((f: any, idx: number) => {
      const id = f.properties.id;
      const name = f.properties.name;
      
      if (!f.geometry) return null;

      let d = '';

      const processRing = (ring: number[][]) => {
        const points = ring.map(p => projection.project(p[0], p[1]));
        if (points.length === 0) return '';
        return `M ${points[0].x},${points[0].y} ` + 
          points.slice(1).map(p => `L ${p.x},${p.y}`).join(' ') + ' Z';
      };

      if (f.geometry.type === 'Polygon') {
        d = f.geometry.coordinates.map(processRing).join(' ');
      } else if (f.geometry.type === 'MultiPolygon') {
        d = f.geometry.coordinates.map((poly: any) => poly.map(processRing).join(' ')).join(' ');
      }

      return {
        id,
        name,
        d,
        key: `${id}-${idx}`,
      };
    }).filter(p => p !== null);
  }, [geojson, projection]);

  // Determine state fill colors using CSS theme variables
  const getProvinceStyle = (id: string): React.CSSProperties => {
    const isHovered = id === hoveredId;

    // Shape mode — stark silhouette
    if (gameType === 'shape') {
      return { fill: 'var(--text-primary)', stroke: 'var(--border-color)' };
    }
    // Highlighted (Guess Name / Shape mode target)
    if (highlightedProvinceId && id === highlightedProvinceId) {
      return { fill: 'var(--map-province-highlight)', stroke: 'var(--background)' };
    }
    // Correctly guessed
    if (correctlyGuessedIds.has(id)) {
      return {
        fill: isHovered ? 'var(--map-province-hover)' : 'var(--map-province-correct)',
        stroke: 'var(--map-province-stroke)',
      };
    }
    // Incorrect attempt
    if (attemptsList.findIndex(a => a.provinceId === id) !== -1) {
      return {
        fill: isHovered ? 'var(--map-province-hover)' : 'var(--map-province-wrong)',
        stroke: 'var(--map-province-stroke)',
        strokeDasharray: '3,3',
      };
    }
    // Selected
    if (id === selectedId) {
      return { fill: 'var(--map-province-selected)', stroke: 'var(--background)' };
    }
    // Default
    return {
      fill: isHovered ? 'var(--map-province-hover)' : 'var(--map-province-default)',
      stroke: 'var(--map-province-stroke)',
    };
  };

  const handleMouseOut = () => {
    setHoveredId(null);
  };

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <div
        className="w-full max-w-[500px] relative overflow-visible rounded-[var(--radius-lg)] p-4 glass"
      >
        <svg
          viewBox={`0 0 ${projection.width} ${projection.height}`}
          className="w-full h-auto max-h-[65vh] relative overflow-visible"
          style={{ cursor: gameType === 'shape' ? 'default' : 'pointer' }}
        >
          <g>
            {paths.map(path => {
              if (!path) return null;
              const baseStyle = getProvinceStyle(path.id);
              return (
                <path
                  key={path.key}
                  d={path.d}
                  style={{
                    ...baseStyle,
                    strokeWidth: 0.6,
                    transition: 'fill 0.15s ease, stroke 0.15s ease',
                    outline: 'none',
                    cursor: gameType === 'shape' ? 'default' : 'pointer',
                  }}
                  onClick={gameType === 'shape' ? undefined : () => onProvinceClick(path.id)}
                  onMouseOver={gameType === 'shape' ? undefined : () => setHoveredId(path.id)}
                  onMouseOut={gameType === 'shape' ? undefined : handleMouseOut}
                />
              );
            })}
          </g>
        </svg>

      </div>
    </div>
  );
}
