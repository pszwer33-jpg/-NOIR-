import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { MemberRecord } from '../../types/noire';

interface DigitalMemberCardProps {
  member: MemberRecord;
  compact?: boolean;
}

export const DigitalMemberCard: React.FC<DigitalMemberCardProps> = ({ member, compact = false }) => {
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [nonce, setNonce] = useState(() => Math.floor(100000 + Math.random() * 899999));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setNonce(Math.floor(100000 + Math.random() * 899999));
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const refreshToken = () => {
    setNonce(Math.floor(100000 + Math.random() * 899999));
    setSecondsLeft(45);
  };

  const cardTheme =
    member.tier === 'SIGNATURE'
      ? 'member-card-signature'
      : member.tier === 'GOLD'
        ? 'member-card-gold'
        : 'member-card-black';

  const tierTitle =
    member.tier === 'SIGNATURE'
      ? 'NOIRÉ SIGNATURE'
      : member.tier === 'GOLD'
        ? 'NOIRÉ GOLD'
        : 'NOIRÉ BLACK';

  const tierSubtitle =
    member.tier === 'SIGNATURE'
      ? 'Invitation Only'
      : member.tier === 'GOLD'
        ? 'VVIP Access'
        : 'VIP Access';

  const qrPayload = `NOIRE|${member.memberId}|${member.tier}|${member.qrSecret}|${nonce}`;

  return (
    <div
      className={`${cardTheme} rounded-xl ${compact ? 'p-5' : 'p-6 md:p-8'} text-[#F5F2EC] relative overflow-hidden`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-display text-2xl md:text-3xl tracking-[0.22em] text-[#E7C996]">
                NOIRÉ
              </div>
              <div className="text-xs text-[#B7B0A3] mt-1 tracking-wide">
                {tierTitle} · {tierSubtitle}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#B7B0A3]">สถานะสมาชิก</div>
              <div
                className={`text-xs font-medium mt-0.5 ${
                  member.status === 'Active'
                    ? 'text-[#E7C996]'
                    : member.status === 'Expiring Soon'
                      ? 'text-amber-400'
                      : 'text-[#B7B0A3]'
                }`}
              >
                {member.status}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs text-[#817A6F]">ชื่อสมาชิก</div>
              <div className={`${compact ? 'text-lg' : 'text-xl md:text-2xl'} font-medium text-[#F5F2EC] mt-0.5 truncate`}>
                {member.fullName}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10">
              <div>
                <div className="text-xs text-[#817A6F]">Member ID</div>
                <div className="font-mono tabular-nums text-xs md:text-sm text-[#E7C996] mt-0.5">
                  {member.memberId}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#817A6F]">วันหมดอายุ</div>
                <div className="font-mono tabular-nums text-xs md:text-sm text-[#F5F2EC] mt-0.5">
                  {member.expiryDate}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-xs text-[#817A6F]">ผู้ดูแล</div>
                <div className="text-xs md:text-sm text-[#B7B0A3] mt-0.5 truncate">
                  {member.conciergeAssigned}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-3 shrink-0 bg-[#0A0A0C]/75 p-3.5 rounded-lg border border-[#D4AF72]/25">
          <div className="bg-[#F5F2EC] p-2 rounded-md">
            <QRCodeSVG value={qrPayload} size={compact ? 84 : 108} fgColor="#0A0A0C" bgColor="#F5F2EC" />
          </div>
          <div className="flex flex-col items-start sm:items-center text-left sm:text-center gap-1">
            <div className="flex items-center gap-1.5 text-[11px] text-[#E7C996]">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">Token {nonce}</span>
            </div>
            <button
              type="button"
              onClick={refreshToken}
              className="flex items-center gap-1 text-[11px] text-[#B7B0A3] hover:text-[#E7C996] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3 h-3" />
              <span className="font-mono tabular-nums">รีเฟรช ({secondsLeft}s)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
