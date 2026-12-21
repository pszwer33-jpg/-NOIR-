import React, { useState } from 'react';
import { Check, Download, Plus, Shield, Trash2, X } from 'lucide-react';
import { DATABASE_TABLES_BLUEPRINT, FLOORS, IMAGES } from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import { FloorId, IncidentReport } from '../../types/noire';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const GalleryAdminPanel: React.FC = () => {
  const { gallery, addGalleryItem, updateGalleryApproval, deleteGalleryItem } = useNoire();
  const [title, setTitle] = useState('');
  const [floorId, setFloorId] = useState<FloorId>('F3');
  const [zoneName, setZoneName] = useState('Main Entertainment Hall');
  const [tableId, setTableId] = useState('E02');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const imgByFloor: Record<FloorId, string> = {
      F1: IMAGES.grand,
      F2: IMAGES.executive,
      F3: IMAGES.entertainment,
      ROOFTOP: IMAGES.rooftop,
    };
    addGalleryItem({
      title: title.trim(),
      floorId,
      zoneName,
      tableId: tableId.trim() || undefined,
      category: tableId.trim() ? 'Table' : 'Zone',
      imageUrl: imgByFloor[floorId],
      description: description.trim() || 'ภาพพื้นที่สำหรับใช้ประกอบการจองโต๊ะ',
      recommended: false,
      approvalStatus: 'Pending GM Approval',
      uploadedBy: 'Gallery Admin',
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="noire-card-surface rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <label className="md:col-span-3 space-y-1">
          <span className="text-[11px] text-[#817A6F]">ชื่อภาพ / อัลบั้ม</span>
          <input
            type="text"
            placeholder="เช่น Stage View E04"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          />
        </label>
        <label className="md:col-span-2 space-y-1">
          <span className="text-[11px] text-[#817A6F]">ชั้น</span>
          <select
            value={floorId}
            onChange={(e) => setFloorId(e.target.value as FloorId)}
            className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            {FLOORS.map((f) => (
              <option key={f.id} value={f.id}>{f.code === 'SKY' ? 'NOIRÉ SKY' : `ชั้น ${f.code}`}</option>
            ))}
          </select>
        </label>
        <label className="md:col-span-3 space-y-1">
          <span className="text-[11px] text-[#817A6F]">โซน</span>
          <input
            type="text"
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          />
        </label>
        <label className="md:col-span-2 space-y-1">
          <span className="text-[11px] text-[#817A6F]">รหัสโต๊ะ (ถ้ามี)</span>
          <input
            type="text"
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
            className="w-full px-3 py-2 text-xs font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          />
        </label>
        <button
          type="submit"
          className="md:col-span-2 py-2 px-4 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          ส่งขออนุมัติ
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {gallery.map((g) => (
          <div key={g.id} className="noire-card-surface rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/9] relative">
              <ImageWithFallback src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#817A6F] font-mono">{g.id} · {g.floorId}{g.tableId ? ` / ${g.tableId}` : ''}</span>
                  <span
                    className={
                      g.approvalStatus === 'Approved'
                        ? 'text-emerald-300'
                        : g.approvalStatus === 'Rejected'
                          ? 'text-rose-300'
                          : 'text-[#E7C996]'
                    }
                  >
                    {g.approvalStatus}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#F5F2EC] mt-1">{g.title}</div>
                <div className="text-xs text-[#817A6F] mt-0.5">{g.zoneName} · โดย {g.uploadedBy}</div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-white/8">
                {g.approvalStatus !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => updateGalleryApproval(g.id, 'Approved')}
                    className="flex-1 py-1.5 text-xs bg-[#D4AF72] text-[#0A0A0C] font-medium rounded flex items-center justify-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    GM อนุมัติ
                  </button>
                )}
                {g.approvalStatus === 'Pending GM Approval' && (
                  <button
                    type="button"
                    onClick={() => updateGalleryApproval(g.id, 'Rejected')}
                    className="px-2.5 py-1.5 text-xs border border-rose-500/40 text-rose-300 rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(g.id)}
                  className="p-1.5 text-[#817A6F] hover:text-rose-300 ml-auto"
                  aria-label="ลบภาพ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StaffOperationsPanel: React.FC = () => {
  const { staff, incidents, toggleStaffClock, resolveLeaveRequest, updateIncidentStatus, addIncident } = useNoire();
  const [incTitle, setIncTitle] = useState('');
  const [incFloor, setIncFloor] = useState<FloorId>('F3');
  const [incSeverity, setIncSeverity] = useState<IncidentReport['severity']>('Low');

  const handleAddIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incTitle.trim()) return;
    addIncident(incTitle.trim(), incFloor, incSeverity, 'Floor Manager');
    setIncTitle('');
  };

  return (
    <div className="space-y-8">
      <div className="noire-card-surface rounded-xl overflow-x-auto">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base font-medium text-[#F5F2EC]">ตารางพนักงานทั้ง 13 ตำแหน่งหลัก</h3>
            <p className="text-xs text-[#817A6F]">จัดการเวลาเข้าออก กะทำงาน คำขอเปลี่ยนกะ และประเมินผลงาน</p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#E7C996]">
            On Duty {staff.filter((s) => s.clockStatus === 'On Duty').length} / {staff.length}
          </span>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="text-[#817A6F] border-b border-white/10">
            <tr>
              <th className="py-3 px-4 font-normal">รหัส / ชื่อพนักงาน</th>
              <th className="py-3 px-4 font-normal">ตำแหน่ง</th>
              <th className="py-3 px-4 font-normal">กะทำงาน / พื้นที่</th>
              <th className="py-3 px-4 font-normal">สถานะ</th>
              <th className="py-3 px-4 font-normal text-right">ประเมิน</th>
              <th className="py-3 px-4 font-normal text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {staff.map((s) => (
              <tr key={s.staffId} className="hover:bg-white/[0.02]">
                <td className="py-3 px-4">
                  <div className="text-[#F5F2EC]">{s.name}</div>
                  <div className="font-mono text-[11px] text-[#817A6F]">{s.staffId}</div>
                </td>
                <td className="py-3 px-4 text-[#E7C996]">{s.role}</td>
                <td className="py-3 px-4 font-mono tabular-nums text-[#B7B0A3]">
                  {s.shift} · {s.assignedFloor}
                  {s.leavePending && <div className="text-amber-300 font-sans text-[11px]">{s.shiftSwapNote}</div>}
                </td>
                <td className="py-3 px-4">
                  <span className={s.clockStatus === 'On Duty' ? 'text-emerald-300' : 'text-[#817A6F]'}>
                    {s.clockStatus}
                  </span>
                  {s.lastClockIn && <div className="font-mono text-[10px] text-[#817A6F]">เข้า {s.lastClockIn}</div>}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F2EC]">{s.performanceScore}</td>
                <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                  <button
                    type="button"
                    onClick={() => toggleStaffClock(s.staffId)}
                    className="px-2.5 py-1 border border-white/15 rounded text-[#B7B0A3] hover:text-[#F5F2EC]"
                  >
                    {s.clockStatus === 'On Duty' ? 'ลงเวลาออก' : 'ลงเวลาเข้า'}
                  </button>
                  {s.leavePending && (
                    <button
                      type="button"
                      onClick={() => resolveLeaveRequest(s.staffId)}
                      className="px-2.5 py-1 bg-[#D4AF72] text-[#0A0A0C] font-medium rounded"
                    >
                      อนุมัติเปลี่ยนกะ
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Incident Reports */}
      <div className="space-y-4">
        <form onSubmit={handleAddIncident} className="noire-card-surface rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="แจ้งเหตุการณ์หรือปัญหาหน้างานใหม่..."
            value={incTitle}
            onChange={(e) => setIncTitle(e.target.value)}
            className="flex-1 px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          />
          <select
            value={incFloor}
            onChange={(e) => setIncFloor(e.target.value as FloorId)}
            className="px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            <option value="F1">F1</option>
            <option value="F2">F2</option>
            <option value="F3">F3</option>
            <option value="ROOFTOP">ROOFTOP</option>
          </select>
          <select
            value={incSeverity}
            onChange={(e) => setIncSeverity(e.target.value as IncidentReport['severity'])}
            className="px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg whitespace-nowrap"
          >
            บันทึกรายงาน
          </button>
        </form>

        <div className="space-y-2.5">
          {incidents.map((inc) => (
            <div key={inc.id} className="noire-card-surface rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-[#817A6F] font-mono tabular-nums">
                  {inc.id} · {inc.floorId} · {inc.date} {inc.time} · Severity: {inc.severity} · โดย {inc.reportedBy}
                </div>
                <div className="text-sm text-[#F5F2EC] mt-1">{inc.title}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={inc.status}
                  onChange={(e) => updateIncidentStatus(inc.id, e.target.value as IncidentReport['status'])}
                  className="px-3 py-1.5 text-xs bg-[#0E0E12] border border-white/15 rounded-md text-[#E7C996]"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SystemSettingsPanel: React.FC = () => {
  const { settings, updateSettings, auditLogs, resetDemoData } = useNoire();

  const exportAuditCsv = () => {
    const header = 'ID,Timestamp,Actor,Role,Action,Entity,Detail\n';
    const rows = auditLogs
      .map((l) => `${l.id},"${l.timestamp}","${l.actor}","${l.role}",${l.action},${l.entity},"${l.detail.replace(/"/g, '""')}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noire-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="noire-card-surface rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#E7C996]">
            <Shield className="w-4 h-4" />
            <h3 className="text-base font-medium text-[#F5F2EC]">ความปลอดภัย & กติการะบบ</h3>
          </div>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between py-2 border-b border-white/8">
              <span className="text-[#B7B0A3]">เวลาเปิด–ปิดบริการ (Business Date)</span>
              <span className="font-mono text-[#F5F2EC]">{settings.openTime}–{settings.closeTime} น.</span>
            </label>
            <label className="flex items-center justify-between py-2 border-b border-white/8">
              <span className="text-[#B7B0A3]">จองล่วงหน้าสูงสุด (วัน)</span>
              <input
                type="number"
                min={7}
                max={90}
                value={settings.maxAdvanceDays}
                onChange={(e) => updateSettings({ maxAdvanceDays: Number(e.target.value) || 30 })}
                className="w-20 px-2 py-1 text-right font-mono bg-[#0E0E12] border border-white/12 rounded text-[#F5F2EC]"
              />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-white/8 cursor-pointer">
              <span className="text-[#B7B0A3]">Multi-Factor Authentication (MFA)</span>
              <input
                type="checkbox"
                checked={settings.mfaRequired}
                onChange={(e) => updateSettings({ mfaRequired: e.target.checked })}
                className="accent-[#D4AF72]"
              />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-white/8 cursor-pointer">
              <span className="text-[#B7B0A3]">QR Code หมุนเวียนป้องกันการใช้ซ้ำ</span>
              <input
                type="checkbox"
                checked={settings.autoAntiReuseQr}
                onChange={(e) => updateSettings({ autoAntiReuseQr: e.target.checked })}
                className="accent-[#D4AF72]"
              />
            </label>
            <div className="flex items-center justify-between py-2">
              <span className="text-[#B7B0A3]">Backup Schedule</span>
              <span className="font-mono text-[#817A6F]">{settings.backupSchedule}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="text-xs text-rose-300 hover:text-rose-200 border border-rose-500/30 px-3 py-1.5 rounded-md"
          >
            รีเซ็ตข้อมูลตัวอย่างทั้งหมด
          </button>
        </div>

        <div className="noire-card-surface rounded-xl p-6 space-y-4">
          <h3 className="text-base font-medium text-[#F5F2EC]">โครงสร้างฐานข้อมูลหลัก (22 ตาราง)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono text-[#B7B0A3]">
            {DATABASE_TABLES_BLUEPRINT.map((tbl, idx) => (
              <div key={tbl} className="px-2.5 py-1.5 rounded bg-[#0E0E12] border border-white/6 truncate">
                <span className="text-[#817A6F] mr-1.5">{String(idx + 1).padStart(2, '0')}</span>
                {tbl}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="noire-card-surface rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-medium text-[#F5F2EC]">Audit Logs</h3>
            <p className="text-xs text-[#817A6F]">บันทึกประวัติการดำเนินการสำคัญในระบบแบบตรวจสอบย้อนหลังได้</p>
          </div>
          <button
            type="button"
            onClick={exportAuditCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D4AF72]/40 text-[#E7C996] rounded-md hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-xs text-left">
            <thead className="text-[#817A6F] border-b border-white/10">
              <tr>
                <th className="py-2.5 px-4 font-normal">เวลา</th>
                <th className="py-2.5 px-4 font-normal">ผู้ดำเนินการ</th>
                <th className="py-2.5 px-4 font-normal">Action / Entity</th>
                <th className="py-2.5 px-4 font-normal">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {auditLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-[#817A6F] whitespace-nowrap">{l.timestamp}</td>
                  <td className="py-2.5 px-4 text-[#F5F2EC] whitespace-nowrap">
                    {l.actor} <span className="text-[#817A6F]">· {l.role}</span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[#E7C996] whitespace-nowrap">
                    {l.action} · {l.entity}
                  </td>
                  <td className="py-2.5 px-4 text-[#B7B0A3]">{l.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
