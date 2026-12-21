import React, { useState } from 'react';
import { Check, CheckCircle2, ShieldCheck } from 'lucide-react';
import { MEMBERSHIP_TIER_INFO } from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import { MemberTier } from '../../types/noire';
import { DigitalMemberCard } from '../common/DigitalMemberCard';

export const MembershipSection: React.FC = () => {
  const { members, activeMemberId, setActiveMemberId, submitMemberApplication } = useNoire();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState<MemberTier>('BLACK');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('1994-05-15');
  const [notes, setNotes] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [verifiedContact, setVerifiedContact] = useState(false);
  const [pdpaAccepted, setPdpaAccepted] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [err, setErr] = useState('');

  const activeMembers = members.filter((m) => m.status === 'Active' || m.status === 'Expiring Soon');
  const currentCardMember = members.find((m) => m.memberId === activeMemberId) || activeMembers[0];

  const handleNextStep1 = () => {
    setErr('');
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErr('กรุณากรอกชื่อ-นามสกุล เบอร์โทรศัพท์ และอีเมลให้ครบถ้วน');
      return;
    }
    setStep(2);
  };

  const handleVerifyOtp = () => {
    setErr('');
    if (otpCode.trim().length < 4) {
      setErr('กรุณากรอกรหัสยืนยัน 6 หลัก (เช่น 202600)');
      return;
    }
    setVerifiedContact(true);
    setStep(3);
  };

  const handleSubmitApp = () => {
    setErr('');
    if (!pdpaAccepted) {
      setErr('กรุณายอมรับข้อตกลงคุ้มครองข้อมูลส่วนบุคคล (PDPA)');
      return;
    }
    const created = submitMemberApplication({
      fullName,
      phone,
      email,
      birthDate,
      tier,
      pdpaAccepted,
      verifiedContact,
      notes,
    });
    setSubmittedId(created.memberId);
  };

  return (
    <div className="space-y-14">
      {/* Digital Member Card Preview */}
      {currentCardMember && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs text-[#E7C996] tracking-wide">Digital Member Card</div>
            <h2 className="font-display text-3xl md:text-4xl text-[#F5F2EC] leading-tight">
              บัตรสมาชิกดิจิทัลพร้อมรหัส QR ยืนยันตัวตน
            </h2>
            <p className="text-sm text-[#B7B0A3] leading-relaxed">
              แสดง Member ID, ระดับสมาชิก, วันหมดอายุ และรหัส QR Code แบบหมุนเวียนป้องกันการใช้ซ้ำสำหรับการเช็กอินและเข้าใช้โซนรับรองส่วนตัว
            </p>
            <div className="pt-2 space-y-2">
              <div className="text-xs text-[#817A6F]">สลับดูตัวอย่างบัตรสมาชิกที่เปิดใช้งานแล้ว</div>
              <div className="flex flex-wrap gap-2">
                {activeMembers.map((m) => (
                  <button
                    key={m.memberId}
                    type="button"
                    onClick={() => setActiveMemberId(m.memberId)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap ${
                      currentCardMember.memberId === m.memberId
                        ? 'bg-[#D4AF72] text-[#0A0A0C] border-[#D4AF72] font-medium'
                        : 'bg-[#16161B] text-[#B7B0A3] border-white/10 hover:text-[#F5F2EC]'
                    }`}
                  >
                    {m.tier} · {m.memberId}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <DigitalMemberCard member={currentCardMember} />
          </div>
        </div>
      )}

      {/* Tier Comparison */}
      <div className="space-y-6">
        <div>
          <div className="text-xs text-[#E7C996]">ระดับสมาชิก NOIRÉ</div>
          <h3 className="text-2xl md:text-3xl font-medium text-[#F5F2EC] mt-1">
            สิทธิประโยชน์ที่ออกแบบตามระดับการรับรอง
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MEMBERSHIP_TIER_INFO.map((item) => (
            <div
              key={item.tier}
              className={`rounded-xl p-6 flex flex-col justify-between ${
                item.tier === 'SIGNATURE'
                  ? 'noire-card-gold'
                  : 'noire-card-surface'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-white/10">
                  <div>
                    <div className="text-xs text-[#E7C996]">{item.code}</div>
                    <h4 className="font-display text-2xl text-[#F5F2EC] mt-0.5 tracking-wide">
                      {item.title}
                    </h4>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="font-mono tabular-nums text-base text-[#F5F2EC]">{item.annualFee}</div>
                  <div className="text-xs text-[#817A6F] mt-1">{item.admission}</div>
                </div>

                <ul className="mt-6 space-y-2.5 text-sm text-[#B7B0A3]">
                  {item.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF72] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {item.tier !== 'SIGNATURE' ? (
                <button
                  type="button"
                  onClick={() => {
                    setTier(item.tier);
                    setSubmittedId(null);
                    setStep(1);
                    document.getElementById('apply-membership-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-8 w-full py-2.5 px-4 text-xs font-medium bg-[#1D1D24] border border-[#D4AF72]/40 text-[#F5F2EC] rounded-lg hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors whitespace-nowrap"
                >
                  สมัคร {item.title}
                </button>
              ) : (
                <div className="mt-8 text-center text-xs text-[#E7C996] py-2.5 border border-[#D4AF72]/30 rounded-lg">
                  สงวนสิทธิ์เฉพาะผู้ได้รับคำเชิญ
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Membership Application Flow */}
      <div id="apply-membership-form" className="noire-card-surface rounded-xl p-6 md:p-8 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <div className="text-xs text-[#E7C996]">ขั้นตอนการสมัครสมาชิกออนไลน์</div>
            <h3 className="text-xl font-medium text-[#F5F2EC] mt-1">
              ยื่นคำขอเข้าร่วม NOIRÉ Membership
            </h3>
          </div>
          <div className="text-xs text-[#B7B0A3] font-mono tabular-nums">
            ขั้นตอน {step} / 3
          </div>
        </div>

        {submittedId ? (
          <div className="py-8 space-y-4">
            <div className="flex items-center gap-3 text-[#E7C996]">
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-lg font-medium">ส่งใบสมัครสมาชิกเรียบร้อยแล้ว</span>
            </div>
            <p className="text-sm text-[#B7B0A3] leading-relaxed">
              รหัสใบสมัครของคุณคือ <strong className="font-mono text-[#F5F2EC]">{submittedId}</strong>{' '}
              ขณะนี้อยู่ในคิวตรวจสอบโดย Membership Manager และรอการอนุมัติในหน้า <strong>ระบบบริหาร → จัดการสมาชิก</strong>{' '}
              (คุณสามารถสลับไปหน้า Admin เพื่อทดลองกดอนุมัติและออก Digital Member Card ได้ทันที)
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setStep(1);
                setFullName('');
                setPhone('');
                setEmail('');
                setOtpCode('');
                setVerifiedContact(false);
                setPdpaAccepted(false);
              }}
              className="px-4 py-2 text-xs font-medium bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors"
            >
              สมัครเพิ่มเติม
            </button>
          </div>
        ) : (
          <div className="pt-6 space-y-5">
            {step === 1 && (
              <>
                <div className="flex items-center gap-2">
                  {(['BLACK', 'GOLD'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTier(t)}
                      className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        tier === t
                          ? 'bg-[#D4AF72] text-[#0A0A0C] border-[#D4AF72]'
                          : 'bg-[#0E0E12] text-[#B7B0A3] border-white/10 hover:text-[#F5F2EC]'
                      }`}
                    >
                      NOIRÉ {t} ({t === 'BLACK' ? 'VIP' : 'VVIP'})
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="ชื่อ-นามสกุล *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
                  />
                  <input
                    type="tel"
                    placeholder="หมายเลขโทรศัพท์ *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
                  />
                  <input
                    type="email"
                    placeholder="อีเมล *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F]"
                  />
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="ข้อมูลผู้แนะนำหรือความชอบพิเศษ (ไม่บังคับ)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC] placeholder:text-[#817A6F] resize-none"
                />
                {err && <div className="text-xs text-rose-300">{err}</div>}
                <button
                  type="button"
                  onClick={handleNextStep1}
                  className="px-6 py-2.5 text-sm font-medium bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors"
                >
                  ดำเนินการยืนยันตัวตน
                </button>
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-sm text-[#B7B0A3]">
                  <ShieldCheck className="w-5 h-5 text-[#D4AF72] shrink-0 mt-0.5" />
                  <div>
                    ระบบจำลองการส่งรหัสยืนยันไปยัง <strong className="text-[#F5F2EC] font-mono">{phone}</strong> และ{' '}
                    <strong className="text-[#F5F2EC]">{email}</strong> กรุณากรอกรหัส OTP อย่างน้อย 4 หลัก (เช่น <span className="font-mono text-[#E7C996]">202600</span>)
                  </div>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="กรอกรหัส OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full sm:w-64 px-4 py-2.5 text-center font-mono tracking-[0.4em] text-base bg-[#0E0E12] border border-white/15 rounded-lg text-[#F5F2EC]"
                />
                {err && <div className="text-xs text-rose-300">{err}</div>}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 text-xs text-[#B7B0A3] border border-white/12 rounded-lg hover:text-[#F5F2EC]"
                  >
                    ย้อนกลับ
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="px-6 py-2.5 text-sm font-medium bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors"
                  >
                    ยืนยันรหัส
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#0E0E12] p-4 rounded-lg border border-white/8">
                  <div>
                    <span className="text-xs text-[#817A6F] block">ชื่อ-นามสกุล</span>
                    <span className="text-[#F5F2EC]">{fullName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#817A6F] block">ระดับที่เลือก</span>
                    <span className="text-[#E7C996]">NOIRÉ {tier}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#817A6F] block">เบอร์โทรศัพท์ (ยืนยันแล้ว)</span>
                    <span className="font-mono text-[#F5F2EC]">{phone}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#817A6F] block">อีเมล</span>
                    <span className="text-[#F5F2EC]">{email}</span>
                  </div>
                </div>
                <label className="flex items-start gap-2.5 text-xs text-[#B7B0A3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdpaAccepted}
                    onChange={(e) => setPdpaAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#D4AF72]"
                  />
                  <span>
                    ข้าพเจ้ายินยอมให้ NOIRÉ จัดเก็บ ตรวจสอบ และใช้ข้อมูลส่วนบุคคลเพื่อการพิจารณาอนุมัติสมาชิกตามกฎหมาย PDPA
                  </span>
                </label>
                {err && <div className="text-xs text-rose-300">{err}</div>}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2.5 text-xs text-[#B7B0A3] border border-white/12 rounded-lg hover:text-[#F5F2EC]"
                  >
                    ย้อนกลับ
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitApp}
                    className="px-6 py-2.5 text-sm font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors"
                  >
                    ส่งใบสมัครสมาชิก
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
