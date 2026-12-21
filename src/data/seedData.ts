import {
  AuditLog,
  ExpenseRecord,
  FloorInfo,
  GalleryItem,
  IncidentReport,
  InventoryItem,
  MemberRecord,
  MenuItem,
  NotificationItem,
  PosOrder,
  Reservation,
  StaffMember,
  SystemSettings,
  TourHotspot,
  VenueTable,
} from '../types/noire';

export const IMAGES = {
  grand: '/src/assets/images/hero_noire_grand_1797820152011.jpg',
  executive: '/src/assets/images/floor2_executive_lounge_1797820151213.jpg',
  entertainment: '/src/assets/images/floor3_entertainment_hall_1797820152327.jpg',
  rooftop: '/src/assets/images/rooftop_noire_sky_1797820154172.jpg',
  culinary: '/src/assets/images/culinary_zero_proof_1797820153480.jpg',
  atrium360: '/src/assets/images/virtual_tour_panoramic_1797820152637.jpg',
} as const;

export const getTodayBusinessDate = (): string => {
  const now = new Date();
  const d = new Date(now);
  // Before 03:00 AM belongs to the previous day's Business Date (21:00–03:00)
  if (d.getHours() < 3) {
    d.setDate(d.getDate() - 1);
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const addDays = (dateStr: string, days: number): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};

export const TIME_SLOTS = [
  '21:00', '21:30', '22:00', '22:30', '23:00', '23:30',
  '00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00',
] as const;

export const timeToBusinessOffset = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  const totalMin = h * 60 + m;
  // 21:00 (1260) -> 0 ; 00:00 (0) -> 180 ; 03:00 (180) -> 360
  return h >= 21 ? totalMin - 21 * 60 : totalMin + 3 * 60;
};

export const TODAY_BD = getTodayBusinessDate();
export const TOMORROW_BD = addDays(TODAY_BD, 1);

