import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Settings,
  Table2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { FLOORS, REVENUE_SERIES, TODAY_BD } from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import {
  FloorId,
  MemberRecord,
  ReservationStatus,
  TableStatus,
  VenueTable,
} from '../../types/noire';
import { DigitalMemberCard } from '../common/DigitalMemberCard';
import { FloorPlanCanvas } from '../common/FloorPlanCanvas';
import { FinancePosPanel } from './FinancePosPanel';
import {
  GalleryAdminPanel,
  StaffOperationsPanel,
  SystemSettingsPanel,
} from './OperationsPanels';

type AdminTab =
  | 'overview'
  | 'reservations'
  | 'tables'
  | 'members'
  | 'gallery'
  | 'staff'
  | 'finance'
  | 'settings';

interface AdminDashboardProps {
  onBackToCustomer: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
  { id: 'reservations', label: 'การจองโต๊ะ', icon: CalendarDays },
  { id: 'tables', label: 'แผนผังและโต๊ะ', icon: Table2 },
  { id: 'members', label: 'จัดการสมาชิก', icon: CreditCard },
  { id: 'gallery', label: 'แกลเลอรี & อนุมัติภาพ', icon: ImageIcon },
  { id: 'staff', label: 'พนักงาน & เหตุการณ์', icon: Users },
  { id: 'finance', label: 'การเงิน POS & งบ 80M', icon: Wallet },
  { id: 'settings', label: 'ตั้งค่า & Audit Logs', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToCustomer }) => {
  const {
    tables,
    members,
    reservations,
    orders,
    expenses,
    incidents,
    notifications,
    updateReservationStatus,
    updateTableStatus,
    updateTable,
    updateMemberStatus,
    issueSignatureInvitation,
    markAllNotificationsRead,
  } = useNoire();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters
  const [resSearch, setResSearch] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState<'ALL' | ReservationStatus>('ALL');
  const [floorFilter, setFloorFilter] = useState<FloorId>('F3');
  const [selectedTable, setSelectedTable] = useState<VenueTable | null>(
    tables.find((t) => t.id === 'E02') || tables[0]
  );
  const [memberTierFilter, setMemberTierFilter] = useState<'ALL' | 'BLACK' | 'GOLD' | 'SIGNATURE'>('ALL');
  const [previewMember, setPreviewMember] = useState<MemberRecord | null>(null);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');

  const todayBookings = useMemo(
    () => reservations.filter((r) => r.businessDate === TODAY_BD),
    [reservations]
  );
  const checkedInCount = todayBookings.filter((r) =>
    ['Checked In', 'In Service'].includes(r.status)
  ).length;
  const pendingApps = members.filter((m) => m.status === 'Pending' || m.status === 'Under Review');
  const vipCount = members.filter((m) => m.tier === 'BLACK' && m.status === 'Active').length;
  const vvipCount = members.filter((m) => m.tier === 'GOLD' && m.status === 'Active').length;
  const sigCount = members.filter((m) => m.tier === 'SIGNATURE' && m.status === 'Active').length;
  const unreadStaff = notifications.filter((n) => n.audience === 'Staff' && !n.read).length;

  const todayRevenue =
    orders.filter((o) => o.paymentStatus === 'Paid').reduce((s, o) => s + o.totalThb, 0) + 420100;
  const todayExpense = expenses.reduce((s, e) => s + e.amountThb, 0);

  const filteredReservations = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    return reservations.filter((r) => {
      if (resStatusFilter !== 'ALL' && r.status !== resStatusFilter) return false;
      if (!q) return true;
      return (
        r.bookingId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.tableId.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    });
  }, [reservations, resSearch, resStatusFilter]);

  const filteredMembers = useMemo(
    () =>
      members.filter((m) => (memberTierFilter === 'ALL' ? true : m.tier === memberTierFilter)),
    [members, memberTierFilter]
  );

  const floorTables = useMemo(
    () => tables.filter((t) => t.floorId === floorFilter),
    [tables, floorFilter]
  );

  const handleIssueInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim() || !invitePhone.trim()) return;
    const rec = issueSignatureInvitation(inviteName.trim(), inviteEmail.trim(), invitePhone.trim());
    setPreviewMember(rec);
    setInviteName('');
    setInviteEmail('');
    setInvitePhone('');
  };

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F2EC] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0E0E12] border-r border-white/8 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-display text-2xl tracking-[0.22em] text-[#E7C996]">NOIRÉ</div>
              <div className="text-[11px] text-[#817A6F] mt-0.5">Management Suite</div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#817A6F]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#211B12] text-[#E7C996] border border-[#D4AF72]/30'
                      : 'text-[#B7B0A3] hover:text-[#F5F2EC] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.id === 'members' && pendingApps.length > 0 && (
                    <span className="ml-auto font-mono tabular-nums text-[10px] text-[#E7C996]">
                      {pendingApps.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/8 space-y-2">
          <button
            type="button"
            onClick={onBackToCustomer}
            className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-medium border border-[#D4AF72]/40 text-[#E7C996] rounded-lg hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            กลับหน้าเว็บไซต์ลูกค้า
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#0A0A0C]/92 backdrop-blur-md border-b border-white/8 px-5 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#B7B0A3] hover:text-[#F5F2EC]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#817A6F] truncate">
              NOIRÉ Admin <span aria-hidden="true">/</span>{' '}
              <span className="text-[#F5F2EC] font-medium">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs">
            <span className="hidden sm:inline text-[#817A6F] font-mono tabular-nums">
              Business Date: {TODAY_BD}
            </span>
            {unreadStaff > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-[#E7C996] hover:text-[#F5F2EC] whitespace-nowrap"
              >
                แจ้งเตือนใหม่ {unreadStaff}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-[1440px] w-full mx-auto space-y-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Executive KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'การจองวันนี้ / Check-in',
                    value: `${todayBookings.length} / ${checkedInCount}`,
                    sub: 'รอบบริการ 21:00–03:00 น.',
                  },
                  {
                    label: 'สมาชิกทั้งหมด (Active)',
                    value: `${vipCount + vvipCount + sigCount}`,
                    sub: `BLACK ${vipCount} · GOLD ${vvipCount} · SIG ${sigCount}`,
                  },
                  {
                    label: 'ใบสมัครสมาชิกรออนุมัติ',
                    value: `${pendingApps.length}`,
                    sub: 'พร้อมออก Digital Member Card',
                  },
                  {
                    label: 'รายได้ประมาณการวันนี้',
                    value: `฿${todayRevenue.toLocaleString()}`,
                    sub: `ค่าใช้จ่ายรวม ฿${todayExpense.toLocaleString()}`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="noire-card-surface rounded-xl p-5">
                    <div className="text-xs text-[#817A6F]">{kpi.label}</div>
                    <div className="font-mono tabular-nums text-2xl md:text-3xl text-[#F5F2EC] mt-2">
                      {kpi.value}
                    </div>
                    <div className="text-[11px] text-[#E7C996] mt-1.5">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue Chart + Floor Table Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 noire-card-surface rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-medium text-[#F5F2EC]">รายได้และค่าใช้จ่ายรายวัน (7 วันล่าสุด)</h2>
                      <p className="text-xs text-[#817A6F]">ข้อมูลเชื่อมโยงจากระบบ POS และบัญชีรายจ่าย</p>
                    </div>
                  </div>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={REVENUE_SERIES} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#D4AF72" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#D4AF72" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="day" stroke="#817A6F" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#817A6F" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#121216',
                            border: '1px solid rgba(212,175,114,0.35)',
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                          formatter={(v: unknown) => [`฿${Number(v).toLocaleString()}`, '']}
                        />
                        <Area type="monotone" dataKey="revenue" name="รายได้" stroke="#D4AF72" strokeWidth={2} fill="url(#goldFill)" />
                        <Area type="monotone" dataKey="expense" name="ค่าใช้จ่าย" stroke="#7B756A" strokeWidth={1.5} fill="transparent" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 noire-card-surface rounded-xl p-6 space-y-5">
                  <div>
                    <h2 className="text-base font-medium text-[#F5F2EC]">สถานะโต๊ะแต่ละชั้น</h2>
                    <p className="text-xs text-[#817A6F]">อัปเดตสดจากการเช็กอินและการจอง</p>
                  </div>

                  <div className="space-y-4">
                    {FLOORS.map((f) => {
                      const ft = tables.filter((t) => t.floorId === f.id);
                      const busy = ft.filter((t) => ['Reserved', 'Checked In', 'In Use'].includes(t.status)).length;
                      const pct = ft.length ? Math.round((busy / ft.length) * 100) : 0;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setFloorFilter(f.id);
                            setActiveTab('tables');
                          }}
                          className="w-full text-left space-y-1.5 group cursor-pointer"
                        >
                          <div className="flex justify-between text-xs">
                            <span className="text-[#F5F2EC] group-hover:text-[#E7C996] transition-colors">
                              {f.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f.code}`}
                            </span>
                            <span className="font-mono tabular-nums text-[#B7B0A3]">
                              {busy}/{ft.length} โต๊ะ ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                            <div className="h-full bg-[#D4AF72] rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-white/10 space-y-2">
                    <div className="text-xs text-[#817A6F]">รายงานเหตุการณ์ล่าสุด</div>
                    {incidents.slice(0, 2).map((inc) => (
                      <div key={inc.id} className="text-xs text-[#B7B0A3]">
                        <span className="font-mono text-[#E7C996]">{inc.floorId}</span> · {inc.title}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reservations' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <input
                  type="text"
                  placeholder="ค้นหา Booking ID, ชื่อลูกค้า, เบอร์โทร, โต๊ะ..."
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  className="sm:w-80 px-3.5 py-2 text-xs bg-[#16161B] border border-white/12 rounded-lg text-[#F5F2EC]"
                />
                <div className="flex flex-wrap gap-1 p-1 bg-[#16161B] rounded-lg border border-white/8">
                  {(['ALL', 'Pending', 'Confirmed', 'Checked In', 'In Service', 'Completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setResStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs rounded-md whitespace-nowrap ${
                        resStatusFilter === st ? 'bg-[#D4AF72] text-[#0A0A0C] font-medium' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
                      }`}
                    >
                      {st === 'ALL' ? 'ทั้งหมด' : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="noire-card-surface rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[#817A6F] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4 font-normal">Booking ID / ช่องทาง</th>
                      <th className="py-3 px-4 font-normal">ลูกค้า / ระดับ</th>
                      <th className="py-3 px-4 font-normal">Business Date / เวลา</th>
                      <th className="py-3 px-4 font-normal">ชั้น / โต๊ะ</th>
                      <th className="py-3 px-4 font-normal">สถานะ</th>
                      <th className="py-3 px-4 font-normal text-right">เปลี่ยนสถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {filteredReservations.map((r) => (
                      <tr key={r.bookingId} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4">
                          <div className="font-mono tabular-nums text-[#E7C996]">{r.bookingId}</div>
                          <div className="text-[11px] text-[#817A6F]">{r.channel}{r.isWaitlist ? ' · Waitlist' : ''}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[#F5F2EC]">{r.customerName}</div>
                          <div className="text-[11px] text-[#817A6F]">{r.memberTier} · {r.phone}</div>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">
                          <div className="text-[#F5F2EC]">{r.businessDate}</div>
                          <div className="text-[11px] text-[#817A6F]">{r.startTime}–{r.endTime} น.</div>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#F5F2EC]">
                          {r.floorId} · {r.tableId} ({r.guests})
                        </td>
                        <td className="py-3 px-4 text-[#E7C996]">{r.status}</td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={r.status}
                            onChange={(e) => updateReservationStatus(r.bookingId, e.target.value as ReservationStatus)}
                            className="px-2.5 py-1.5 bg-[#0E0E12] border border-white/15 rounded-md text-[#F5F2EC]"
                          >
                            {['Pending', 'Confirmed', 'Checked In', 'In Service', 'Completed', 'Cancelled', 'No Show'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="flex items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/8 w-fit">
                  {FLOORS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFloorFilter(f.id);
                        setSelectedTable(tables.find((t) => t.floorId === f.id) || null);
                      }}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap ${
                        floorFilter === f.id ? 'bg-[#D4AF72] text-[#0A0A0C]' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
                      }`}
                    >
                      {f.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f.code}`}
                    </button>
                  ))}
                </div>
                <FloorPlanCanvas
                  floorId={floorFilter}
                  tables={floorTables}
                  selectedTableId={selectedTable?.id}
                  onSelectTable={(t) => setSelectedTable(t)}
                  mode="admin"
                />
              </div>

              <div className="lg:col-span-4 noire-card-surface rounded-xl p-6 space-y-4">
                {selectedTable ? (
                  <>
                    <div>
                      <div className="text-xs text-[#E7C996]">จัดการข้อมูลโต๊ะ</div>
                      <h3 className="font-mono text-2xl text-[#F5F2EC] mt-1">
                        {selectedTable.id} · {selectedTable.zoneName}
                      </h3>
                      <div className="text-xs text-[#817A6F] mt-0.5">{selectedTable.tableType}</div>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-white/10 text-xs">
                      <label className="block space-y-1">
                        <span className="text-[#B7B0A3]">สถานะโต๊ะปัจจุบัน</span>
                        <select
                          value={tables.find((t) => t.id === selectedTable.id)?.status || selectedTable.status}
                          onChange={(e) => updateTableStatus(selectedTable.id, e.target.value as TableStatus)}
                          className="w-full px-3 py-2 bg-[#0E0E12] border border-white/15 rounded-lg text-[#F5F2EC]"
                        >
                          {['Available', 'Reserved', 'Checked In', 'In Use', 'Cleaning', 'Out of Service'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="space-y-1">
                          <span className="text-[#B7B0A3]">ขั้นต่ำ (ที่นั่ง)</span>
                          <input
                            type="number"
                            min={1}
                            value={tables.find((t) => t.id === selectedTable.id)?.minCapacity || 2}
                            onChange={(e) => updateTable(selectedTable.id, { minCapacity: Number(e.target.value) || 1 })}
                            className="w-full px-3 py-2 font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[#B7B0A3]">สูงสุด (ที่นั่ง)</span>
                          <input
                            type="number"
                            min={1}
                            value={tables.find((t) => t.id === selectedTable.id)?.maxCapacity || 4}
                            onChange={(e) => updateTable(selectedTable.id, { maxCapacity: Number(e.target.value) || 2 })}
                            className="w-full px-3 py-2 font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
                          />
                        </label>
                      </div>

                      <div className="pt-2 border-t border-white/8 space-y-1.5">
                        <div className="text-[#817A6F]">ประวัติการจองโต๊ะนี้</div>
                        {reservations.filter((r) => r.tableId === selectedTable.id).length === 0 ? (
                          <div className="text-[#817A6F]">ยังไม่มีรายการจอง</div>
                        ) : (
                          reservations
                            .filter((r) => r.tableId === selectedTable.id)
                            .slice(0, 4)
                            .map((r) => (
                              <div key={r.bookingId} className="flex justify-between py-1 border-b border-white/6">
                                <span className="font-mono text-[#E7C996]">{r.bookingId}</span>
                                <span className="text-[#B7B0A3]">{r.startTime}–{r.endTime} · {r.status}</span>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#817A6F]">คลิกโต๊ะบนแผนผังเพื่อดูรายละเอียด</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/8">
                  {(['ALL', 'BLACK', 'GOLD', 'SIGNATURE'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setMemberTierFilter(tier)}
                      className={`px-3.5 py-1.5 text-xs rounded-md whitespace-nowrap ${
                        memberTierFilter === tier ? 'bg-[#D4AF72] text-[#0A0A0C] font-medium' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
                      }`}
                    >
                      {tier === 'ALL' ? 'ทุกระดับ' : `NOIRÉ ${tier}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="noire-card-surface rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[#817A6F] border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4 font-normal">Member ID</th>
                      <th className="py-3 px-4 font-normal">ชื่อสมาชิก</th>
                      <th className="py-3 px-4 font-normal">ระดับ</th>
                      <th className="py-3 px-4 font-normal">สถานะ</th>
                      <th className="py-3 px-4 font-normal text-right">ยอดสะสม</th>
                      <th className="py-3 px-4 font-normal text-right">ดำเนินการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {filteredMembers.map((m) => (
                      <tr key={m.memberId} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-mono tabular-nums text-[#E7C996]">{m.memberId}</td>
                        <td className="py-3 px-4">
                          <div className="text-[#F5F2EC]">{m.fullName}</div>
                          <div className="text-[11px] text-[#817A6F]">{m.phone} · {m.email}</div>
                        </td>
                        <td className="py-3 px-4 text-[#E7C996]">{m.tier}</td>
                        <td className="py-3 px-4">
                          <span className={m.status === 'Active' ? 'text-emerald-300' : m.status === 'Pending' ? 'text-amber-300' : 'text-[#B7B0A3]'}>
                            {m.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F2EC]">
                          ฿{m.totalSpendThb.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          {['Pending', 'Under Review'].includes(m.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateMemberStatus(m.memberId, 'Active', m.tier)}
                                className="px-2.5 py-1 bg-[#D4AF72] text-[#0A0A0C] font-medium rounded hover:bg-[#E7C996]"
                              >
                                อนุมัติ & ออกบัตร
                              </button>
                              <button
                                type="button"
                                onClick={() => updateMemberStatus(m.memberId, 'Rejected')}
                                className="px-2.5 py-1 text-rose-300 hover:underline"
                              >
                                ปฏิเสธ
                              </button>
                            </>
                          )}
                          {m.status === 'Active' && (
                            <button
                              type="button"
                              onClick={() => setPreviewMember(m)}
                              className="px-2.5 py-1 border border-[#D4AF72]/40 text-[#E7C996] rounded hover:bg-[#D4AF72] hover:text-[#0A0A0C]"
                            >
                              ดูบัตรดิจิทัล
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* SIGNATURE Invitation Form */}
              <form onSubmit={handleIssueInvite} className="noire-card-gold rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-3">
                  <div className="text-xs text-[#E7C996] mb-1">ออกคำเชิญ NOIRÉ SIGNATURE</div>
                  <input
                    type="text"
                    placeholder="ชื่อ-นามสกุลผู้รับเชิญ"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-[#D4AF72]/30 rounded-lg text-[#F5F2EC]"
                  />
                </div>
                <input
                  type="email"
                  placeholder="อีเมล"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="md:col-span-3 px-3 py-2 text-xs bg-[#0E0E12] border border-[#D4AF72]/30 rounded-lg text-[#F5F2EC]"
                />
                <input
                  type="tel"
                  placeholder="เบอร์โทรศัพท์"
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  className="md:col-span-3 px-3 py-2 text-xs font-mono bg-[#0E0E12] border border-[#D4AF72]/30 rounded-lg text-[#F5F2EC]"
                />
                <button
                  type="submit"
                  className="md:col-span-3 py-2 px-4 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996]"
                >
                  ออกบัตรเชิญ SIGNATURE
                </button>
              </form>

              {previewMember && (
                <div
                  className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
                  onClick={() => setPreviewMember(null)}
                >
                  <div className="max-w-2xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
                    <DigitalMemberCard member={previewMember} />
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewMember(null)}
                        className="px-4 py-2 text-xs bg-[#16161B] border border-white/15 rounded-lg text-[#F5F2EC]"
                      >
                        ปิดหน้าต่าง
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'gallery' && <GalleryAdminPanel />}
          {activeTab === 'staff' && <StaffOperationsPanel />}
          {activeTab === 'finance' && <FinancePosPanel />}
          {activeTab === 'settings' && <SystemSettingsPanel />}
        </main>
      </div>
    </div>
  );
};
