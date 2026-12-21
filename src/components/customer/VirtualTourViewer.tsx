import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, MoveHorizontal, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react';
import { FLOORS, IMAGES, TOUR_HOTSPOTS } from '../../data/seedData';
import { FloorId, TourHotspot } from '../../types/noire';

interface VirtualTourViewerProps {
  initialFloor?: FloorId;
  onBookFromHotspot: (floorId: FloorId, tableId?: string) => void;
}

const PANORAMA_BY_FLOOR: Record<FloorId, string> = {
  F1: IMAGES.atrium360,
  F2: IMAGES.executive,
  F3: IMAGES.entertainment,
  ROOFTOP: IMAGES.rooftop,
};

export const VirtualTourViewer: React.FC<VirtualTourViewerProps> = ({
  initialFloor = 'F1',
  onBookFromHotspot,
}) => {
  const [floorId, setFloorId] = useState<FloorId>(initialFloor);
  const [panX, setPanX] = useState(50);
  const [zoom, setZoom] = useState(1.22);
  const [autoPan, setAutoPan] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<TourHotspot | null>(null);
  const dragStartRef = useRef<{ x: number; pan: number }>({ x: 0, pan: 50 });
  const directionRef = useRef(1);

  const hotspots = TOUR_HOTSPOTS.filter((h) => h.floorId === floorId);
  const currentFloor = FLOORS.find((f) => f.id === floorId) || FLOORS[0];

  useEffect(() => {
    setActiveHotspot(null);
    setPanX(50);
  }, [floorId]);

  useEffect(() => {
    if (!autoPan || dragging) return;
    const id = window.setInterval(() => {
      setPanX((prev) => {
        let next = prev + directionRef.current * 0.25;
        if (next >= 92) {
          directionRef.current = -1;
          next = 92;
        } else if (next <= 8) {
          directionRef.current = 1;
          next = 8;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(id);
  }, [autoPan, dragging]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    setAutoPan(false);
    dragStartRef.current = { x: e.clientX, pan: panX };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const next = Math.max(5, Math.min(95, dragStartRef.current.pan - dx * 0.12));
    setPanX(next);
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/8 overflow-x-auto">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFloorId(f.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                floorId === f.id
                  ? 'bg-[#D4AF72] text-[#0A0A0C]'
                  : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
              }`}
            >
              {f.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f.code}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPan((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs text-[#F5F2EC] bg-[#16161B] border border-white/10 rounded-lg hover:border-[#D4AF72]/50 transition-colors whitespace-nowrap"
          >
            {autoPan ? <Pause className="w-3.5 h-3.5 text-[#D4AF72]" /> : <Play className="w-3.5 h-3.5 text-[#D4AF72]" />}
            {autoPan ? 'หยุดหมุน' : 'หมุนอัตโนมัติ'}
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
            className="p-2 bg-[#16161B] border border-white/10 rounded-lg text-[#B7B0A3] hover:text-[#F5F2EC] transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            className="p-2 bg-[#16161B] border border-white/10 rounded-lg text-[#B7B0A3] hover:text-[#F5F2EC] transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Panoramic interactive stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full aspect-[16/8.5] min-h-[340px] rounded-xl overflow-hidden border border-[#D4AF72]/25 bg-[#0A0A0C] select-none touch-none ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className="absolute inset-0 transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${PANORAMA_BY_FLOOR[floorId]})`,
            backgroundSize: `${zoom * 145}% auto`,
            backgroundPosition: `${panX}% 50%`,
            backgroundRepeat: 'no-repeat',
          }}
        />
        {/* Measured scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

        {/* Hotspot pins */}
        {hotspots.map((hs) => {
          const offsetPercent = 50 + (hs.xPercent - panX) * 0.9;
          const visible = offsetPercent > 6 && offsetPercent < 94;
          if (!visible) return null;
          const isActive = activeHotspot?.id === hs.id;
          return (
            <button
              key={hs.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveHotspot(hs);
              }}
              style={{ left: `${offsetPercent}%`, top: `${hs.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-md border text-xs transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#D4AF72] text-[#0A0A0C] border-[#F5E1BE] font-medium'
                  : 'bg-[#0A0A0C]/85 text-[#F5F2EC] border-[#D4AF72]/60 hover:bg-[#1E1912]'
              }`}
            >
              {hs.title}
            </button>
          );
        })}

        {/* Bottom info overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
          <div className="pointer-events-auto">
            <div className="flex items-center gap-2 text-xs text-[#E7C996]">
              <Compass className="w-3.5 h-3.5" />
              <span>360° Virtual Tour</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{Math.round(panX * 3.6)}°</span>
            </div>
            <h3 className="text-lg md:text-xl font-medium text-[#F5F2EC] mt-1">
              {currentFloor.thaiTitle}
            </h3>
            <p className="text-xs text-[#B7B0A3] mt-0.5 flex items-center gap-1.5">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#D4AF72]" />
              ลากซ้าย-ขวาเพื่อสำรวจพื้นที่ และคลิกจุดสนใจเพื่อจองโต๊ะทันที
            </p>
          </div>

          {activeHotspot && (
            <div className="pointer-events-auto bg-[#111114]/95 border border-[#D4AF72]/40 rounded-lg p-3.5 max-w-xs w-full sm:w-auto">
              <div className="text-sm font-medium text-[#F5F2EC]">{activeHotspot.title}</div>
              <div className="text-xs text-[#B7B0A3] mt-0.5">{activeHotspot.subtitle}</div>
              <button
                type="button"
                onClick={() => onBookFromHotspot(floorId, activeHotspot.targetTableId)}
                className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#D4AF72] text-[#0A0A0C] rounded-md hover:bg-[#E7C996] transition-colors whitespace-nowrap"
              >
                <span>{activeHotspot.targetTableId ? `จองโต๊ะ ${activeHotspot.targetTableId}` : 'จองพื้นที่นี้'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