export const FLOORS: FloorInfo[] = [
  {
    id: 'F1',
    code: '01',
    name: 'GRAND LOUNGE & PREMIUM DINING',
    thaiTitle: 'ชั้น 1: Grand Lounge & Premium Dining',
    subtitle: 'พื้นที่ต้อนรับหลัก อาหาร Fine Dining และเครื่องดื่ม Botanical ไร้แอลกอฮอล์',
    areaSqm: 180,
    roleSummary: 'เป็นพื้นที่ต้อนรับลูกค้า ให้บริการอาหารและเครื่องดื่ม และเป็นจุดเชื่อมต่อกับระบบจองโต๊ะ',
    heroImage: IMAGES.grand,
    zones: [
      { id: 'f1-reception', floorId: 'F1', name: 'Grand Reception', thaiName: 'จุดต้อนรับหลัก', description: 'เคาน์เตอร์หินอ่อน Nero Marquina พร้อมระบบเช็กอิน QR Code และพนักงานต้อนรับ', accessTier: 'All', imageUrl: IMAGES.atrium360 },
      { id: 'f1-lounge', floorId: 'F1', name: 'Grand Lounge', thaiName: 'แกรนด์เลานจ์', description: 'โซฟากำมะหยี่สีดำสนิทใต้แชนเดอเลียร์ Champagne Gold บรรยากาศเงียบสงบ', accessTier: 'All', imageUrl: IMAGES.grand },
      { id: 'f1-dining', floorId: 'F1', name: 'Premium Dining', thaiName: 'พรีเมียมไดนิ่ง', description: 'พื้นที่รับประทานอาหารร่วมสมัยพร้อมการจัดวางระยะห่างเพื่อความเป็นส่วนตัว', accessTier: 'All', imageUrl: IMAGES.culinary },
      { id: 'f1-counter', floorId: 'F1', name: 'Main Service Counter', thaiName: 'เคาน์เตอร์บริการหลัก', description: 'บาร์คราฟต์เครื่องดื่ม Zero-Proof และชาสกัดเย็นระดับพรีเมียม', accessTier: 'All', imageUrl: IMAGES.grand },
      { id: 'f1-waiting', floorId: 'F1', name: 'Waiting Area', thaiName: 'พื้นที่พักคอย', description: 'มุมพักคอยส่วนตัวสำหรับแขกที่รอเพื่อนร่วมโต๊ะหรือรอการพาขึ้นชั้นบน', accessTier: 'All', imageUrl: IMAGES.atrium360 },
      { id: 'f1-gallery', floorId: 'F1', name: 'Gallery Display', thaiName: 'แกลเลอรีจัดแสดง', description: 'นิทรรศการศิลปะร่วมสมัยและงานประติมากรรมที่หมุนเวียนทุกฤดูกาล', accessTier: 'All', imageUrl: IMAGES.atrium360 },
    ],
  },
  {
    id: 'F2',
    code: '02',
    name: 'EXECUTIVE LOUNGE & PRIVATE DINING',
    thaiTitle: 'ชั้น 2: Executive Lounge & Private Dining',
    subtitle: 'พื้นที่รับรองส่วนตัว ห้องอาหารปิด และ Concierge สำหรับสมาชิกระดับสูง',
    areaSqm: 155,
    roleSummary: 'รองรับลูกค้าที่ต้องการความเป็นส่วนตัว การรับรองแขก และบริการระดับพรีเมียม',
    heroImage: IMAGES.executive,
    zones: [
      { id: 'f2-exec', floorId: 'F2', name: 'Executive Lounge', thaiName: 'เอ็กเซ็กคิวทีฟเลานจ์', description: 'เลานจ์ไม้ Walnut เข้มสำหรับพูดคุยธุรกิจและรับรองแขกสำคัญ', accessTier: 'BLACK', imageUrl: IMAGES.executive },
      { id: 'f2-private', floorId: 'F2', name: 'Private Dining Room', thaiName: 'ห้องอาหารส่วนตัว', description: 'ห้องปิดผนึกกระจกรมควัน พร้อมโต๊ะหินอ่อน Book-matched สำหรับ 6–12 ท่าน', accessTier: 'GOLD', imageUrl: IMAGES.executive },
      { id: 'f2-vip-rec', floorId: 'F2', name: 'VIP Reception', thaiName: 'จุดต้อนรับ VIP', description: 'ทางเข้าเฉพาะสำหรับสมาชิกโดยไม่ต้องผ่านโถงหลัก', accessTier: 'BLACK', imageUrl: IMAGES.atrium360 },
      { id: 'f2-vvip', floorId: 'F2', name: 'VVIP Lounge', thaiName: 'วีวีไอพีเลานจ์', description: 'พื้นที่สงวนสิทธิ์สำหรับสมาชิก NOIRÉ GOLD พร้อมผู้ดูแลส่วนตัว', accessTier: 'GOLD', imageUrl: IMAGES.executive },
      { id: 'f2-signature', floorId: 'F2', name: 'SIGNATURE Lounge', thaiName: 'ซิกเนเจอร์เลานจ์', description: 'ห้องรับรองพิเศษเฉพาะผู้ได้รับคำเชิญ NOIRÉ SIGNATURE เท่านั้น', accessTier: 'SIGNATURE', imageUrl: IMAGES.executive },
      { id: 'f2-concierge', floorId: 'F2', name: 'Concierge Service Point', thaiName: 'จุดบริการคอนเซียร์จ', description: 'ทีมงานดูแลการจอง เมนูเฉพาะบุคคล และประสานงานยานพาหนะ', accessTier: 'GOLD', imageUrl: IMAGES.atrium360 },
    ],
  },
  {
    id: 'F3',
    code: '03',
    name: 'ENTERTAINMENT HALL',
    thaiTitle: 'ชั้น 3: Entertainment Hall',
    subtitle: 'ฮอลล์การแสดงดนตรีอะคูสติก แจ๊ส และพื้นที่จัดงานรับรองส่วนตัว',
    areaSqm: 165,
    roleSummary: 'รองรับกิจกรรม การแสดง ดนตรี และงานรับรองส่วนตัว',
    heroImage: IMAGES.entertainment,
    zones: [
      { id: 'f3-hall', floorId: 'F3', name: 'Main Entertainment Hall', thaiName: 'ฮอลล์การแสดงหลัก', description: 'ที่นั่งแบบอัฒจันทร์โค้งโอบล้อมเวที มองเห็นชัดทุกมุมโต๊ะ', accessTier: 'All', imageUrl: IMAGES.entertainment },
      { id: 'f3-stage', floorId: 'F3', name: 'Stage & Performance Area', thaiName: 'เวทีการแสดง', description: 'ออกแบบระบบเสียงอะคูสติกด้วยแผงทองเหลืองแนวตั้ง พร้อมแกรนด์เปียโน', accessTier: 'All', imageUrl: IMAGES.entertainment },
      { id: 'f3-vip', floorId: 'F3', name: 'VIP Lounge', thaiName: 'วีไอพีเลานจ์ชั้น 3', description: 'โซนยกสูงด้านหลังฮอลล์เพื่อมุมมองพาโนรามาและความเป็นส่วนตัว', accessTier: 'BLACK', imageUrl: IMAGES.entertainment },
      { id: 'f3-premium', floorId: 'F3', name: 'Premium Table Zone', thaiName: 'โซนโต๊ะพรีเมียม', description: 'โต๊ะหน้าเวที E01–E09 พร้อมบริการเสิร์ฟถึงที่นั่งตลอดรอบการแสดง', accessTier: 'All', imageUrl: IMAGES.entertainment },
      { id: 'f3-event', floorId: 'F3', name: 'Private Event Area', thaiName: 'พื้นที่จัดงานส่วนตัว', description: 'โซนปรับเปลี่ยนได้สำหรับงานเปิดตัวแบรนด์หรืองานเลี้ยงปิด', accessTier: 'GOLD', imageUrl: IMAGES.entertainment },
      { id: 'f3-control', floorId: 'F3', name: 'Control Room', thaiName: 'ห้องควบคุมระบบแสงเสียง', description: 'ศูนย์ควบคุมระบบแสง อะคูสติก และจอภาพประจำชั้น 3', accessTier: 'SIGNATURE', imageUrl: IMAGES.entertainment },
    ],
  },
  {
    id: 'ROOFTOP',
    code: 'SKY',
    name: 'NOIRÉ SKY',
    thaiTitle: 'Rooftop: NOIRÉ SKY',
    subtitle: 'เลานจ์กลางแจ้งเหนือเส้นขอบฟ้ากรุงเทพฯ บรรยากาศเงียบหรูยามค่ำคืน',
    areaSqm: 140,
    roleSummary: 'เป็นพื้นที่รับรองบนดาดฟ้าพร้อมวิวเมืองและบรรยากาศพรีเมียม',
    heroImage: IMAGES.rooftop,
    zones: [
      { id: 'rt-lounge', floorId: 'ROOFTOP', name: 'Rooftop Lounge', thaiName: 'รูฟท็อปเลานจ์', description: 'โซฟากลางแจ้งสีชาร์โคลพร้อมโคมไฟทองเหลืองอบอุ่น', accessTier: 'All', imageUrl: IMAGES.rooftop },
      { id: 'rt-dining', floorId: 'ROOFTOP', name: 'Outdoor Dining', thaiName: 'เอาท์ดอร์ไดนิ่ง', description: 'โต๊ะอาหารกลางแจ้งใต้แสงดาวพร้อมเมนูคอร์สพิเศษยามดึก', accessTier: 'All', imageUrl: IMAGES.culinary },
      { id: 'rt-city', floorId: 'ROOFTOP', name: 'City View Seating', thaiName: 'โซนชมวิวเมือง', description: 'ที่นั่งแนวหน้าติดราวกระจกไร้ขอบรับวิวมหานครกรุงเทพฯ 180 องศา', accessTier: 'BLACK', imageUrl: IMAGES.rooftop },
      { id: 'rt-private', floorId: 'ROOFTOP', name: 'Private Rooftop Area', thaiName: 'พื้นที่ดาดฟ้าส่วนตัว', description: 'มุมส่วนตัวสุดเอ็กซ์คลูซีฟพร้อมบริกรประจำโซนตลอดคืน', accessTier: 'GOLD', imageUrl: IMAGES.rooftop },
      { id: 'rt-counter', floorId: 'ROOFTOP', name: 'Service Counter', thaiName: 'บาร์หินบะซอลต์', description: 'เคาน์เตอร์เครื่องดื่ม Botanical เย็นฉ่ำพร้อมแสงไฟ Warm Amber', accessTier: 'All', imageUrl: IMAGES.rooftop },
    ],
  },
];

