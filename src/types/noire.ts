export type MemberTier = 'BLACK' | 'GOLD' | 'SIGNATURE';

export type MemberStatus = 'Pending' | 'Under Review' | 'Active' | 'Expiring Soon' | 'Rejected' | 'Suspended';

export type ReservationStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Checked In'
  | 'In Service'
  | 'Completed'
  | 'Cancelled'
  | 'No Show';

export type BookingChannel =
  | 'Website'
  | 'Mobile Web'
  | 'LINE Official Account'
  | 'Reception'
  | 'Concierge'
  | 'Admin Dashboard';

export type TableStatus =
  | 'Available'
  | 'Reserved'
  | 'Checked In'
  | 'In Use'
  | 'Cleaning'
  | 'Out of Service';

export type FloorId = 'F1' | 'F2' | 'F3' | 'ROOFTOP';

export type GalleryApprovalStatus = 'Approved' | 'Pending GM Approval' | 'Rejected';

export type StaffRole =
  | 'Owner'
  | 'General Manager'
  | 'Operations Manager'
  | 'Floor Manager'
  | 'Reservation Manager'
  | 'Membership Manager'
  | 'Reception'
  | 'Concierge'
  | 'Service Team'
  | 'Kitchen Team'
  | 'Technical Team'
  | 'Security'
  | 'Accounting';

export interface ZoneInfo {
  id: string;
  floorId: FloorId;
  name: string;
  thaiName: string;
  description: string;
  accessTier: 'All' | MemberTier;
  imageUrl: string;
}

export interface FloorInfo {
  id: FloorId;
  code: string;
  name: string;
  thaiTitle: string;
  subtitle: string;
  areaSqm: number;
  roleSummary: string;
  heroImage: string;
  zones: ZoneInfo[];
}

export interface VenueTable {
  id: string; // e.g., E01
  floorId: FloorId;
  zoneId: string;
  zoneName: string;
  tableType: 'Lounge Booth' | 'Dining Table' | 'Private Suite' | 'Stage Front' | 'City View Terrace' | 'Bar Seating';
  minCapacity: number;
  maxCapacity: number;
  status: TableStatus;
  imageUrl: string;
  x: number; // % coordinate on interactive floor plan
  y: number; // % coordinate on interactive floor plan
  minSpendThb: number;
  notes?: string;
}

export interface MemberRecord {
  memberId: string;
  fullName: string;
  phone: string;
  email: string;
  birthDate: string;
  tier: MemberTier;
  status: MemberStatus;
  joinedDate: string;
  expiryDate: string;
  pdpaAccepted: boolean;
  verifiedContact: boolean;
  conciergeAssigned: string;
  visitsCount: number;
  totalSpendThb: number;
  notes?: string;
  applicationStep?: number;
  qrSecret: string;
}

export interface Reservation {
  bookingId: string;
  customerId: string;
  customerName: string;
  phone: string;
  email?: string;
  memberTier?: MemberTier | 'Guest';
  businessDate: string; // YYYY-MM-DD (21:00–03:00 belongs to the starting date)
  startTime: string; // HH:mm in 21:00..02:30
  endTime: string; // HH:mm in 21:30..03:00
  guests: number;
  floorId: FloorId;
  zoneId: string;
  tableId: string;
  specialRequests?: string;
  assignedStaff: string;
  channel: BookingChannel;
  status: ReservationStatus;
  createdAt: string;
  orderId?: string;
  paymentId?: string;
  isWaitlist?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  floorId: FloorId;
  zoneName: string;
  tableId?: string;
  category: 'Floor' | 'Zone' | 'Table' | 'Culinary' | 'Recommended';
  imageUrl: string;
  description: string;
  recommended: boolean;
  approvalStatus: GalleryApprovalStatus;
  uploadedBy: string;
  sortOrder: number;
}

export interface TourHotspot {
  id: string;
  floorId: FloorId;
  title: string;
  subtitle: string;
  xPercent: number;
  yPercent: number;
  targetZoneId?: string;
  targetTableId?: string;
}

export interface StaffMember {
  staffId: string;
  name: string;
  role: StaffRole;
  department: 'Executive' | 'Operations' | 'Guest Services' | 'Culinary' | 'Technical' | 'Security' | 'Finance';
  shift: string; // e.g., 20:00–04:00
  clockStatus: 'On Duty' | 'Scheduled' | 'On Leave' | 'Off Duty';
  lastClockIn?: string;
  performanceScore: number;
  assignedFloor: FloorId | 'ALL';
  leavePending?: boolean;
  shiftSwapNote?: string;
}

export interface IncidentReport {
  id: string;
  date: string;
  time: string;
  floorId: FloorId;
  title: string;
  severity: 'Low' | 'Medium' | 'High';
  reportedBy: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Signature Dining' | 'Zero-Proof Botanicals' | 'Artisan Tea & Coffee' | 'Private Experience';
  priceThb: number;
  description: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface PosOrder {
  orderId: string;
  bookingId: string;
  tableId: string;
  customerName: string;
  businessDate: string;
  items: OrderItem[];
  discountThb: number;
  subtotalThb: number;
  totalThb: number;
  paymentId?: string;
  paymentMethod?: 'Credit Card' | 'QR PromptPay' | 'Bank Transfer' | 'Member Credit';
  paymentStatus: 'Unpaid' | 'Paid' | 'Refunded';
  createdAt: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Ingredients' | 'Operations' | 'Staffing' | 'Lighting & Sound' | 'Marketing' | 'Maintenance';
  description: string;
  amountThb: number;
  status: 'Approved' | 'Pending';
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Zero-Proof Spirits' | 'Botanicals & Citrus' | 'Fine Ingredients' | 'Glassware & Service';
  stockQty: number;
  unit: string;
  reorderLevel: number;
  supplier: string;
}

export interface NotificationItem {
  id: string;
  audience: 'Customer' | 'Staff';
  channel: 'LINE OA' | 'Email' | 'Admin Dashboard';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  refId?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  detail: string;
}

export interface SystemSettings {
  venueName: string;
  openTime: string;
  closeTime: string;
  maxAdvanceDays: number;
  vvipPriorityHours: number;
  pdpaPolicyVersion: string;
  mfaRequired: boolean;
  autoAntiReuseQr: boolean;
  backupSchedule: string;
}
