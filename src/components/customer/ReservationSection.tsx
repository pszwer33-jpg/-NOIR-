import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Users } from 'lucide-react';
import {
  FLOORS,
  TIME_SLOTS,
  TODAY_BD,
  addDays,
  timeToBusinessOffset,
} from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import { BookingChannel, FloorId, Reservation, VenueTable } from '../../types/noire';
import { FloorPlanCanvas } from '../common/FloorPlanCanvas';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface ReservationSectionProps {
  preselectedFloor?: FloorId;
  preselectedTableId?: string;
}

export const ReservationSection: React.FC<ReservationSectionProps> = ({
  preselectedFloor = 'F3',
  preselectedTableId,
}) => {
  const { tables, members, activeMemberId, hasConflict, createReservation, settings } = useNoire();

  const [floorId, setFloorId] = useState<FloorId>(preselectedFloor);
  const [businessDate, setBusinessDate] = useState<string>(TODAY_BD);
  const [startTime, setStartTime] = useState<string>('22:00');
  const [endTime, setEndTime] = useState<string>('01:00');
  const [guests, setGuests] = useState<number>(4);
  const [selectedTableId, setSelectedTableId] = useState<string>(preselectedTableId || '');
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [channel, setChannel] = useState<BookingChannel>('Website');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [useActiveMember, setUseActiveMember] = useState<boolean>(true);
  const [pdpaOk, setPdpaOk] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  const activeMember = useMemo(
    () => members.find((m) => m.memberId === activeMemberId && m.status === 'Active'),
    [members, activeMemberId]
  );

  React.useEffect(() => {
    if (preselectedFloor) setFloorId(preselectedFloor);
  }, [preselectedFloor]);

  React.useEffect(() => {
    if (preselectedTableId) {
      setSelectedTableId(preselectedTableId);
      const t = tables.find((x) => x.id === preselectedTableId);
      if (t) {
        setFloorId(t.floorId);
        if (guests > t.maxCapacity) setGuests(t.maxCapacity);
        if (guests < t.minCapacity) setGuests(t.minCapacity);
      }
    }
  }, [preselectedTableId]);

  const floorTables = useMemo(
    () => tables.filter((t) => t.floorId === floorId),
    [tables, floorId]
  );

  const conflictTableIds = useMemo(() => {
    const set = new Set<string>();
    const sOff = timeToBusinessOffset(startTime);
    const eOff = timeToBusinessOffset(endTime);
    if (eOff <= sOff) return set;
    floorTables.forEach((t) => {
      if (hasConflict(t.id, businessDate, startTime, endTime)) {
        set.add(t.id);
      }
    });
    return set;
  }, [floorTables, businessDate, startTime, endTime, hasConflict]);

  const selectedTable: VenueTable | undefined = tables.find((t) => t.id === selectedTableId);

  const validEndSlots = TIME_SLOTS.filter(
    (slot) => timeToBusinessOffset(slot) > timeToBusinessOffset(startTime)
  );

  const handleStartChange = (val: string) => {
    setStartTime(val);
    const sOff = timeToBusinessOffset(val);
    const eOff = timeToBusinessOffset(endTime);
    if (eOff <= sOff) {
      const next = TIME_SLOTS.find((t) => timeToBusinessOffset(t) >= Math.min(360, sOff + 120)) || '03:00';
      setEndTime(next);
    }
  };

  const handleSelectTable = (t: VenueTable) => {
    setSelectedTableId(t.id);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedTable) {
      setErrorMsg('กรุณาเลือกโต๊ะบนแผนผังก่อนยืนยันการจอง');
      return;
    }
    const finalName = useActiveMember && activeMember ? activeMember.fullName : customerName;
    const finalPhone = useActiveMember && activeMember ? activeMember.phone : phone;
    const finalEmail = useActiveMember && activeMember ? activeMember.email : email;

    if (!finalName.trim() || !finalPhone.trim()) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุล และหมายเลขโทรศัพท์ให้ครบถ้วน');
      return;
    }
    if (!pdpaOk) {
      setErrorMsg('กรุณายอมรับเงื่อนไขความคุ้มครองข้อมูลส่วนบุคคล (PDPA)');
      return;
    }

    const res = createReservation({
      customerName: finalName,
      phone: finalPhone,
      email: finalEmail,
      memberId: useActiveMember && activeMember ? activeMember.memberId : undefined,
      memberTier: useActiveMember && activeMember ? activeMember.tier : 'Guest',
      businessDate,
      startTime,
      endTime,
      guests,
      floorId: selectedTable.floorId,
      zoneId: selectedTable.zoneId,
      tableId: selectedTable.id,
      specialRequests,
      channel,
    });

    if (!res.ok) {
      setErrorMsg(res.error || 'ไม่สามารถทำการจองได้');
      return;
    }
    if (res.booking) setConfirmed(res.booking);
  };

  const maxDate = addDays(TODAY_BD, settings.maxAdvanceDays);
  const currentFloor = FLOORS.find((f) => f.id === floorId) || FLOORS[0];
  const isAfterMidnight = startTime.startsWith('0');

  if (confirmed) {
    const t = tables.find((x) => x.id === confirmed.tableId);
    const f = FLOORS.find((x) => x.id === confirmed.floorId);
    return (
      <div className="noire-card-gold rounded-xl p-6 md:p-10 max-w-3xl mx-auto">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-8 h-8 text-[#D4AF72] shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-[#E7C996] tracking-wide">ยืนยันบันทึกการจองเรียบร้อย</div>
            <h3 className="font-display text-3xl text-[#F5F2EC] mt-1">
              Booking ID: <span className="font-mono text-2xl">{confirmed.bookingId}</span>
            </h3>
            <p className="text-sm text-[#B7B0A3] mt-2">
              ระบบได้ส่งการแจ้งเตือนผ่าน {confirmed.channel} และเชื่อมโยงกับตารางจัดการโต๊ะแบบเรียลไทม์แล้ว
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pt-6 border-t border-white/10">
          {t && (
            <div className="rounded-lg overflow-hidden border border-white/10 aspect-[4/3]">
              <ImageWithFallback
                src={t.imageUrl}
                alt={`${f?.thaiTitle} โต๊ะ ${t.id}`}
                fallbackTitle={`${t.zoneName} · ${t.id}`}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-white/8">
              <span className="text-[#817A6F]">ชื่อลูกค้า</span>
              <span className="text-[#F5F2EC] font-medium">{confirmed.customerName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/8">
              <span className="text-[#817A6F]">ระดับสมาชิก</span>
              <span className="text-[#E7C996]">{confirmed.memberTier}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/8">
              <span className="text-[#817A6F]">Business Date</span>
              <span className="font-mono tabular-nums text-[#F5F2EC]">{confirmed.businessDate}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/8">
              <span className="text-[#817A6F]">เวลาบริการ</span>
              <span className="font-mono tabular-nums text-[#F5F2EC]">
                {confirmed.startTime}–{confirmed.endTime} น.
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/8">
              <span className="text-[#817A6F]">พื้นที่ / โต๊ะ</span>
              <span className="text-[#F5F2EC] font-mono tabular-nums">
                {f?.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f?.code}`} · {confirmed.tableId} ({confirmed.guests} ท่าน)
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#817A6F]">สถานะ</span>
              <span className="text-[#E7C996] font-medium">{confirmed.status}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setSelectedTableId('');
            }}
            className="px-5 py-2.5 text-sm font-medium bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors whitespace-nowrap"
          >
            จองโต๊ะเพิ่มเติม
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Parameter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pb-6 border-b border-white/10">
        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-[#B7B0A3]">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF72]" />
            Business Date (จองล่วงหน้าได้ 30 วัน)
          </span>
          <input
            type="date"
            value={businessDate}
            min={TODAY_BD}
            max={maxDate}
            onChange={(e) => setBusinessDate(e.target.value)}
            className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
          />
        </label>

        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-[#B7B0A3]">
            <Clock className="w-3.5 h-3.5 text-[#D4AF72]" />
            เวลาเริ่มต้น (21:00–02:30)
          </span>
          <select
            value={startTime}
            onChange={(e) => handleStartChange(e.target.value)}
            className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            {TIME_SLOTS.slice(0, -1).map((t) => (
              <option key={t} value={t}>
                {t} น. {t.startsWith('0') ? '(หลังเที่ยงคืน)' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-[#B7B0A3]">
            <Clock className="w-3.5 h-3.5 text-[#D4AF72]" />
            เวลาสิ้นสุด (ปิด 03:00 น.)
          </span>
          <select
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full px-3 py-2.5 text-sm font-mono tabular-nums bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            {validEndSlots.map((t) => (
              <option key={t} value={t}>
                {t} น.
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs text-[#B7B0A3]">
            <Users className="w-3.5 h-3.5 text-[#D4AF72]" />
            จำนวนผู้เข้าร่วม
          </span>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2.5 text-sm tabular-nums bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n} ท่าน
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="text-xs text-[#B7B0A3] block">ช่องทางการจอง</span>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as BookingChannel)}
            className="w-full px-3 py-2.5 text-sm bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            <option value="Website">Website</option>
            <option value="Mobile Web">Mobile Web</option>
            <option value="LINE Official Account">LINE Official Account</option>
            <option value="Concierge">Concierge</option>
            <option value="Reception">Reception</option>
          </select>
        </label>
      </div>

      {/* Business Date notice */}
      <div className="text-xs text-[#B7B0A3] flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-[#E7C996]">กติกา Business Date:</span>
        <span>
          รอบบริการ {businessDate} ครอบคลุมตั้งแต่ 21:00 น. จนถึง 03:00 น. ของวันถัดไป
          {isAfterMidnight ? ' (เวลาที่เลือกหลังเที่ยงคืนยังคงนับเป็นรอบคืนนี้)' : ''}
        </span>
        <span aria-hidden="true">·</span>
        <span>ป้องกันการจองโต๊ะซ้อนทับอัตโนมัติ</span>
      </div>

      {/* Main Split: Floor Plan + Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/8 overflow-x-auto">
              {FLOORS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFloorId(f.id);
                    setSelectedTableId('');
                  }}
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
            <div className="text-xs text-[#B7B0A3]">{currentFloor.thaiTitle}</div>
          </div>

          <FloorPlanCanvas
            floorId={floorId}
            tables={floorTables}
            selectedTableId={selectedTableId}
            onSelectTable={handleSelectTable}
            conflictTableIds={conflictTableIds}
            guestFilter={guests}
            mode="customer"
          />

          {/* Compact table list for quick comparison (showcases exact Floor 3 E01-E09 seats) */}
          <div className="pt-2">
            <div className="text-xs text-[#817A6F] mb-3">
              รายการโต๊ะใน {currentFloor.thaiTitle} ({floorTables.length} โต๊ะ)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {floorTables.map((t) => {
                const isConflict = conflictTableIds.has(t.id);
                const isSel = selectedTableId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTable(t)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      isSel
                        ? 'bg-[#262015] border-[#D4AF72] text-[#F5F2EC]'
                        : 'bg-[#121216] border-white/8 hover:border-[#D4AF72]/40 text-[#B7B0A3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-sm font-medium text-[#F5F2EC]">
                        {t.id}
                      </span>
                      <span className="text-[11px] tabular-nums text-[#E7C996]">
                        {t.maxCapacity} ที่นั่ง
                      </span>
                    </div>
                    <div className="text-[11px] text-[#817A6F] mt-1 truncate">
                      {t.zoneName} · {isConflict ? 'มีจองเวลานี้' : t.status}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Table Preview & Reservation Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 noire-card-surface rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs text-[#E7C996]">สรุปรายการจอง</div>
            <h3 className="text-xl font-medium text-[#F5F2EC] mt-1">
              {selectedTable ? `โต๊ะ ${selectedTable.id} · ${selectedTable.zoneName}` : 'เลือกโต๊ะจากแผนผัง'}
            </h3>
          </div>

          {selectedTable ? (
            <div className="space-y-3">
              <div className="rounded-lg overflow-hidden aspect-[16/9] border border-white/10">
                <ImageWithFallback
                  src={selectedTable.imageUrl}
                  alt={`ภาพโซน ${selectedTable.zoneName} โต๊ะ ${selectedTable.id}`}
                  fallbackTitle={`${selectedTable.zoneName} · ${selectedTable.id}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#B7B0A3]">
                <span>{selectedTable.tableType}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {selectedTable.minCapacity}–{selectedTable.maxCapacity} ที่นั่ง
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#E7C996]">
                  ขั้นต่ำ ฿{selectedTable.minSpendThb.toLocaleString()}
                </span>
              </div>
              {selectedTable.notes && (
                <div className="text-xs text-[#817A6F]">{selectedTable.notes}</div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-lg bg-[#0E0E12] border border-dashed border-white/12 text-center text-xs text-[#817A6F]">
              คลิกหมายเลขโต๊ะบนแผนผังด้านซ้ายเพื่อชมภาพจริงและตรวจสอบความจุ
            </div>
          )}

          {activeMember && (
            <div className="pt-2 border-t border-white/8">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useActiveMember}
                  onChange={(e) => setUseActiveMember(e.target.checked)}
                  className="mt-0.5 accent-[#D4AF72]"
                />
                <span className="text-xs text-[#B7B0A3] leading-relaxed">
                  จองในนามสมาชิก <strong className="text-[#F5F2EC]">{activeMember.fullName}</strong>{' '}
                  ({activeMember.memberId} · NOIRÉ {activeMember.tier})
                  {activeMember.tier !== 'BLACK' && (
                    <span className="block text-[#E7C996] mt-0.5">
                      ได้รับสิทธิ์จองล่วงหน้าและยืนยันอัตโนมัติ (VVIP Priority)
                    </span>
                  )}
                </span>
              </label>
            </div>
          )}

          {(!useActiveMember || !activeMember) && (
            <div className="space-y-3 pt-2 border-t border-white/8">
              <input
                type="text"
                placeholder="ชื่อ-นามสกุลผู้จอง *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  placeholder="เบอร์โทรศัพท์ *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
                />
                <input
                  type="email"
                  placeholder="อีเมล (ไม่บังคับ)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
                />
              </div>
            </div>
          )}

          <textarea
            rows={2}
            placeholder="คำขอเพิ่มเติม (เช่น การจัดดอกไม้ อาหารที่แพ้ รอบดนตรี)"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F] resize-none"
          />

          <label className="flex items-start gap-2.5 text-xs text-[#817A6F] cursor-pointer">
            <input
              type="checkbox"
              checked={pdpaOk}
              onChange={(e) => setPdpaOk(e.target.checked)}
              className="mt-0.5 accent-[#D4AF72]"
            />
            <span>ยินยอมให้ NOIRÉ จัดเก็บข้อมูลการจองตามนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA v{settings.pdpaPolicyVersion})</span>
          </label>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-5 text-sm font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors whitespace-nowrap cursor-pointer"
          >
            ยืนยันการจองโต๊ะ
          </button>
        </form>
      </div>
    </div>
  );
};