export const INITIAL_TABLES: VenueTable[] = [
  // Floor 1: Grand Lounge & Premium Dining
  { id: 'G01', floorId: 'F1', zoneId: 'f1-lounge', zoneName: 'Grand Lounge', tableType: 'Lounge Booth', minCapacity: 2, maxCapacity: 4, status: 'Reserved', imageUrl: IMAGES.grand, x: 20, y: 34, minSpendThb: 4500 },
  { id: 'G02', floorId: 'F1', zoneId: 'f1-lounge', zoneName: 'Grand Lounge', tableType: 'Lounge Booth', minCapacity: 2, maxCapacity: 4, status: 'Available', imageUrl: IMAGES.grand, x: 20, y: 66, minSpendThb: 4500 },
  { id: 'G03', floorId: 'F1', zoneId: 'f1-dining', zoneName: 'Premium Dining', tableType: 'Dining Table', minCapacity: 2, maxCapacity: 4, status: 'In Use', imageUrl: IMAGES.culinary, x: 48, y: 28, minSpendThb: 6000 },
  { id: 'G04', floorId: 'F1', zoneId: 'f1-dining', zoneName: 'Premium Dining', tableType: 'Dining Table', minCapacity: 4, maxCapacity: 6, status: 'Available', imageUrl: IMAGES.culinary, x: 48, y: 62, minSpendThb: 9000 },
  { id: 'G05', floorId: 'F1', zoneId: 'f1-counter', zoneName: 'Main Service Counter', tableType: 'Bar Seating', minCapacity: 1, maxCapacity: 2, status: 'Available', imageUrl: IMAGES.grand, x: 78, y: 36, minSpendThb: 2500 },
  { id: 'G06', floorId: 'F1', zoneId: 'f1-waiting', zoneName: 'Waiting Area', tableType: 'Lounge Booth', minCapacity: 2, maxCapacity: 6, status: 'Cleaning', imageUrl: IMAGES.atrium360, x: 78, y: 70, minSpendThb: 5000 },

  // Floor 2: Executive Lounge & Private Dining
  { id: 'P01', floorId: 'F2', zoneId: 'f2-exec', zoneName: 'Executive Lounge', tableType: 'Lounge Booth', minCapacity: 2, maxCapacity: 4, status: 'Available', imageUrl: IMAGES.executive, x: 22, y: 35, minSpendThb: 12000 },
  { id: 'P02', floorId: 'F2', zoneId: 'f2-exec', zoneName: 'Executive Lounge', tableType: 'Lounge Booth', minCapacity: 4, maxCapacity: 6, status: 'Reserved', imageUrl: IMAGES.executive, x: 22, y: 68, minSpendThb: 15000 },
  { id: 'P03', floorId: 'F2', zoneId: 'f2-private', zoneName: 'Private Dining Room', tableType: 'Private Suite', minCapacity: 6, maxCapacity: 10, status: 'Checked In', imageUrl: IMAGES.executive, x: 52, y: 34, minSpendThb: 35000 },
  { id: 'P04', floorId: 'F2', zoneId: 'f2-vvip', zoneName: 'VVIP Lounge', tableType: 'Private Suite', minCapacity: 4, maxCapacity: 8, status: 'Available', imageUrl: IMAGES.executive, x: 52, y: 70, minSpendThb: 40000 },
  { id: 'S01', floorId: 'F2', zoneId: 'f2-signature', zoneName: 'SIGNATURE Lounge', tableType: 'Private Suite', minCapacity: 4, maxCapacity: 12, status: 'Available', imageUrl: IMAGES.executive, x: 82, y: 50, minSpendThb: 65000, notes: 'Invitation Only · Private Concierge' },

  // Floor 3: Entertainment Hall — EXACT specification from blueprint (E01–E09)
  { id: 'E01', floorId: 'F3', zoneId: 'f3-premium', zoneName: 'Premium Table Zone', tableType: 'Stage Front', minCapacity: 1, maxCapacity: 2, status: 'Available', imageUrl: IMAGES.entertainment, x: 24, y: 28, minSpendThb: 4000, notes: 'มุมหน้าเวทีสำหรับ 2 ท่าน' },
  { id: 'E02', floorId: 'F3', zoneId: 'f3-premium', zoneName: 'Premium Table Zone', tableType: 'Stage Front', minCapacity: 2, maxCapacity: 4, status: 'Reserved', imageUrl: IMAGES.entertainment, x: 42, y: 26, minSpendThb: 7500, notes: 'หน้าเวทีกลาง เห็นการแสดงชัด' },
  { id: 'E03', floorId: 'F3', zoneId: 'f3-hall', zoneName: 'Main Entertainment Hall', tableType: 'Lounge Booth', minCapacity: 4, maxCapacity: 6, status: 'Available', imageUrl: IMAGES.entertainment, x: 62, y: 28, minSpendThb: 11000 },
  { id: 'E04', floorId: 'F3', zoneId: 'f3-vip', zoneName: 'VIP Lounge', tableType: 'Private Suite', minCapacity: 6, maxCapacity: 8, status: 'In Use', imageUrl: IMAGES.entertainment, x: 82, y: 30, minSpendThb: 18000 },
  { id: 'E05', floorId: 'F3', zoneId: 'f3-premium', zoneName: 'Premium Table Zone', tableType: 'Stage Front', minCapacity: 2, maxCapacity: 4, status: 'Available', imageUrl: IMAGES.entertainment, x: 26, y: 56, minSpendThb: 7500 },
  { id: 'E06', floorId: 'F3', zoneId: 'f3-event', zoneName: 'Private Event Area', tableType: 'Private Suite', minCapacity: 6, maxCapacity: 10, status: 'Available', imageUrl: IMAGES.entertainment, x: 48, y: 58, minSpendThb: 28000, notes: 'โต๊ะกลุ่มใหญ่ 10 ที่นั่ง รองรับงานรับรอง' },
  { id: 'E07', floorId: 'F3', zoneId: 'f3-hall', zoneName: 'Main Entertainment Hall', tableType: 'Lounge Booth', minCapacity: 4, maxCapacity: 6, status: 'Reserved', imageUrl: IMAGES.entertainment, x: 70, y: 58, minSpendThb: 11000 },
  { id: 'E08', floorId: 'F3', zoneId: 'f3-vip', zoneName: 'VIP Lounge', tableType: 'Private Suite', minCapacity: 6, maxCapacity: 8, status: 'Available', imageUrl: IMAGES.entertainment, x: 34, y: 82, minSpendThb: 18000 },
  { id: 'E09', floorId: 'F3', zoneId: 'f3-hall', zoneName: 'Main Entertainment Hall', tableType: 'Lounge Booth', minCapacity: 2, maxCapacity: 4, status: 'Out of Service', imageUrl: IMAGES.entertainment, x: 64, y: 82, minSpendThb: 6500, notes: 'ปรับตั้งระบบเสียงประจำสัปดาห์' },

  // Rooftop: NOIRÉ SKY
  { id: 'R01', floorId: 'ROOFTOP', zoneId: 'rt-city', zoneName: 'City View Seating', tableType: 'City View Terrace', minCapacity: 2, maxCapacity: 4, status: 'Reserved', imageUrl: IMAGES.rooftop, x: 20, y: 26, minSpendThb: 8500 },
  { id: 'R02', floorId: 'ROOFTOP', zoneId: 'rt-city', zoneName: 'City View Seating', tableType: 'City View Terrace', minCapacity: 2, maxCapacity: 4, status: 'Available', imageUrl: IMAGES.rooftop, x: 44, y: 22, minSpendThb: 8500 },
  { id: 'R03', floorId: 'ROOFTOP', zoneId: 'rt-dining', zoneName: 'Outdoor Dining', tableType: 'Dining Table', minCapacity: 2, maxCapacity: 6, status: 'Available', imageUrl: IMAGES.culinary, x: 70, y: 30, minSpendThb: 10000 },
  { id: 'R04', floorId: 'ROOFTOP', zoneId: 'rt-lounge', zoneName: 'Rooftop Lounge', tableType: 'Lounge Booth', minCapacity: 4, maxCapacity: 6, status: 'In Use', imageUrl: IMAGES.rooftop, x: 30, y: 66, minSpendThb: 12000 },
  { id: 'R05', floorId: 'ROOFTOP', zoneId: 'rt-private', zoneName: 'Private Rooftop Area', tableType: 'Private Suite', minCapacity: 6, maxCapacity: 10, status: 'Available', imageUrl: IMAGES.rooftop, x: 74, y: 70, minSpendThb: 32000, notes: 'มุมพาโนรามาส่วนตัววิวเมือง 180°' },
];

