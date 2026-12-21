import React, { useMemo, useState } from 'react';
import { ArrowRight, Bell, Clock, Compass, Eye, Menu, X } from 'lucide-react';
import { FLOORS, IMAGES, TIME_SLOTS, timeToBusinessOffset } from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import { FloorId, GalleryItem } from '../../types/noire';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { MembershipSection } from './MembershipSection';
import { ReservationSection } from './ReservationSection';
import { VirtualTourViewer } from './VirtualTourViewer';

type CustomerTab = 'home' | 'gallery' | 'reserve' | 'membership' | 'history';

interface CustomerPortalProps {
  onOpenAdmin: () => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ onOpenAdmin }) => {
  const { gallery, reservations, notifications, extendReservation, updateReservationStatus, markNotificationRead } =
    useNoire();

  const [tab, setTab] = useState<CustomerTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [galleryMode, setGalleryMode] = useState<'photos' | 'tour'>('photos');
  const [galleryFloorFilter, setGalleryFloorFilter] = useState<'ALL' | FloorId>('ALL');
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [bookFloor, setBookFloor] = useState<FloorId>('F3');
  const [bookTableId, setBookTableId] = useState<string | undefined>(undefined);
  const [extendError, setExtendError] = useState<string>('');

  const approvedGallery = useMemo(
    () =>
      gallery
        .filter((g) => g.approvalStatus === 'Approved')
        .filter((g) => (galleryFloorFilter === 'ALL' ? true : g.floorId === galleryFloorFilter)),
    [gallery, galleryFloorFilter]
  );

  const customerNotifications = useMemo(
    () => notifications.filter((n) => n.audience === 'Customer'),
    [notifications]
  );

  const goReserve = (floorId: FloorId = 'F3', tableId?: string) => {
    setBookFloor(floorId);
    setBookTableId(tableId);
    setTab('reserve');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navTo = (next: CustomerTab) => {
    setTab(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExtend = (bookingId: string, currentEnd: string) => {
    setExtendError('');
    const curOff = timeToBusinessOffset(currentEnd);
    const nextSlot = TIME_SLOTS.find((s) => timeToBusinessOffset(s) === curOff + 60);
    if (!nextSlot) {
      setExtendError(`ไม่สามารถต่อเวลา ${bookingId} เกินเวลาปิดร้าน 03:00 น.`);
      return;
    }
    const res = extendReservation(bookingId, nextSlot);
    if (!res.ok) setExtendError(res.error || 'ต่อเวลาไม่สำเร็จ');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F2EC] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#0A0A0C]/92 backdrop-blur-md border-b border-white/8">
        <div className="max-w-[1320px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navTo('home')}
            className="font-display text-2xl tracking-[0.22em] text-[#E7C996] whitespace-nowrap shrink-0 cursor-pointer"
          >
            NOIRÉ
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm text-[#B7B0A3]">
            {[
              { id: 'home', label: 'หน้าแรก' },
              { id: 'gallery', label: 'แกลเลอรี' },
              { id: 'membership', label: 'สมาชิก' },
              { id: 'history', label: 'ประวัติการจอง' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navTo(item.id as CustomerTab)}
                className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id
                    ? 'text-[#F5F2EC] border-[#D4AF72]'
                    : 'border-transparent hover:text-[#F5F2EC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="py-1 border-b border-transparent text-[#B7B0A3] hover:text-[#E7C996] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ระบบบริหาร
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => goReserve('F3')}
              className="px-5 py-2 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              จองโต๊ะ
            </button>
            <button
              type="button"
              aria-label="เปิดเมนู"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#B7B0A3] hover:text-[#F5F2EC]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#111114] border-b border-white/10 px-5 py-4 space-y-2">
            {[
              { id: 'home', label: 'หน้าแรก' },
              { id: 'gallery', label: 'แกลเลอรี & 360° Tour' },
              { id: 'reserve', label: 'จองโต๊ะ' },
              { id: 'membership', label: 'สมาชิก NOIRÉ' },
              { id: 'history', label: 'ประวัติการจอง & แจ้งเตือน' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navTo(item.id as CustomerTab)}
                className={`block w-full text-left py-2.5 text-sm border-b border-white/6 ${
                  tab === item.id ? 'text-[#E7C996]' : 'text-[#B7B0A3]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="block w-full text-left py-2.5 text-sm text-[#E7C996]"
            >
              เปิดระบบบริหาร (Admin Dashboard)
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {tab === 'home' && (
          <div>
            {/* Cinematic Full-Bleed Hero */}
            <section className="relative w-full min-h-[76vh] flex items-end overflow-hidden border-b border-white/8">
              <ImageWithFallback
                src={IMAGES.grand}
                alt="NOIRÉ Grand Lounge & Premium Dining Bangkok"
                fallbackTitle="NOIRÉ Grand Lounge"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/55 to-black/30" />

              <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 md:px-8 pb-16 md:pb-20 pt-28">
                <div className="max-w-2xl space-y-5">
                  <div className="text-xs text-[#E7C996] tracking-wide">
                    Bangkok · Luxury Lounge & Dining · เปิดทุกวัน 21:00–03:00 น.
                  </div>
                  <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#F5F2EC] leading-[1.04] tracking-tight">
                    Beyond The Ordinary.
                  </h1>
                  <p className="text-sm sm:text-base text-[#B7B0A3] max-w-xl leading-relaxed">
                    จุดหมายแห่งการพักผ่อนระดับพรีเมียม 3 ชั้นพร้อมดาดฟ้า NOIRÉ SKY ใจกลางกรุงเทพฯ
                    ผสานสถาปัตยกรรมหินอ่อนสีดำ ไม้ Walnut เข้ม ทอง Champagne และเครื่องดื่ม Botanical ไร้แอลกอฮอล์
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => goReserve('F3')}
                      className="px-6 py-3 text-sm font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <span>จองโต๊ะล่วงหน้า</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGalleryMode('tour');
                        navTo('gallery');
                      }}
                      className="px-5 py-3 text-sm text-[#F5F2EC] border border-white/20 rounded-lg hover:border-[#D4AF72]/60 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-[#D4AF72]" />
                      <span>สำรวจ 360° Virtual Tour</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-Width 4-Column Highlights Strip below Hero */}
            <section className="border-b border-white/8 bg-[#0E0E12]">
              <div className="max-w-[1320px] mx-auto px-5 md:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/8">
                {[
                  { label: 'โครงสร้างอาคาร', value: '3 ชั้น + Rooftop' },
                  { label: 'พื้นที่ให้บริการ', value: '>500 ตร.ม.' },
                  { label: 'เวลาเปิดบริการ', value: '21:00–03:00 น.' },
                  { label: 'ระดับสมาชิกพิเศษ', value: 'BLACK · GOLD · SIGNATURE' },
                ].map((stat) => (
                  <div key={stat.label} className="py-6 px-4 first:pl-0 last:pr-0">
                    <div className="text-xs text-[#817A6F]">{stat.label}</div>
                    <div className="font-mono tabular-nums text-base md:text-lg text-[#F5F2EC] mt-1">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4-Floor Editorial Showcase */}
            <section className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 space-y-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="text-xs text-[#E7C996]">01. โครงสร้างพื้นที่ภายในอาคาร</div>
                  <h2 className="font-display text-3xl md:text-5xl text-[#F5F2EC] mt-2">
                    สี่มิติแห่งค่ำคืนเหนือระดับ
                  </h2>
                </div>
                <p className="text-sm text-[#B7B0A3] max-w-md">
                  แต่ละชั้นถูกออกแบบเพื่อรองรับวัตถุประสงค์เฉพาะตัว ตั้งแต่ห้องอาหารหลัก เลานจ์ส่วนตัว ฮอลล์การแสดง จนถึงวิวเมืองบนดาดฟ้า
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {FLOORS.map((floor, idx) => (
                  <div
                    key={floor.id}
                    className={`group rounded-xl overflow-hidden noire-card-surface flex flex-col ${
                      idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5'
                    }`}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <ImageWithFallback
                        src={floor.heroImage}
                        alt={floor.thaiTitle}
                        fallbackTitle={floor.thaiTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 text-xs text-[#E7C996] font-mono tabular-nums">
                        {floor.code === 'SKY' ? 'ROOFTOP' : `FLOOR ${floor.code}`} · {floor.areaSqm} ตร.ม.
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2">
                        <h3 className="text-xl font-medium text-[#F5F2EC]">{floor.thaiTitle}</h3>
                        <p className="text-sm text-[#B7B0A3] leading-relaxed">{floor.subtitle}</p>
                        <div className="text-xs text-[#817A6F] pt-1 leading-relaxed">
                          {floor.zones.map((z) => z.name).join(' · ')}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/8">
                        <button
                          type="button"
                          onClick={() => goReserve(floor.id)}
                          className="text-xs font-medium text-[#E7C996] hover:text-[#F5F2EC] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>เลือกโต๊ะชั้นนี้</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryFloorFilter(floor.id);
                            setGalleryMode('photos');
                            navTo('gallery');
                          }}
                          className="text-xs text-[#B7B0A3] hover:text-[#F5F2EC] transition-colors cursor-pointer"
                        >
                          ชมภาพแกลเลอรี
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Culinary & Zero-Proof Spotlight */}
            <section className="border-y border-white/8 bg-[#0E0E12]">
              <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-6 rounded-xl overflow-hidden border border-white/10 min-h-[300px]">
                  <ImageWithFallback
                    src={IMAGES.culinary}
                    alt="NOIRÉ Fine Dining & Zero-Proof Botanicals"
                    fallbackTitle="Culinary & Zero-Proof"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <div className="text-xs text-[#E7C996]">02. รสชาติและประสบการณ์ยามค่ำคืน</div>
                  <h2 className="font-display text-3xl md:text-5xl text-[#F5F2EC] leading-tight">
                    Fine Dining & เครื่องดื่ม Botanical ไร้แอลกอฮอล์
                  </h2>
                  <p className="text-sm text-[#B7B0A3] leading-relaxed">
                    ทุกจานอาหารและเครื่องดื่มถูกออกแบบให้ดื่มด่ำได้ยาวนานตั้งแต่ 21:00 ถึง 03:00 น.
                    ด้วยศาสตร์การสกัดสมุนไพร ชาอู่หลงสกัดเย็น และวัตถุดิบตามฤดูกาล ปราศจากแอลกอฮอล์โดยสมบูรณ์
                  </p>
                  <div className="grid grid-cols-2 gap-5 pt-2 border-t border-white/10">
                    <div>
                      <div className="text-sm text-[#F5F2EC] font-medium">Zero-Proof Reserve</div>
                      <div className="text-xs text-[#817A6F] mt-1">สกัดเย็น 18 ชม. เสิร์ฟในแก้วคริสตัล</div>
                    </div>
                    <div>
                      <div className="text-sm text-[#F5F2EC] font-medium">Acoustic Jazz Night</div>
                      <div className="text-xs text-[#817A6F] mt-1">แสดงสดชั้น 3 ทุกคืน 22:30 น.</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navTo('membership')}
                      className="px-6 py-3 text-sm font-medium border border-[#D4AF72]/60 text-[#E7C996] rounded-lg hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors cursor-pointer"
                    >
                      ดูสิทธิพิเศษสมาชิก NOIRÉ
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === 'gallery' && (
          <section className="max-w-[1320px] mx-auto px-5 md:px-8 py-12 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <div className="text-xs text-[#E7C996]">Gallery & 360° Virtual Tour</div>
                <h1 className="font-display text-4xl text-[#F5F2EC] mt-1">สำรวจพื้นที่และมุมโต๊ะจริง</h1>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => setGalleryMode('photos')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    galleryMode === 'photos' ? 'bg-[#D4AF72] text-[#0A0A0C]' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
                  }`}
                >
                  ภาพพื้นที่และโต๊ะ
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryMode('tour')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    galleryMode === 'tour' ? 'bg-[#D4AF72] text-[#0A0A0C]' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
                  }`}
                >
                  360° Virtual Tour
                </button>
              </div>
            </div>

            {galleryMode === 'tour' ? (
              <VirtualTourViewer onBookFromHotspot={(f, t) => goReserve(f, t)} />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'ALL', label: 'ทุกชั้น' },
                    ...FLOORS.map((f) => ({ id: f.id, label: f.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f.code}` })),
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGalleryFloorFilter(item.id as 'ALL' | FloorId)}
                      className={`px-3.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap ${
                        galleryFloorFilter === item.id
                          ? 'bg-[#D4AF72] text-[#0A0A0C] border-[#D4AF72] font-medium'
                          : 'bg-[#16161B] text-[#B7B0A3] border-white/10 hover:text-[#F5F2EC]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {approvedGallery.map((item) => (
                    <div
                      key={item.id}
                      className="noire-card-surface rounded-xl overflow-hidden flex flex-col group"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="relative aspect-[16/10] overflow-hidden cursor-pointer text-left"
                      >
                        <ImageWithFallback
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.zoneName}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                          <Eye className="w-6 h-6 text-[#F5F2EC] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="text-[11px] text-[#817A6F]">
                            {item.floorId === 'ROOFTOP' ? 'NOIRÉ SKY' : item.floorId} · {item.zoneName}
                            {item.tableId ? ` · โต๊ะ ${item.tableId}` : ''}
                            {item.recommended ? ' · Recommended' : ''}
                          </div>
                          <h3 className="text-base font-medium text-[#F5F2EC] mt-1">{item.title}</h3>
                          <p className="text-xs text-[#B7B0A3] mt-1.5 leading-relaxed">{item.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => goReserve(item.floorId, item.tableId)}
                          className="w-full py-2 text-xs font-medium border border-[#D4AF72]/40 text-[#E7C996] rounded-lg hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors cursor-pointer"
                        >
                          {item.tableId ? `จองโต๊ะ ${item.tableId}` : 'จองพื้นที่นี้'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'reserve' && (
          <section className="max-w-[1320px] mx-auto px-5 md:px-8 py-12 space-y-8">
            <div className="border-b border-white/10 pb-6">
              <div className="text-xs text-[#E7C996]">Reservation System</div>
              <h1 className="font-display text-4xl text-[#F5F2EC] mt-1">จองโต๊ะและเลือกมุมที่นั่ง</h1>
              <p className="text-sm text-[#B7B0A3] mt-1">
                เปิดบริการทุกวัน 21:00–03:00 น. · ตรวจสอบความจุและเวลาซ้อนทับแบบเรียลไทม์ก่อนยืนยัน
              </p>
            </div>
            <ReservationSection preselectedFloor={bookFloor} preselectedTableId={bookTableId} />
          </section>
        )}

        {tab === 'membership' && (
          <section className="max-w-[1320px] mx-auto px-5 md:px-8 py-12 space-y-8">
            <div className="border-b border-white/10 pb-6">
              <div className="text-xs text-[#E7C996]">NOIRÉ Membership</div>
              <h1 className="font-display text-4xl text-[#F5F2EC] mt-1">ระบบสมาชิกและบัตรดิจิทัล</h1>
            </div>
            <MembershipSection />
          </section>
        )}

        {tab === 'history' && (
          <section className="max-w-[1320px] mx-auto px-5 md:px-8 py-12 space-y-10">
            <div className="border-b border-white/10 pb-6">
              <div className="text-xs text-[#E7C996]">Booking History & Notifications</div>
              <h1 className="font-display text-4xl text-[#F5F2EC] mt-1">ประวัติการจองและการแจ้งเตือน</h1>
            </div>

            {extendError && (
              <div className="p-3.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                {extendError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-3">
                <h2 className="text-lg font-medium text-[#F5F2EC]">รายการจองล่าสุด</h2>
                <div className="overflow-x-auto noire-card-surface rounded-xl">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-[#817A6F] border-b border-white/10">
                      <tr>
                        <th className="py-3 px-4 font-normal">Booking ID</th>
                        <th className="py-3 px-4 font-normal">วันที่ / เวลา</th>
                        <th className="py-3 px-4 font-normal">โต๊ะ</th>
                        <th className="py-3 px-4 font-normal">สถานะ</th>
                        <th className="py-3 px-4 font-normal text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/6">
                      {reservations.slice(0, 8).map((r) => (
                        <tr key={r.bookingId} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4">
                            <div className="font-mono tabular-nums text-xs text-[#E7C996]">{r.bookingId}</div>
                            <div className="text-xs text-[#B7B0A3] mt-0.5">{r.customerName}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#F5F2EC]">
                            <div>{r.businessDate}</div>
                            <div className="text-[#817A6F] mt-0.5">
                              {r.startTime}–{r.endTime} น.
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#F5F2EC] font-mono tabular-nums">
                            {r.tableId} · {r.guests} ท่าน
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#E7C996]">{r.status}</td>
                          <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                            {['Confirmed', 'Checked In', 'In Service'].includes(r.status) && r.endTime !== '03:00' && (
                              <button
                                type="button"
                                onClick={() => handleExtend(r.bookingId, r.endTime)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-[#D4AF72]/40 text-[#E7C996] rounded hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors cursor-pointer"
                              >
                                <Clock className="w-3 h-3" />
                                ต่อเวลา +1 ชม.
                              </button>
                            )}
                            {['Pending', 'Confirmed'].includes(r.status) && (
                              <button
                                type="button"
                                onClick={() => updateReservationStatus(r.bookingId, 'Cancelled')}
                                className="px-2.5 py-1 text-xs text-[#817A6F] hover:text-rose-300 transition-colors cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <h2 className="text-lg font-medium text-[#F5F2EC] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#D4AF72]" />
                  <span>แจ้งเตือนลูกค้า</span>
                </h2>
                <div className="space-y-3">
                  {customerNotifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        n.read
                          ? 'bg-[#111114] border-white/6 opacity-75'
                          : 'bg-[#181612] border-[#D4AF72]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#817A6F]">
                        <span>{n.channel}</span>
                        <span>{n.timestamp}</span>
                      </div>
                      <div className="text-sm font-medium text-[#F5F2EC] mt-1">{n.title}</div>
                      <div className="text-xs text-[#B7B0A3] mt-1 leading-relaxed">{n.message}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Lightbox Modal for Gallery Preview */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#121216] border border-[#D4AF72]/35 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10]">
              <ImageWithFallback
                src={previewItem.imageUrl}
                alt={previewItem.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                onClick={() => setPreviewItem(null)}
                className="absolute top-3 right-3 p-2 bg-black/70 text-[#F5F2EC] rounded-lg hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#E7C996]">
                  {previewItem.floorId} · {previewItem.zoneName}
                  {previewItem.tableId ? ` · โต๊ะ ${previewItem.tableId}` : ''}
                </div>
                <h3 className="text-xl font-medium text-[#F5F2EC] mt-1">{previewItem.title}</h3>
                <p className="text-xs text-[#B7B0A3] mt-1">{previewItem.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const fl = previewItem.floorId;
                  const tbl = previewItem.tableId;
                  setPreviewItem(null);
                  goReserve(fl, tbl);
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] whitespace-nowrap shrink-0 cursor-pointer"
              >
                จองโต๊ะนี้ทันที
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Luxury Footer */}
      <footer className="border-t border-white/8 bg-[#09090B] py-10 px-5 md:px-8 mt-16">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#817A6F]">
          <div>
            <span className="font-display text-lg tracking-[0.2em] text-[#E7C996] mr-3">NOIRÉ</span>
            <span>Beyond The Ordinary. · กรุงเทพมหานคร · เปิดบริการทุกวัน 21:00–03:00 น.</span>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navTo('membership')} className="hover:text-[#F5F2EC] cursor-pointer">
              Membership
            </button>
            <button type="button" onClick={() => goReserve('F3')} className="hover:text-[#F5F2EC] cursor-pointer">
              Reservation
            </button>
            <button type="button" onClick={onOpenAdmin} className="hover:text-[#E7C996] cursor-pointer">
              Admin Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
