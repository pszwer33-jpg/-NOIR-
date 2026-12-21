import React from 'react';
import { FloorId, TableStatus, VenueTable } from '../../types/noire';

interface FloorPlanCanvasProps {
  floorId: FloorId;
  tables: VenueTable[];
  selectedTableId?: string;
  onSelectTable: (table: VenueTable) => void;
  conflictTableIds?: Set<string>;
  guestFilter?: number;
  mode?: 'customer' | 'admin';
}

const STATUS_STYLE: Record<TableStatus, { bg: string; border: string; label: string; text: string }> = {
  Available: { bg: 'bg-[#1A241E]', border: 'border-emerald-500/50', text: 'text-emerald-300', label: 'ว่าง' },
  Reserved: { bg: 'bg-[#262015]', border: 'border-[#D4AF72]/60', text: 'text-[#E7C996]', label: 'จองแล้ว' },
  'Checked In': { bg: 'bg-[#1C212A]', border: 'border-sky-400/60', text: 'text-sky-300', label: 'Checked In' },
  'In Use': { bg: 'bg-[#2A1D1B]', border: 'border-amber-500/60', text: 'text-amber-300', label: 'ใช้งานอยู่' },
  Cleaning: { bg: 'bg-[#1F1F24]', border: 'border-neutral-500/50', text: 'text-neutral-300', label: 'ทำความสะอาด' },
  'Out of Service': { bg: 'bg-[#241618]', border: 'border-rose-500/50', text: 'text-rose-300', label: 'ปิดซ่อม' },
};

const LANDMARK_BY_FLOOR: Record<FloorId, { top: string; left?: string; right?: string; bottom?: string }> = {
  F1: { top: 'Grand Reception & Main Service Counter', left: 'Grand Lounge', right: 'Gallery Display', bottom: 'ทางเข้าหลัก · สุขุมวิท' },
  F2: { top: 'VIP Reception & Concierge Point', left: 'Executive Lounge', right: 'SIGNATURE Sanctuary', bottom: 'โถงลิฟต์ส่วนตัว' },
  F3: { top: 'Stage & Acoustic Performance Area', left: 'Premium Zone', right: 'VIP Balcony', bottom: 'Control Room · แสงเสียง' },
  ROOFTOP: { top: 'Bangkok Skyline · 180° City View', left: 'Basalt Bar', right: 'Private Terrace', bottom: 'ทางขึ้นจากชั้น 3' },
};

export const FloorPlanCanvas: React.FC<FloorPlanCanvasProps> = ({
  floorId,
  tables,
  selectedTableId,
  onSelectTable,
  conflictTableIds = new Set(),
  guestFilter = 0,
  mode = 'customer',
}) => {
  const landmark = LANDMARK_BY_FLOOR[floorId];

  return (
    <div className="w-full space-y-3">
      <div className="relative w-full aspect-[16/10] min-h-[340px] rounded-xl bg-[#0E0E12] border border-[#D4AF72]/20 overflow-hidden select-none">
        {/* Subtle architectural blueprint grid */}
        <div
          className="absolute inset-0 opacity-[0.14] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(212,175,114,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,114,0.28) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Top architectural feature (e.g. Stage / Skyline / Reception) */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-6 py-2 rounded-md bg-[#181512] border border-[#D4AF72]/35 text-xs text-[#E7C996] tracking-wide whitespace-nowrap">
          {landmark.top}
        </div>

        {/* Bottom landmark */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] text-[#817A6F] tracking-wide whitespace-nowrap">
          {landmark.bottom}
        </div>

        {/* Side subtle zone guides */}
        {landmark.left && (
          <div className="hidden sm:block absolute left-3 top-1/2 -translate-y-1/2 -rotate-90 origin-center text-[10px] text-[#817A6F]/80 tracking-widest uppercase whitespace-nowrap">
            {landmark.left}
          </div>
        )}
        {landmark.right && (
          <div className="hidden sm:block absolute right-3 top-1/2 -translate-y-1/2 rotate-90 origin-center text-[10px] text-[#817A6F]/80 tracking-widest uppercase whitespace-nowrap">
            {landmark.right}
          </div>
        )}

        {/* Interactive tables */}
        {tables.map((t) => {
          const isSelected = selectedTableId === t.id;
          const isConflict = conflictTableIds.has(t.id);
          const exceedsCapacity = guestFilter > 0 && (guestFilter > t.maxCapacity || guestFilter < t.minCapacity);
          const unavailableForCustomer =
            mode === 'customer' && (isConflict || t.status === 'Out of Service' || exceedsCapacity);
          const style = STATUS_STYLE[t.status];

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTable(t)}
              style={{ left: `${t.x}%`, top: `${t.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[74px] sm:min-w-[88px] px-2.5 py-2 rounded-lg border text-center transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-[#D4AF72] text-[#0A0A0C] border-[#F5E1BE] scale-105 z-20'
                  : unavailableForCustomer
                    ? 'bg-[#141418]/80 border-white/10 text-[#817A6F] opacity-65 hover:opacity-95 z-10'
                    : `${style.bg} ${style.border} ${style.text} hover:scale-105 z-10`
              }`}
            >
              <div className="font-mono tabular-nums text-xs sm:text-sm font-semibold leading-tight">
                {t.id}
              </div>
              <div className={`text-[10px] mt-0.5 tabular-nums whitespace-nowrap ${isSelected ? 'text-[#0A0A0C]/80' : 'text-[#B7B0A3]'}`}>
                {t.maxCapacity} ที่นั่ง
              </div>
              <div className={`text-[10px] mt-0.5 whitespace-nowrap ${isSelected ? 'text-[#0A0A0C] font-medium' : ''}`}>
                {mode === 'customer' && isConflict
                  ? 'มีจองเวลานี้'
                  : mode === 'customer' && exceedsCapacity
                    ? 'ที่นั่งไม่พอ'
                    : style.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Unboxed typographic legend (zero-pill discipline) */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#B7B0A3]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#1A241E] border border-emerald-500/60" />
          Available (ว่าง)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#262015] border border-[#D4AF72]/70" />
          Reserved (จองแล้ว)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#1C212A] border border-sky-400/70" />
          Checked In
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#2A1D1B] border border-amber-500/70" />
          In Use
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#1F1F24] border border-neutral-500/60" />
          Cleaning
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#241618] border border-rose-500/60" />
          Out of Service
        </span>
      </div>
    </div>
  );
};