export const INITIAL_MEMBERS: MemberRecord[] = [
  {
    memberId: 'NR-SIG-0007',
    fullName: 'คุณวรินทร วัฒนากูล',
    phone: '081-902-8844',
    email: 'warinthorn.w@example.com',
    birthDate: '1988-04-12',
    tier: 'SIGNATURE',
    status: 'Active',
    joinedDate: '2025-09-01',
    expiryDate: '2027-08-31',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'คุณณัฐดนัย (Head Concierge)',
    visitsCount: 28,
    totalSpendThb: 942000,
    notes: 'ชอบโต๊ะ S01 และเครื่องดื่ม Smoked Yuzu Reserve',
    qrSecret: 'SIG7-9A2F',
  },
  {
    memberId: 'NR-GLD-0104',
    fullName: 'คุณพิมพ์มาดา สุวรรณโชติ',
    phone: '089-412-5590',
    email: 'pimmada.s@example.com',
    birthDate: '1991-11-23',
    tier: 'GOLD',
    status: 'Active',
    joinedDate: '2026-01-15',
    expiryDate: '2027-01-14',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'คุณศิรประภา (Concierge)',
    visitsCount: 15,
    totalSpendThb: 386000,
    notes: 'แพ้อาหารทะเลที่มีเปลือกบางชนิด',
    qrSecret: 'GLD4-4K8M',
  },
  {
    memberId: 'NR-BLK-0482',
    fullName: 'คุณกฤตภาส เตชะไพบูลย์',
    phone: '086-778-1120',
    email: 'krittapas.t@example.com',
    birthDate: '1994-07-08',
    tier: 'BLACK',
    status: 'Active',
    joinedDate: '2026-03-10',
    expiryDate: '2027-03-09',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'ทีมบริการสมาชิกกลาง',
    visitsCount: 9,
    totalSpendThb: 118500,
    qrSecret: 'BLK2-7Q1P',
  },
  {
    memberId: 'NR-BLK-0219',
    fullName: 'คุณชลธิชา อัครเดช',
    phone: '082-335-6601',
    email: 'chonticha.a@example.com',
    birthDate: '1993-02-19',
    tier: 'BLACK',
    status: 'Expiring Soon',
    joinedDate: '2025-12-28',
    expiryDate: '2026-12-28',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'ทีมบริการสมาชิกกลาง',
    visitsCount: 11,
    totalSpendThb: 164000,
    qrSecret: 'BLK9-2V6Z',
  },
  {
    memberId: 'APP-2026-0091',
    fullName: 'คุณธนดล มงคลพิพัฒน์',
    phone: '084-650-9912',
    email: 'thanadol.m@example.com',
    birthDate: '1989-09-30',
    tier: 'GOLD',
    status: 'Pending',
    joinedDate: TODAY_BD,
    expiryDate: '-',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'รอการอนุมัติ',
    visitsCount: 2,
    totalSpendThb: 24000,
    notes: 'แนะนำโดยสมาชิก NR-SIG-0007',
    qrSecret: 'PEND-1X9C',
  },
  {
    memberId: 'APP-2026-0092',
    fullName: 'คุณรัญชิดา จันทรา',
    phone: '085-119-4022',
    email: 'ranchida.j@example.com',
    birthDate: '1996-05-14',
    tier: 'BLACK',
    status: 'Under Review',
    joinedDate: TODAY_BD,
    expiryDate: '-',
    pdpaAccepted: true,
    verifiedContact: true,
    conciergeAssigned: 'รอการอนุมัติ',
    visitsCount: 1,
    totalSpendThb: 8500,
    qrSecret: 'PEND-5T3B',
  },
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    bookingId: 'BK-261220-001',
    customerId: 'NR-SIG-0007',
    customerName: 'คุณวรินทร วัฒนากูล',
    phone: '081-902-8844',
    email: 'warinthorn.w@example.com',
    memberTier: 'SIGNATURE',
    businessDate: TODAY_BD,
    startTime: '21:30',
    endTime: '00:30',
    guests: 8,
    floorId: 'F2',
    zoneId: 'f2-private',
    tableId: 'P03',
    specialRequests: 'จัดเตรียมเมนู Zero-Proof Pairing 8 ชุด และดอกไม้สีขาวเรียบ',
    assignedStaff: 'คุณณัฐดนัย',
    channel: 'Concierge',
    status: 'Checked In',
    createdAt: `${TODAY_BD} 14:20`,
    orderId: 'ORD-8801',
  },
  {
    bookingId: 'BK-261220-002',
    customerId: 'NR-GLD-0104',
    customerName: 'คุณพิมพ์มาดา สุวรรณโชติ',
    phone: '089-412-5590',
    memberTier: 'GOLD',
    businessDate: TODAY_BD,
    startTime: '22:00',
    endTime: '01:00',
    guests: 4,
    floorId: 'F3',
    zoneId: 'f3-premium',
    tableId: 'E02',
    specialRequests: 'ขอที่นั่งมุมตรงเวทีสำหรับรอบดนตรีแจ๊ส 23:00 น.',
    assignedStaff: 'คุณศิรประภา',
    channel: 'LINE Official Account',
    status: 'Confirmed',
    createdAt: `${TODAY_BD} 15:45`,
  },
  {
    bookingId: 'BK-261220-003',
    customerId: 'NR-BLK-0482',
    customerName: 'คุณกฤตภาส เตชะไพบูลย์',
    phone: '086-778-1120',
    memberTier: 'BLACK',
    businessDate: TODAY_BD,
    startTime: '21:00',
    endTime: '23:30',
    guests: 4,
    floorId: 'F1',
    zoneId: 'f1-dining',
    tableId: 'G03',
    assignedStaff: 'คุณแพรวา',
    channel: 'Website',
    status: 'In Service',
    createdAt: `${TODAY_BD} 11:10`,
    orderId: 'ORD-8802',
    paymentId: 'PAY-4402',
  },
  {
    bookingId: 'BK-261220-004',
    customerId: 'GST-2094',
    customerName: 'คุณปณิธาน รัตนพงศ์',
    phone: '091-220-7745',
    memberTier: 'Guest',
    businessDate: TODAY_BD,
    startTime: '23:00',
    endTime: '02:00',
    guests: 4,
    floorId: 'ROOFTOP',
    zoneId: 'rt-city',
    tableId: 'R01',
    specialRequests: 'ฉลองวันเกิดแบบส่วนตัว',
    assignedStaff: 'คุณกมลชนก',
    channel: 'Website',
    status: 'Confirmed',
    createdAt: `${TODAY_BD} 17:05`,
  },
  {
    bookingId: 'BK-261220-005',
    customerId: 'NR-BLK-0219',
    customerName: 'คุณชลธิชา อัครเดช',
    phone: '082-335-6601',
    memberTier: 'BLACK',
    businessDate: TODAY_BD,
    startTime: '22:30',
    endTime: '01:30',
    guests: 6,
    floorId: 'F3',
    zoneId: 'f3-hall',
    tableId: 'E07',
    assignedStaff: 'คุณธัญญา',
    channel: 'Mobile Web',
    status: 'Pending',
    createdAt: `${TODAY_BD} 18:12`,
  },
  {
    bookingId: 'BK-261220-006',
    customerId: 'GST-2110',
    customerName: 'คุณอชิรวิชญ์ เลิศวงศ์',
    phone: '087-540-3381',
    memberTier: 'Guest',
    businessDate: TODAY_BD,
    startTime: '22:00',
    endTime: '00:30',
    guests: 6,
    floorId: 'ROOFTOP',
    zoneId: 'rt-lounge',
    tableId: 'R04',
    assignedStaff: 'คุณกมลชนก',
    channel: 'Reception',
    status: 'In Service',
    createdAt: `${TODAY_BD} 21:05`,
    orderId: 'ORD-8803',
  },
  {
    bookingId: 'BK-261220-007',
    customerId: 'NR-GLD-0104',
    customerName: 'คุณพิมพ์มาดา สุวรรณโชติ',
    phone: '089-412-5590',
    memberTier: 'GOLD',
    businessDate: TOMORROW_BD,
    startTime: '21:30',
    endTime: '00:30',
    guests: 6,
    floorId: 'F2',
    zoneId: 'f2-exec',
    tableId: 'P02',
    specialRequests: 'รับรองแขกจากต่างประเทศ',
    assignedStaff: 'คุณศิรประภา',
    channel: 'Concierge',
    status: 'Confirmed',
    createdAt: `${TODAY_BD} 16:40`,
  },
  {
    bookingId: 'BK-261220-008',
    customerId: 'GST-2122',
    customerName: 'คุณณัชชา พูลสวัสดิ์',
    phone: '083-990-1414',
    memberTier: 'Guest',
    businessDate: TODAY_BD,
    startTime: '22:00',
    endTime: '01:00',
    guests: 8,
    floorId: 'F3',
    zoneId: 'f3-event',
    tableId: 'E06',
    assignedStaff: 'คุณธัญญา',
    channel: 'LINE Official Account',
    status: 'Pending',
    isWaitlist: true,
    createdAt: `${TODAY_BD} 18:22`,
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  { id: 'GAL-01', title: 'Grand Lounge & Chandelier', floorId: 'F1', zoneName: 'Grand Lounge', tableId: 'G01', category: 'Recommended', imageUrl: IMAGES.grand, description: 'โถงต้อนรับเพดานสูงหินอ่อน Nero Marquina และไม้ Walnut เข้ม ใต้แสงไฟ Champagne Gold', recommended: true, approvalStatus: 'Approved', uploadedBy: 'Gallery Admin', sortOrder: 1 },
  { id: 'GAL-02', title: 'Grand Atrium Staircase', floorId: 'F1', zoneName: 'Grand Reception', category: 'Floor', imageUrl: IMAGES.atrium360, description: 'บันไดหินอ่อนคู่เชื่อมต่อชั้น 1 และชั้น 2 พร้อมเคาน์เตอร์เครื่องดื่มกลางโถง', recommended: true, approvalStatus: 'Approved', uploadedBy: 'Gallery Admin', sortOrder: 2 },
  { id: 'GAL-03', title: 'Executive Private Dining Suite', floorId: 'F2', zoneName: 'Private Dining Room', tableId: 'P03', category: 'Table', imageUrl: IMAGES.executive, description: 'ห้องอาหารส่วนตัวปิดผนึกกระจกรมควัน รองรับแขก 6–10 ท่านอย่างเงียบสงบ', recommended: true, approvalStatus: 'Approved', uploadedBy: 'Gallery Admin', sortOrder: 3 },
  { id: 'GAL-04', title: 'Acoustic Entertainment Hall', floorId: 'F3', zoneName: 'Main Entertainment Hall', tableId: 'E02', category: 'Zone', imageUrl: IMAGES.entertainment, description: 'ฮอลล์การแสดงดนตรีอะคูสติกพร้อมที่นั่งโค้งและโต๊ะหน้าเวที E01–E09', recommended: true, approvalStatus: 'Approved', uploadedBy: 'Gallery Admin', sortOrder: 4 },
  { id: 'GAL-05', title: 'NOIRÉ SKY Bangkok Terrace', floorId: 'ROOFTOP', zoneName: 'City View Seating', tableId: 'R01', category: 'Recommended', imageUrl: IMAGES.rooftop, description: 'เลานจ์กลางแจ้งพร้อมบาร์หินบะซอลต์และวิวมหานครกรุงเทพฯ 180 องศา', recommended: true, approvalStatus: 'Approved', uploadedBy: 'Gallery Admin', sortOrder: 5 },
  { id: 'GAL-06', title: 'Culinary & Zero-Proof Pairing', floorId: 'F1', zoneName: 'Premium Dining', tableId: 'G03', category: 'Culinary', imageUrl: IMAGES.culinary, description: 'อาหารร่วมสมัยจับคู่เครื่องดื่ม Botanical ไร้แอลกอฮอล์ในแก้วคริสตัล', recommended: false, approvalStatus: 'Approved', uploadedBy: 'Kitchen Team', sortOrder: 6 },
  { id: 'GAL-07', title: 'Stage Acoustic Study (Angle B)', floorId: 'F3', zoneName: 'Stage & Performance Area', tableId: 'E06', category: 'Table', imageUrl: IMAGES.entertainment, description: 'มุมมองจากโซนโต๊ะกลุ่มใหญ่ E06 เข้าหาเวทีแกรนด์เปียโน', recommended: false, approvalStatus: 'Pending GM Approval', uploadedBy: 'Technical Team', sortOrder: 7 },
];

