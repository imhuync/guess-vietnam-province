import React, { useMemo, useState, useEffect, useRef } from 'react';
import geojson63 from '../data/vietnam-geojson-63.json';
import geojson34 from '../data/vietnam-geojson-34.json';
import { GameMode, GameType, GuessAttempt, Province } from '../hooks/useGameState';
import { IconZoomIn, IconZoomOut, IconRefresh } from '@tabler/icons-react';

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
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);

  // Reset zoom on mode, round, or gameType changes
  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [mode, highlightedProvinceId, gameType]);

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
    const scaleVal = Math.min(width / mapWidthVal, height / mapHeightVal) * 0.96;
    const xOffset = (width - mapWidthVal * scaleVal) / 2;
    const yOffset = (height - mapHeightVal * scaleVal) / 2;

    const project = (lng: number, lat: number) => {
      const x = (lng - minLng) * cosLatAvg * scaleVal + xOffset;
      const y = height - ((lat - minLat) * scaleVal + yOffset);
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

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setScale(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (scale <= 1) return;
    setIsDragging(true);
    hasDraggedRef.current = false;
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    hasDraggedRef.current = true;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (scale <= 1) return;
    setIsDragging(true);
    hasDraggedRef.current = false;
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - offset.x, y: touch.clientY - offset.y });
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    hasDraggedRef.current = true;
    const touch = e.touches[0];
    setOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <div
        className="w-full max-w-[500px] relative overflow-hidden rounded-[var(--radius-lg)] p-4 glass"
      >
        <svg
          viewBox={`0 0 ${projection.width} ${projection.height}`}
          className="w-full h-auto max-h-[65vh] relative overflow-visible"
          style={{
            cursor: gameType === 'shape'
              ? 'default'
              : scale > 1
                ? (isDragging ? 'grabbing' : 'grab')
                : 'pointer',
            touchAction: scale > 1 ? 'none' : 'auto'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <g
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: 'center',
              transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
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
                  onClick={gameType === 'shape' ? undefined : (e) => {
                    // Prevent trigger click when dragging
                    if (hasDraggedRef.current) return;
                    onProvinceClick(path.id);
                  }}
                  onMouseOver={gameType === 'shape' ? undefined : () => setHoveredId(path.id)}
                  onMouseOut={gameType === 'shape' ? undefined : handleMouseOut}
                />
              );
            })}
          </g>
        </svg>

        {/* Zoom controls */}
        {gameType !== 'shape' && (
          <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-20">
            {scale > 1 && (
              <button
                onClick={handleResetZoom}
                className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border cursor-pointer select-none transition-colors duration-150 bg-[var(--surface-1)] hover:bg-[var(--card-hover)] text-[var(--text-secondary)] border-[var(--border-color)] shadow-sm"
                title="Đặt lại bản đồ"
              >
                <IconRefresh size={14} stroke={1.8} />
              </button>
            )}
            <button
              onClick={handleZoomIn}
              className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border cursor-pointer select-none transition-colors duration-150 bg-[var(--surface-1)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] border-[var(--border-color)] shadow-sm"
              title="Phóng to"
            >
              <IconZoomIn size={15} stroke={1.8} />
            </button>
            <button
              onClick={handleZoomOut}
              className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-sm)] border cursor-pointer select-none transition-colors duration-150 bg-[var(--surface-1)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] border-[var(--border-color)] shadow-sm"
              title="Thu nhỏ"
            >
              <IconZoomOut size={15} stroke={1.8} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
