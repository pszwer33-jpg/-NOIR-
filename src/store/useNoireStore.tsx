import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_EXPENSES,
  INITIAL_GALLERY,
  INITIAL_INCIDENTS,
  INITIAL_INVENTORY,
  INITIAL_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_TABLES,
  TODAY_BD,
  addDays,
  timeToBusinessOffset,
} from '../data/seedData';
import {
  AuditLog,
  BookingChannel,
  ExpenseRecord,
  FloorId,
  GalleryApprovalStatus,
  GalleryItem,
  IncidentReport,
  InventoryItem,
  MemberRecord,
  MemberStatus,
  MemberTier,
  NotificationItem,
  OrderItem,
  PosOrder,
  Reservation,
  ReservationStatus,
  SystemSettings,
  TableStatus,
  VenueTable,
} from '../types/noire';

const STORAGE_KEY = 'noire_system_state_v1';

interface PersistedState {
  tables: VenueTable[];
  members: MemberRecord[];
  reservations: Reservation[];
  gallery: GalleryItem[];
  staff: typeof INITIAL_STAFF;
  incidents: IncidentReport[];
  orders: PosOrder[];
  expenses: ExpenseRecord[];
  inventory: InventoryItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  settings: SystemSettings;
  activeMemberId: string;
}

const DEFAULT_STATE: PersistedState = {
  tables: INITIAL_TABLES,
  members: INITIAL_MEMBERS,
  reservations: INITIAL_RESERVATIONS,
  gallery: INITIAL_GALLERY,
  staff: INITIAL_STAFF,
  incidents: INITIAL_INCIDENTS,
  orders: INITIAL_ORDERS,
  expenses: INITIAL_EXPENSES,
  inventory: INITIAL_INVENTORY,
  notifications: INITIAL_NOTIFICATIONS,
  auditLogs: INITIAL_AUDIT_LOGS,
  settings: INITIAL_SETTINGS,
  activeMemberId: 'NR-GLD-0104',
};

const loadState = (): PersistedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
};

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface CreateReservationInput {
  customerName: string;
  phone: string;
  email?: string;
  memberId?: string;
  memberTier?: MemberTier | 'Guest';
  businessDate: string;
  startTime: string;
  endTime: string;
  guests: number;
  floorId: FloorId;
  zoneId: string;
  tableId: string;
  specialRequests?: string;
  channel: BookingChannel;
}

export interface CreateMemberInput {
  fullName: string;
  phone: string;
  email: string;
  birthDate: string;
  tier: MemberTier;
  pdpaAccepted: boolean;
  verifiedContact: boolean;
  notes?: string;
}

interface NoireContextValue extends PersistedState {
  toast: ToastMessage | null;
  dismissToast: () => void;
  setActiveMemberId: (id: string) => void;
  hasConflict: (
    tableId: string,
    businessDate: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ) => Reservation | undefined;
  createReservation: (input: CreateReservationInput) => { ok: boolean; error?: string; booking?: Reservation };
  updateReservationStatus: (bookingId: string, status: ReservationStatus) => void;
  extendReservation: (bookingId: string, newEndTime: string) => { ok: boolean; error?: string };
  updateTable: (tableId: string, patch: Partial<VenueTable>) => void;
  updateTableStatus: (tableId: string, status: TableStatus) => void;
  submitMemberApplication: (input: CreateMemberInput) => MemberRecord;
  updateMemberStatus: (memberId: string, status: MemberStatus, approveTier?: MemberTier) => void;
  issueSignatureInvitation: (fullName: string, email: string, phone: string) => MemberRecord;
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'sortOrder'>) => void;
  updateGalleryApproval: (id: string, status: GalleryApprovalStatus) => void;
  deleteGalleryItem: (id: string) => void;
  toggleStaffClock: (staffId: string) => void;
  resolveLeaveRequest: (staffId: string) => void;
  updateIncidentStatus: (id: string, status: IncidentReport['status']) => void;
  addIncident: (title: string, floorId: FloorId, severity: IncidentReport['severity'], reportedBy: string) => void;
  createOrUpdateOrder: (bookingId: string, items: OrderItem[], discountThb: number) => PosOrder | null;
  processPayment: (orderId: string, method: NonNullable<PosOrder['paymentMethod']>) => void;
  refundOrder: (orderId: string) => void;
  addExpense: (description: string, category: ExpenseRecord['category'], amountThb: number) => void;
  adjustInventory: (id: string, delta: number) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<SystemSettings>) => void;
  resetDemoData: () => void;
}