export const TOUR_HOTSPOTS: TourHotspot[] = [
  { id: 'hs-1', floorId: 'F1', title: 'Grand Reception & Bar', subtitle: 'เช็กอินด้วย QR Code & เครื่องดื่มต้อนรับ', xPercent: 50, yPercent: 64, targetZoneId: 'f1-counter', targetTableId: 'G05' },
  { id: 'hs-2', floorId: 'F1', title: 'Grand Lounge Booth', subtitle: 'โต๊ะ G01 · 2–4 ที่นั่ง', xPercent: 22, yPercent: 72, targetZoneId: 'f1-lounge', targetTableId: 'G01' },
  { id: 'hs-3', floorId: 'F1', title: 'Mezzanine to Floor 2', subtitle: 'ขึ้นสู่ Executive & SIGNATURE Lounge', xPercent: 78, yPercent: 42, targetZoneId: 'f2-exec', targetTableId: 'P03' },
  { id: 'hs-4', floorId: 'F2', title: 'Book-Matched Marble Table', subtitle: 'Private Dining Room P03 · 6–10 ที่นั่ง', xPercent: 50, yPercent: 62, targetZoneId: 'f2-private', targetTableId: 'P03' },
  { id: 'hs-5', floorId: 'F3', title: 'Acoustic Stage', subtitle: 'เวทีแสดงดนตรีแจ๊สสดทุกคืน 22:30 น.', xPercent: 58, yPercent: 46, targetZoneId: 'f3-stage', targetTableId: 'E02' },
  { id: 'hs-6', floorId: 'F3', title: 'Table E06 Group Booth', subtitle: 'รองรับ 10 ที่นั่ง · งานรับรองส่วนตัว', xPercent: 30, yPercent: 74, targetZoneId: 'f3-event', targetTableId: 'E06' },
  { id: 'hs-7', floorId: 'ROOFTOP', title: 'Basalt Zero-Proof Bar', subtitle: 'Service Counter · เครื่องดื่มสมุนไพรคราฟต์', xPercent: 26, yPercent: 56, targetZoneId: 'rt-counter' },
  { id: 'hs-8', floorId: 'ROOFTOP', title: 'City View Terrace R01', subtitle: '2–4 ที่นั่ง · วิวมหานครกรุงเทพฯ', xPercent: 74, yPercent: 64, targetZoneId: 'rt-city', targetTableId: 'R01' },
];

export const INITIAL_STAFF: StaffMember[] = [
  { staffId: 'ST-001', name: 'คุณธีรภัทร โชติวัฒนา', role: 'Owner', department: 'Executive', shift: '20:00–02:00', clockStatus: 'On Duty', lastClockIn: '20:15', performanceScore: 99, assignedFloor: 'ALL' },
  { staffId: 'ST-002', name: 'คุณเมธาวี รัตนสิริ', role: 'General Manager', department: 'Executive', shift: '19:30–03:30', clockStatus: 'On Duty', lastClockIn: '19:28', performanceScore: 97, assignedFloor: 'ALL' },
  { staffId: 'ST-003', name: 'คุณปรีชา ตั้งเจริญ', role: 'Operations Manager', department: 'Operations', shift: '20:00–04:00', clockStatus: 'On Duty', lastClockIn: '19:52', performanceScore: 95, assignedFloor: 'ALL' },
  { staffId: 'ST-004', name: 'คุณณัฐวุฒิ ศรีสวัสดิ์', role: 'Floor Manager', department: 'Operations', shift: '20:00–04:00', clockStatus: 'On Duty', lastClockIn: '20:01', performanceScore: 94, assignedFloor: 'F3' },
  { staffId: 'ST-005', name: 'คุณศิรประภา พันธ์ดี', role: 'Reservation Manager', department: 'Guest Services', shift: '18:00–02:00', clockStatus: 'On Duty', lastClockIn: '17:58', performanceScore: 96, assignedFloor: 'ALL' },
  { staffId: 'ST-006', name: 'คุณอริสรา ภูวนาถ', role: 'Membership Manager', department: 'Guest Services', shift: '17:00–01:00', clockStatus: 'On Duty', lastClockIn: '16:55', performanceScore: 95, assignedFloor: 'F2' },
  { staffId: 'ST-007', name: 'คุณแพรวา บุญยะเวช', role: 'Reception', department: 'Guest Services', shift: '20:00–04:00', clockStatus: 'On Duty', lastClockIn: '19:50', performanceScore: 93, assignedFloor: 'F1' },
  { staffId: 'ST-008', name: 'คุณณัฐดนัย วิเศษกุล', role: 'Concierge', department: 'Guest Services', shift: '20:30–03:30', clockStatus: 'On Duty', lastClockIn: '20:22', performanceScore: 98, assignedFloor: 'F2' },
  { staffId: 'ST-009', name: 'คุณกมลชนก ดารารัตน์', role: 'Service Team', department: 'Guest Services', shift: '20:00–04:00', clockStatus: 'On Duty', lastClockIn: '19:58', performanceScore: 92, assignedFloor: 'ROOFTOP', leavePending: true, shiftSwapNote: 'ขอเปลี่ยนกะวันเสาร์เป็นทีมเช้า' },
  { staffId: 'ST-010', name: 'เชฟภัทรดนัย เอมโอช', role: 'Kitchen Team', department: 'Culinary', shift: '18:00–03:00', clockStatus: 'On Duty', lastClockIn: '17:45', performanceScore: 97, assignedFloor: 'F1' },
  { staffId: 'ST-011', name: 'คุณปกรณ์ อุดมเดช', role: 'Technical Team', department: 'Technical', shift: '19:00–03:30', clockStatus: 'Scheduled', performanceScore: 94, assignedFloor: 'F3' },
  { staffId: 'ST-012', name: 'คุณสมชาย รักษาธรรม', role: 'Security', department: 'Security', shift: '20:00–04:30', clockStatus: 'On Duty', lastClockIn: '19:40', performanceScore: 95, assignedFloor: 'ALL' },
  { staffId: 'ST-013', name: 'คุณวิไลวรรณ คงเจริญ', role: 'Accounting', department: 'Finance', shift: '15:00–23:00', clockStatus: 'On Leave', performanceScore: 96, assignedFloor: 'ALL' },
];

export const INITIAL_INCIDENTS: IncidentReport[] = [
  { id: 'INC-104', date: TODAY_BD, time: '21:18', floorId: 'F3', title: 'ปรับเทียบไมโครโฟนช่อง 2 บนเวทีก่อนรอบ 23:00 น.', severity: 'Medium', reportedBy: 'คุณณัฐวุฒิ', status: 'In Progress' },
  { id: 'INC-103', date: TODAY_BD, time: '20:42', floorId: 'F3', title: 'โต๊ะ E09 ปิดบำรุงรักษาระบบไฟใต้โต๊ะชั่วคราว', severity: 'Low', reportedBy: 'คุณปกรณ์', status: 'Open' },
  { id: 'INC-102', date: addDays(TODAY_BD, -1), time: '00:55', floorId: 'ROOFTOP', title: 'ลมกระโชกแรงบริเวณราวกระจก ร่นเก้าอี้ด้านตะวันตกเข้ามา 1 ม.', severity: 'Low', reportedBy: 'คุณกมลชนก', status: 'Resolved' },
];