const NoireContext = createContext<NoireContextValue | null>(null);

const nowLabel = (): string => {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${TODAY_BD} ${hh}:${mm}`;
};

export const NoireProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  const showToast = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  };

  const appendLog = (
    prev: PersistedState,
    action: string,
    entity: string,
    detail: string,
    actor = 'Admin Operations',
    role = 'System'
  ): AuditLog[] => [
    {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: nowLabel(),
      actor,
      role,
      action,
      entity,
      detail,
    },
    ...prev.auditLogs.slice(0, 79),
  ];

  const appendNotification = (
    prev: PersistedState,
    audience: 'Customer' | 'Staff',
    channel: NotificationItem['channel'],
    title: string,
    message: string,
    refId?: string
  ): NotificationItem[] => [
    {
      id: `NT-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      audience,
      channel,
      title,
      message,
      timestamp: 'เมื่อสักครู่',
      read: false,
      refId,
    },
    ...prev.notifications.slice(0, 50),
  ];

  const hasConflict = (
    tableId: string,
    businessDate: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ): Reservation | undefined => {
    const newStart = timeToBusinessOffset(startTime);
    const newEnd = timeToBusinessOffset(endTime);
    return state.reservations.find((r) => {
      if (r.bookingId === excludeBookingId) return false;
      if (r.tableId !== tableId || r.businessDate !== businessDate) return false;
      if (r.status === 'Cancelled' || r.status === 'No Show' || r.status === 'Completed') return false;
      const exStart = timeToBusinessOffset(r.startTime);
      const exEnd = timeToBusinessOffset(r.endTime);
      return newStart < exEnd && newEnd > exStart;
    });
  };

  const createReservation = (input: CreateReservationInput) => {
    const table = state.tables.find((t) => t.id === input.tableId);
    if (!table) return { ok: false, error: 'ไม่พบหมายเลขโต๊ะที่เลือก' };
    if (table.status === 'Out of Service') {
      return { ok: false, error: `โต๊ะ ${table.id} งดให้บริการชั่วคราว` };
    }
    const maxDate = addDays(TODAY_BD, state.settings.maxAdvanceDays);
    if (input.businessDate < TODAY_BD || input.businessDate > maxDate) {
      return { ok: false, error: `สามารถจองล่วงหน้าได้ไม่เกิน ${state.settings.maxAdvanceDays} วัน` };
    }
    const sOff = timeToBusinessOffset(input.startTime);
    const eOff = timeToBusinessOffset(input.endTime);
    if (eOff <= sOff) {
      return { ok: false, error: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น (ภายใน 21:00–03:00 น.)' };
    }
    if (eOff > 360) {
      return { ok: false, error: 'ห้ามจองเกินเวลาปิดร้าน 03:00 น.' };
    }
    if (input.guests > table.maxCapacity) {
      return { ok: false, error: `โต๊ะ ${table.id} รองรับสูงสุด ${table.maxCapacity} ที่นั่ง` };
    }
    if (input.guests < table.minCapacity) {
      return { ok: false, error: `โต๊ะ ${table.id} กำหนดขั้นต่ำ ${table.minCapacity} ที่นั่ง` };
    }
    const conflict = hasConflict(input.tableId, input.businessDate, input.startTime, input.endTime);
    if (conflict) {
      return {
        ok: false,
        error: `โต๊ะ ${table.id} มีการจองซ้อนทับ (${conflict.startTime}–${conflict.endTime} น. · ${conflict.bookingId})`,
      };
    }

    const bookingId = `BK-${input.businessDate.replace(/-/g, '').slice(2)}-${String(state.reservations.length + 1).padStart(3, '0')}`;
    const booking: Reservation = {
      bookingId,
      customerId: input.memberId || `GST-${Math.floor(2200 + Math.random() * 7000)}`,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim(),
      memberTier: input.memberTier || 'Guest',
      businessDate: input.businessDate,
      startTime: input.startTime,
      endTime: input.endTime,
      guests: input.guests,
      floorId: input.floorId,
      zoneId: input.zoneId,
      tableId: input.tableId,
      specialRequests: input.specialRequests?.trim(),
      assignedStaff: input.memberTier === 'SIGNATURE' ? 'คุณณัฐดนัย' : input.memberTier === 'GOLD' ? 'คุณศิรประภา' : 'คุณแพรวา',
      channel: input.channel,
      status: input.memberTier === 'SIGNATURE' || input.memberTier === 'GOLD' ? 'Confirmed' : 'Pending',
      createdAt: nowLabel(),
    };

    setState((prev) => {
      const withStaffNote = appendNotification(
        prev,
        'Staff',
        'Admin Dashboard',
        `การจองใหม่ ${bookingId}`,
        `${booking.customerName} · โต๊ะ ${booking.tableId} (${booking.startTime}–${booking.endTime} น.) ผ่าน ${booking.channel}`,
        bookingId
      );
      const withBothNotes = appendNotification(
        { ...prev, notifications: withStaffNote },
        'Customer',
        'LINE OA',
        'ส่งคำขอจองโต๊ะสำเร็จ',
        `รหัสการจอง ${bookingId} โต๊ะ ${booking.tableId} รอบวันที่ ${booking.businessDate} เวลา ${booking.startTime}–${booking.endTime} น.`,
        bookingId
      );
      return {
        ...prev,
        reservations: [booking, ...prev.reservations],
        tables:
          input.businessDate === TODAY_BD
            ? prev.tables.map((t) => (t.id === input.tableId && t.status === 'Available' ? { ...t, status: 'Reserved' } : t))
            : prev.tables,
        notifications: withBothNotes,
        auditLogs: appendLog(
          prev,
          'CREATE_RESERVATION',
          bookingId,
          `จองโต๊ะ ${booking.tableId} (${booking.businessDate} ${booking.startTime}–${booking.endTime}) จำนวน ${booking.guests} ท่าน`,
          booking.customerName,
          booking.channel
        ),
      };
    });

    showToast(`จองโต๊ะ ${table.id} สำเร็จ · รหัส ${bookingId}`, 'success');
    return { ok: true, booking };
  };

  const updateReservationStatus = (bookingId: string, status: ReservationStatus) => {
    const target = state.reservations.find((r) => r.bookingId === bookingId);
    if (!target) return;

    const statusToTable: Partial<Record<ReservationStatus, TableStatus>> = {
      Confirmed: 'Reserved',
      'Checked In': 'Checked In',
      'In Service': 'In Use',
      Completed: 'Cleaning',
      Cancelled: 'Available',
      'No Show': 'Available',
    };

    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => (r.bookingId === bookingId ? { ...r, status } : r)),
      tables:
        target.businessDate === TODAY_BD && statusToTable[status]
          ? prev.tables.map((t) => (t.id === target.tableId ? { ...t, status: statusToTable[status]! } : t))
          : prev.tables,
      notifications: appendNotification(
        prev,
        'Customer',
        'LINE OA',
        `อัปเดตสถานะการจอง ${bookingId}`,
        `สถานะโต๊ะ ${target.tableId} เปลี่ยนเป็น ${status}`,
        bookingId
      ),
      auditLogs: appendLog(prev, 'UPDATE_RESERVATION_STATUS', bookingId, `เปลี่ยนสถานะเป็น ${status} (โต๊ะ ${target.tableId})`, 'Reservation Manager', 'Staff'),
    }));
    showToast(`อัปเดต ${bookingId} เป็น ${status}`);
  };

  const extendReservation = (bookingId: string, newEndTime: string) => {
    const target = state.reservations.find((r) => r.bookingId === bookingId);
    if (!target) return { ok: false, error: 'ไม่พบรายการจอง' };
    const newEndOff = timeToBusinessOffset(newEndTime);
    const oldEndOff = timeToBusinessOffset(target.endTime);
    if (newEndOff <= oldEndOff || newEndOff > 360) {
      return { ok: false, error: 'สามารถต่อเวลาได้ไม่เกิน 03:00 น. และต้องมากกว่าเวลาสิ้นสุดเดิม' };
    }
    const conflict = hasConflict(target.tableId, target.businessDate, target.endTime, newEndTime, bookingId);
    if (conflict) {
      return {
        ok: false,
        error: `ไม่สามารถต่อเวลาได้ เนื่องจากมีการจองถัดไป (${conflict.bookingId} · ${conflict.startTime} น.)`,
      };
    }

    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => (r.bookingId === bookingId ? { ...r, endTime: newEndTime } : r)),
      auditLogs: appendLog(prev, 'EXTEND_RESERVATION', bookingId, `ต่อเวลาจาก ${target.endTime} เป็น ${newEndTime} น.`, 'Floor Manager', 'Staff'),
    }));
    showToast(`ต่อเวลา ${bookingId} ถึง ${newEndTime} น. สำเร็จ`);
    return { ok: true };
  };

  const updateTable = (tableId: string, patch: Partial<VenueTable>) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => (t.id === tableId ? { ...t, ...patch } : t)),
      auditLogs: appendLog(prev, 'UPDATE_TABLE', tableId, `แก้ไขข้อมูลโต๊ะ ${tableId}`, 'Operations Manager', 'Staff'),
    }));
    showToast(`บันทึกข้อมูลโต๊ะ ${tableId} เรียบร้อย`);
  };

  const updateTableStatus = (tableId: string, status: TableStatus) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => (t.id === tableId ? { ...t, status } : t)),
      auditLogs: appendLog(prev, 'TABLE_STATUS', tableId, `เปลี่ยนสถานะโต๊ะเป็น ${status}`, 'Floor Manager', 'Staff'),
    }));
    showToast(`โต๊ะ ${tableId}: ${status}`);
  };

  const submitMemberApplication = (input: CreateMemberInput): MemberRecord => {
    const appId = `APP-2026-${String(90 + state.members.length + 1).padStart(4, '0')}`;
    const record: MemberRecord = {
      memberId: appId,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      birthDate: input.birthDate,
      tier: input.tier,
      status: 'Pending',
      joinedDate: TODAY_BD,
      expiryDate: '-',
      pdpaAccepted: input.pdpaAccepted,
      verifiedContact: input.verifiedContact,
      conciergeAssigned: 'รอการอนุมัติ',
      visitsCount: 0,
      totalSpendThb: 0,
      notes: input.notes,
      qrSecret: `PEND-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    };
    setState((prev) => ({
      ...prev,
      members: [record, ...prev.members],
      notifications: appendNotification(
        prev,
        'Staff',
        'Admin Dashboard',
        'ใบสมัครสมาชิกใหม่',
        `${record.fullName} ยื่นสมัคร NOIRÉ ${record.tier} (${appId})`,
        appId
      ),
      auditLogs: appendLog(prev, 'APPLY_MEMBERSHIP', appId, `สมัครสมาชิก NOIRÉ ${record.tier}`, record.fullName, 'Customer'),
    }));
    showToast(`ส่งใบสมัครเรียบร้อย · รหัสอ้างอิง ${appId}`);
    return record;
  };

  const updateMemberStatus = (memberId: string, status: MemberStatus, approveTier?: MemberTier) => {
    setState((prev) => {
      const updated = prev.members.map((m) => {
        if (m.memberId !== memberId) return m;
        const nextTier = approveTier || m.tier;
        const shouldIssueId = status === 'Active' && m.memberId.startsWith('APP-');
        const prefix = nextTier === 'SIGNATURE' ? 'SIG' : nextTier === 'GOLD' ? 'GLD' : 'BLK';
        const issuedId = shouldIssueId
          ? `NR-${prefix}-${String(110 + prev.members.length).padStart(4, '0')}`
          : m.memberId;
        const expiryDate = status === 'Active' ? addDays(TODAY_BD, 365) : m.expiryDate;
        return {
          ...m,
          memberId: issuedId,
          tier: nextTier,
          status,
          expiryDate,
          conciergeAssigned:
            nextTier === 'SIGNATURE'
              ? 'คุณณัฐดนัย (Head Concierge)'
              : nextTier === 'GOLD'
                ? 'คุณศิรประภา (Concierge)'
                : 'ทีมบริการสมาชิกกลาง',
          qrSecret: status === 'Active' ? `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}` : m.qrSecret,
        };
      });

      const found = updated.find((x) => x.memberId === memberId) || updated.find((x) => x.fullName === prev.members.find((o) => o.memberId === memberId)?.fullName);
      return {
        ...prev,
        members: updated,
        activeMemberId: status === 'Active' && found ? found.memberId : prev.activeMemberId,
        notifications: appendNotification(
          prev,
          'Customer',
          'Email',
          status === 'Active' ? 'อนุมัติสมาชิก NOIRÉ สำเร็จ' : `อัปเดตสถานะสมาชิก`,
          status === 'Active'
            ? `ออกบัตร Digital Member Card (${found?.memberId || memberId}) เรียบร้อยแล้ว`
            : `สถานะใบสมัคร ${memberId} เปลี่ยนเป็น ${status}`,
          found?.memberId || memberId
        ),
        auditLogs: appendLog(
          prev,
          'MEMBER_STATUS_UPDATE',
          found?.memberId || memberId,
          `เปลี่ยนสถานะเป็น ${status}${status === 'Active' ? ' และออก Digital Member Card' : ''}`,
          'Membership Manager',
          'Staff'
        ),
      };
    });
    showToast(status === 'Active' ? 'อนุมัติและออก Digital Member Card เรียบร้อย' : `อัปเดตสถานะเป็น ${status}`);
  };

  const issueSignatureInvitation = (fullName: string, email: string, phone: string): MemberRecord => {
    const newId = `NR-SIG-${String(10 + state.members.length).padStart(4, '0')}`;
    const record: MemberRecord = {
      memberId: newId,
      fullName,
      email,
      phone,
      birthDate: '1990-01-01',
      tier: 'SIGNATURE',
      status: 'Active',
      joinedDate: TODAY_BD,
      expiryDate: addDays(TODAY_BD, 365),
      pdpaAccepted: true,
      verifiedContact: true,
      conciergeAssigned: 'คุณณัฐดนัย (Head Concierge)',
      visitsCount: 0,
      totalSpendThb: 0,
      notes: 'Invitation Only — ออกโดยผู้บริหาร',
      qrSecret: `SIG-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    };
    setState((prev) => ({
      ...prev,
      members: [record, ...prev.members],
      auditLogs: appendLog(prev, 'ISSUE_SIGNATURE_INVITE', newId, `ออกคำเชิญ NOIRÉ SIGNATURE ให้ ${fullName}`, 'Owner', 'Executive'),
    }));
    showToast(`ออกบัตรเชิญ NOIRÉ SIGNATURE (${newId}) เรียบร้อย`);
    return record;
  };

  const addGalleryItem = (item: Omit<GalleryItem, 'id' | 'sortOrder'>) => {
    const newItem: GalleryItem = {
      ...item,
      id: `GAL-${String(state.gallery.length + 1).padStart(2, '0')}`,
      sortOrder: state.gallery.length + 1,
    };
    setState((prev) => ({
      ...prev,
      gallery: [newItem, ...prev.gallery],
      auditLogs: appendLog(prev, 'ADD_GALLERY', newItem.id, `เพิ่มภาพ ${newItem.title} (${newItem.approvalStatus})`, item.uploadedBy, 'Staff'),
    }));
    showToast('เพิ่มรูปภาพเข้าคิวจัดการเรียบร้อย');
  };

  const updateGalleryApproval = (id: string, approvalStatus: GalleryApprovalStatus) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, approvalStatus } : g)),
      auditLogs: appendLog(prev, 'GALLERY_APPROVAL', id, `GM ปรับสถานะภาพเป็น ${approvalStatus}`, 'General Manager', 'Executive'),
    }));
    showToast(`สถานะภาพ ${id}: ${approvalStatus}`);
  };

  const deleteGalleryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
      auditLogs: appendLog(prev, 'DELETE_GALLERY', id, `ลบรายการภาพออกจากแกลเลอรี`, 'Gallery Admin', 'Staff'),
    }));
    showToast(`ลบภาพ ${id} เรียบร้อย`, 'info');
  };

  const toggleStaffClock = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => {
        if (s.staffId !== staffId) return s;
        const nextStatus = s.clockStatus === 'On Duty' ? 'Off Duty' : 'On Duty';
        return {
          ...s,
          clockStatus: nextStatus,
          lastClockIn: nextStatus === 'On Duty' ? nowLabel().split(' ')[1] : s.lastClockIn,
        };
      }),
      auditLogs: appendLog(prev, 'STAFF_CLOCK', staffId, `บันทึกเวลาเข้า-ออกงาน`, 'Staff Management', 'Operations'),
    }));
    showToast('บันทึกเวลาเข้า-ออกกะเรียบร้อย');
  };

  const resolveLeaveRequest = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.staffId === staffId ? { ...s, leavePending: false, shiftSwapNote: undefined } : s)),
      auditLogs: appendLog(prev, 'APPROVE_SHIFT_SWAP', staffId, 'อนุมัติคำขอเปลี่ยนกะ/ลา', 'Operations Manager', 'Operations'),
    }));
    showToast('อนุมัติคำขอเปลี่ยนกะแล้ว');
  };

  const updateIncidentStatus = (id: string, status: IncidentReport['status']) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) => (inc.id === id ? { ...inc, status } : inc)),
      auditLogs: appendLog(prev, 'INCIDENT_UPDATE', id, `อัปเดตสถานะปัญหาเป็น ${status}`, 'Operations Manager', 'Operations'),
    }));
    showToast(`อัปเดตรายงาน ${id}: ${status}`);
  };

  const addIncident = (title: string, floorId: FloorId, severity: IncidentReport['severity'], reportedBy: string) => {
    const id = `INC-${105 + state.incidents.length}`;
    setState((prev) => ({
      ...prev,
      incidents: [
        { id, date: TODAY_BD, time: nowLabel().split(' ')[1], floorId, title, severity, reportedBy, status: 'Open' },
        ...prev.incidents,
      ],
      notifications: appendNotification(prev, 'Staff', 'Admin Dashboard', `รายงานปัญหาใหม่ ${id}`, `${floorId}: ${title}`, id),
      auditLogs: appendLog(prev, 'CREATE_INCIDENT', id, `${floorId} · ${title}`, reportedBy, 'Staff'),
    }));
    showToast(`บันทึกรายงานปัญหา ${id} เรียบร้อย`);
  };

  const createOrUpdateOrder = (bookingId: string, items: OrderItem[], discountThb: number): PosOrder | null => {
    const booking = state.reservations.find((r) => r.bookingId === bookingId);
    if (!booking || items.length === 0) return null;
    const subtotalThb = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    const totalThb = Math.max(0, subtotalThb - discountThb);
    const existing = state.orders.find((o) => o.bookingId === bookingId && o.paymentStatus !== 'Refunded');
    const orderId = existing?.orderId || `ORD-${8804 + state.orders.length}`;
    const order: PosOrder = {
      orderId,
      bookingId,
      tableId: booking.tableId,
      customerName: booking.customerName,
      businessDate: booking.businessDate,
      items,
      discountThb,
      subtotalThb,
      totalThb,
      paymentId: existing?.paymentId,
      paymentMethod: existing?.paymentMethod,
      paymentStatus: existing?.paymentStatus || 'Unpaid',
      createdAt: existing?.createdAt || nowLabel(),
    };
    setState((prev) => ({
      ...prev,
      orders: existing ? prev.orders.map((o) => (o.orderId === orderId ? order : o)) : [order, ...prev.orders],
      reservations: prev.reservations.map((r) => (r.bookingId === bookingId ? { ...r, orderId } : r)),
      auditLogs: appendLog(prev, 'SAVE_POS_ORDER', orderId, `เชื่อมโยง ${bookingId} ยอดรวม ${totalThb.toLocaleString()} บาท`, 'POS Cashier', 'Accounting'),
    }));
    showToast(`บันทึกออเดอร์ ${orderId} เรียบร้อย`);
    return order;
  };

  const processPayment = (orderId: string, method: NonNullable<PosOrder['paymentMethod']>) => {
    const paymentId = `PAY-${4405 + state.orders.length}`;
    const ord = state.orders.find((o) => o.orderId === orderId);
    if (!ord) return;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: 'Paid', paymentMethod: method, paymentId } : o)),
      reservations: prev.reservations.map((r) => (r.bookingId === ord.bookingId ? { ...r, paymentId } : r)),
      auditLogs: appendLog(prev, 'PAYMENT_RECEIVED', paymentId, `รับชำระ ${orderId} ผ่าน ${method} (${ord.totalThb.toLocaleString()} บาท)`, 'Accounting', 'Finance'),
    }));
    showToast(`ชำระเงินสำเร็จ · ออกใบเสร็จ ${paymentId}`);
  };

  const refundOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.orderId === orderId ? { ...o, paymentStatus: 'Refunded' } : o)),
      auditLogs: appendLog(prev, 'REFUND_ORDER', orderId, `ดำเนินการคืนเงินรายการ ${orderId}`, 'General Manager', 'Finance'),
    }));
    showToast(`คืนเงินรายการ ${orderId} เรียบร้อย`, 'info');
  };

  const addExpense = (description: string, category: ExpenseRecord['category'], amountThb: number) => {
    const id = `EXP-${305 + state.expenses.length}`;
    setState((prev) => ({
      ...prev,
      expenses: [{ id, date: TODAY_BD, category, description, amountThb, status: 'Approved' }, ...prev.expenses],
      auditLogs: appendLog(prev, 'ADD_EXPENSE', id, `บันทึกค่าใช้จ่าย ${amountThb.toLocaleString()} บาท (${category})`, 'Accounting', 'Finance'),
    }));
    showToast(`บันทึกรายจ่าย ${id} แล้ว`);
  };

  const adjustInventory = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === id ? { ...i, stockQty: Math.max(0, i.stockQty + delta) } : i)),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (patch: Partial<SystemSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      auditLogs: appendLog(prev, 'UPDATE_SETTINGS', 'SYSTEM', 'อัปเดตการตั้งค่าระบบและนโยบายความปลอดภัย', 'Owner', 'Executive'),
    }));
    showToast('บันทึกการตั้งค่าระบบแล้ว');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    showToast('รีเซ็ตข้อมูลตัวอย่างทั้งหมดเรียบร้อย', 'info');
  };

  return (
    <NoireContext.Provider
      value={{
        ...state,
        toast,
        dismissToast: () => setToast(null),
        setActiveMemberId: (activeMemberId) => setState((prev) => ({ ...prev, activeMemberId })),
        hasConflict,
        createReservation,
        updateReservationStatus,
        extendReservation,
        updateTable,
        updateTableStatus,
        submitMemberApplication,
        updateMemberStatus,
        issueSignatureInvitation,
        addGalleryItem,
        updateGalleryApproval,
        deleteGalleryItem,
        toggleStaffClock,
        resolveLeaveRequest,
        updateIncidentStatus,
        addIncident,
        createOrUpdateOrder,
        processPayment,
        refundOrder,
        addExpense,
        adjustInventory,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </NoireContext.Provider>
  );
};

export const useNoire = (): NoireContextValue => {
  const ctx = useContext(NoireContext);
  if (!ctx) throw new Error('useNoire must be used within NoireProvider');
  return ctx;
};