export const MENU_ITEMS: MenuItem[] = [
  { id: 'MN-01', name: 'Duck Breast with Black Cherry Jus', category: 'Signature Dining', priceThb: 1450, description: 'อกเป็ดหนังกรอบ เสิร์ฟพร้อมถั่วลันเตาหวาน เห็ดชองเตอเรล และซอสเชอร์รี่ดำ' },
  { id: 'MN-02', name: 'Wagyu Tenderloin A5 Charcoal', category: 'Signature Dining', priceThb: 3200, description: 'เนื้อวากิว A5 ย่างถ่านไม้บินโจตัน ทรัฟเฟิลพูเร่ และซอสพริกไทยดำ' },
  { id: 'MN-03', name: 'Hokkaido Scallop & Yuzu Butter', category: 'Signature Dining', priceThb: 1180, description: 'หอยเชลล์ฮอกไกโดย่างเนยยูซุ เสิร์ฟบนจานหินอุ่น' },
  { id: 'MN-04', name: 'Noiré Smoked Amber (Zero-Proof)', category: 'Zero-Proof Botanicals', priceThb: 480, description: 'เครื่องดื่มสกัดสมุนไพรรมควัน ส้มยูซุ ลาเวนเดอร์ และน้ำผึ้งป่า ไม่มีแอลกอฮอล์' },
  { id: 'MN-05', name: 'Velvet Fig & Bergamot Spritz', category: 'Zero-Proof Botanicals', priceThb: 450, description: 'อินทผาลัม มะกรูดหอม และโทนิกพฤกษศาสตร์ฟองละเอียด' },
  { id: 'MN-06', name: 'Oolong Cold Brew Reserve', category: 'Artisan Tea & Coffee', priceThb: 380, description: 'ชาอู่หลงยอดดอยสกัดเย็น 18 ชั่วโมง เสิร์ฟพร้อมน้ำแข็งคริสตัล' },
  { id: 'MN-07', name: 'Private Tasting Pairing (4 Guests)', category: 'Private Experience', priceThb: 12800, description: 'คอร์สอาหาร 5 คอร์สจับคู่เครื่องดื่ม Botanical ไร้แอลกอฮอล์สำหรับห้องรับรอง' },
];

export const INITIAL_ORDERS: PosOrder[] = [
  {
    orderId: 'ORD-8801',
    bookingId: 'BK-261220-001',
    tableId: 'P03',
    customerName: 'คุณวรินทร วัฒนากูล',
    businessDate: TODAY_BD,
    items: [
      { menuItemId: 'MN-07', name: 'Private Tasting Pairing (4 Guests)', qty: 2, unitPrice: 12800 },
      { menuItemId: 'MN-04', name: 'Noiré Smoked Amber (Zero-Proof)', qty: 4, unitPrice: 480 },
    ],
    discountThb: 2500,
    subtotalThb: 27520,
    totalThb: 25020,
    paymentStatus: 'Unpaid',
    createdAt: `${TODAY_BD} 21:45`,
  },
  {
    orderId: 'ORD-8802',
    bookingId: 'BK-261220-003',
    tableId: 'G03',
    customerName: 'คุณกฤตภาส เตชะไพบูลย์',
    businessDate: TODAY_BD,
    items: [
      { menuItemId: 'MN-01', name: 'Duck Breast with Black Cherry Jus', qty: 2, unitPrice: 1450 },
      { menuItemId: 'MN-02', name: 'Wagyu Tenderloin A5 Charcoal', qty: 1, unitPrice: 3200 },
      { menuItemId: 'MN-05', name: 'Velvet Fig & Bergamot Spritz', qty: 4, unitPrice: 450 },
    ],
    discountThb: 0,
    subtotalThb: 7900,
    totalThb: 7900,
    paymentId: 'PAY-4402',
    paymentMethod: 'QR PromptPay',
    paymentStatus: 'Paid',
    createdAt: `${TODAY_BD} 21:20`,
  },
  {
    orderId: 'ORD-8803',
    bookingId: 'BK-261220-006',
    tableId: 'R04',
    customerName: 'คุณอชิรวิชญ์ เลิศวงศ์',
    businessDate: TODAY_BD,
    items: [
      { menuItemId: 'MN-03', name: 'Hokkaido Scallop & Yuzu Butter', qty: 3, unitPrice: 1180 },
      { menuItemId: 'MN-04', name: 'Noiré Smoked Amber (Zero-Proof)', qty: 6, unitPrice: 480 },
    ],
    discountThb: 0,
    subtotalThb: 6420,
    totalThb: 6420,
    paymentStatus: 'Unpaid',
    createdAt: `${TODAY_BD} 22:15`,
  },
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  { id: 'EXP-301', date: TODAY_BD, category: 'Ingredients', description: 'วัตถุดิบ Fine Dining & สมุนไพร Botanical ประจำสัปดาห์', amountThb: 84500, status: 'Approved' },
  { id: 'EXP-302', date: TODAY_BD, category: 'Lighting & Sound', description: 'ค่าบำรุงรักษาแผงควบคุมแสงเสียง Entertainment Hall', amountThb: 18500, status: 'Approved' },
  { id: 'EXP-303', date: addDays(TODAY_BD, -2), category: 'Marketing', description: 'ถ่ายทำแคมเปญเปิดตัว NOIRÉ SKY ประจำฤดูกาล', amountThb: 45000, status: 'Pending' },
  { id: 'EXP-304', date: addDays(TODAY_BD, -3), category: 'Staffing', description: 'ค่าตอบแทนวงดนตรีแจ๊สอะคูสติก (3 คืน)', amountThb: 36000, status: 'Approved' },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'INV-01', name: 'Botanical Distillate Amber Reserve', category: 'Zero-Proof Spirits', stockQty: 28, unit: 'ขวด', reorderLevel: 12, supplier: 'Bangkok Craft Botanicals' },
  { id: 'INV-02', name: 'Yuzu Cold-Pressed Essence (Japan)', category: 'Botanicals & Citrus', stockQty: 9, unit: 'ลิตร', reorderLevel: 10, supplier: 'Kochi Fine Imports' },
  { id: 'INV-03', name: 'Wagyu Tenderloin A5', category: 'Fine Ingredients', stockQty: 14, unit: 'กก.', reorderLevel: 8, supplier: 'Prime Butcher BKK' },
  { id: 'INV-04', name: 'Crystal Coupe Glassware', category: 'Glassware & Service', stockQty: 96, unit: 'ใบ', reorderLevel: 40, supplier: 'Maison Tableware' },
  { id: 'INV-05', name: 'Organic Oolong Reserve Tea', category: 'Botanicals & Citrus', stockQty: 4, unit: 'กก.', reorderLevel: 5, supplier: 'Doi Pha Hom Pok Estate' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'NT-01', audience: 'Staff', channel: 'Admin Dashboard', title: 'ใบสมัครสมาชิกใหม่รอการพิจารณา', message: 'คุณธนดล มงคลพิพัฒน์ ยื่นคำขอระดับ NOIRÉ GOLD (APP-2026-0091)', timestamp: '10 นาทีที่แล้ว', read: false, refId: 'APP-2026-0091' },
  { id: 'NT-02', audience: 'Staff', channel: 'Admin Dashboard', title: 'คำขอจองใหม่พร้อม Waitlist', message: 'คุณณัชชา พูลสวัสดิ์ จองโต๊ะ E06 ชั้น 3 สำหรับ 8 ท่าน (22:00–01:00)', timestamp: '18 นาทีที่แล้ว', read: false, refId: 'BK-261220-008' },
  { id: 'NT-03', audience: 'Customer', channel: 'LINE OA', title: 'ยืนยันการจองโต๊ะสำเร็จ', message: 'BK-261220-002 โต๊ะ E02 ชั้น 3 Entertainment Hall รอบวันที่วันนี้ เวลา 22:00–01:00 น.', timestamp: '2 ชั่วโมงที่แล้ว', read: false, refId: 'BK-261220-002' },
  { id: 'NT-04', audience: 'Customer', channel: 'Email', title: 'แจ้งเตือนสมาชิกใกล้หมดอายุ', message: 'บัตร NOIRÉ BLACK ของคุณชลธิชา อัครเดช จะหมดอายุในวันที่ 28 ธ.ค. 2026', timestamp: '5 ชั่วโมงที่แล้ว', read: true, refId: 'NR-BLK-0219' },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'LOG-501', timestamp: `${TODAY_BD} 21:45`, actor: 'คุณณัฐดนัย', role: 'Concierge', action: 'CREATE_ORDER', entity: 'ORD-8801', detail: 'เปิดออเดอร์เชื่อมโยง Booking BK-261220-001 (โต๊ะ P03)' },
  { id: 'LOG-502', timestamp: `${TODAY_BD} 21:32`, actor: 'คุณแพรวา', role: 'Reception', action: 'CHECK_IN', entity: 'BK-261220-001', detail: 'สแกน QR Code ยืนยันตัวตนสมาชิก NR-SIG-0007 สำเร็จ' },
  { id: 'LOG-503', timestamp: `${TODAY_BD} 19:50`, actor: 'คุณเมธาวี', role: 'General Manager', action: 'APPROVE_GALLERY', entity: 'GAL-05', detail: 'อนุมัติภาพ NOIRÉ SKY Bangkok Terrace เพื่อเผยแพร่หน้าเว็บไซต์' },
  { id: 'LOG-504', timestamp: `${TODAY_BD} 17:10`, actor: 'คุณอริสรา', role: 'Membership Manager', action: 'REVIEW_MEMBER', entity: 'APP-2026-0092', detail: 'ตรวจสอบหมายเลขโทรศัพท์และสถานะ PDPA ครบถ้วน' },
];

export const INITIAL_SETTINGS: SystemSettings = {
  venueName: 'NOIRÉ',
  openTime: '21:00',
  closeTime: '03:00',
  maxAdvanceDays: 30,
  vvipPriorityHours: 48,
  pdpaPolicyVersion: '2026.2',
  mfaRequired: true,
  autoAntiReuseQr: true,
  backupSchedule: 'Daily 05:00 ICT (Encrypted Snapshot)',
};

export const REVENUE_SERIES = [
  { day: '14 ธ.ค.', revenue: 285000, expense: 142000, guests: 68 },
  { day: '15 ธ.ค.', revenue: 248000, expense: 128000, guests: 56 },
  { day: '16 ธ.ค.', revenue: 312000, expense: 155000, guests: 74 },
  { day: '17 ธ.ค.', revenue: 368000, expense: 162000, guests: 89 },
  { day: '18 ธ.ค.', revenue: 445000, expense: 178000, guests: 112 },
  { day: '19 ธ.ค.', revenue: 512000, expense: 194000, guests: 128 },
  { day: '20 ธ.ค.', revenue: 428000, expense: 184000, guests: 104 },
];

export const PROJECT_BUDGET_80M = [
  { item: 'อาคารและสถาปัตยกรรม', amountM: 22 },
  { item: 'Interior Design', amountM: 18 },
  { item: 'ระบบแสง เสียง อุปกรณ์', amountM: 8 },
  { item: 'เฟอร์นิเจอร์และอุปกรณ์ร้าน', amountM: 7 },
  { item: 'เงินทุนหมุนเวียน', amountM: 7 },
  { item: 'ระบบ IT & Software', amountM: 5 },
  { item: 'ห้องครัวและอุปกรณ์', amountM: 5 },
  { item: 'เงินสำรอง', amountM: 5 },
  { item: 'การตลาดและเปิดตัว', amountM: 3 },
];

export const DATABASE_TABLES_BLUEPRINT = [
  'Users', 'Customers', 'Memberships', 'Member_Tiers', 'Reservations', 'Reservation_Guests',
  'Floors', 'Zones', 'Tables', 'Table_Images', 'Gallery_Images', 'Gallery_Categories',
  'Gallery_Albums', 'Virtual_Tours', 'Staff', 'Roles', 'Shifts', 'Checkins',
  'Orders', 'Payments', 'Notifications', 'Audit_Logs',
];

export const MEMBERSHIP_TIER_INFO = [
  {
    tier: 'BLACK' as const,
    code: 'VIP',
    title: 'NOIRÉ BLACK',
    annualFee: '25,000 บาท / ปี',
    admission: 'สมัครและผ่านการตรวจสอบข้อมูล',
    benefits: [
      'สมัครสมาชิกและตรวจสอบข้อมูลผ่านระบบออนไลน์',
      'จองโต๊ะล่วงหน้าสูงสุด 30 วัน',
      'ดูประวัติการจองและจัดการการต่อเวลา',
      'ช่องทางบริการสมาชิกโดยเฉพาะ',
      'สิทธิพิเศษด้านอาหารและเครื่องดื่ม Botanical',
    ],
  },
  {
    tier: 'GOLD' as const,
    code: 'VVIP',
    title: 'NOIRÉ GOLD',
    annualFee: '85,000 บาท / ปี',
    admission: 'สมัครและผ่านการอนุมัติจากผู้บริหาร',
    benefits: [
      'สิทธิ์จองก่อนสมาชิก VIP (Priority 48 ชม.)',
      'บริการ Concierge ส่วนตัวตลอดรอบบริการ',
      'สิทธิ์เข้าใช้งาน VVIP Lounge และ Private Dining',
      'เข้าร่วมกิจกรรมเฉพาะสมาชิก NOIRÉ GOLD',
      'บริการดูแลและประสานงานการจองแบบครบวงจร',
    ],
  },
  {
    tier: 'SIGNATURE' as const,
    code: 'SIGNATURE',
    title: 'NOIRÉ SIGNATURE',
    annualFee: 'Invitation Only',
    admission: 'เฉพาะผู้ได้รับคำเชิญจากคณะผู้บริหาร',
    benefits: [
      'Concierge ส่วนตัวดูแลเฉพาะรายบุคคล',
      'สิทธิ์เข้าใช้ SIGNATURE Lounge ชั้น 2',
      'การออกแบบเมนูและบริการพิเศษเฉพาะโอกาส',
      'กิจกรรมปิดเฉพาะกลุ่มสมาชิก SIGNATURE',
      'ระบบยืนยันตัวตนด้วย QR Code หมุนเวียนปลอดภัยสูง',
    ],
  },
];
