import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, Receipt, RotateCcw } from 'lucide-react';
import { MENU_ITEMS, PROJECT_BUDGET_80M } from '../../data/seedData';
import { useNoire } from '../../store/useNoireStore';
import { ExpenseRecord, OrderItem, PosOrder } from '../../types/noire';

export const FinancePosPanel: React.FC = () => {
  const {
    reservations,
    orders,
    expenses,
    inventory,
    createOrUpdateOrder,
    processPayment,
    refundOrder,
    addExpense,
    adjustInventory,
  } = useNoire();

  const [subTab, setSubTab] = useState<'pos' | 'expenses' | 'inventory' | 'budget'>('pos');
  const [selectedBookingId, setSelectedBookingId] = useState<string>(reservations[0]?.bookingId || '');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [receiptOrder, setReceiptOrder] = useState<PosOrder | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<NonNullable<PosOrder['paymentMethod']>>('QR PromptPay');

  const [expDesc, setExpDesc] = useState('');
  const [expCat, setExpCat] = useState<ExpenseRecord['category']>('Ingredients');
  const [expAmount, setExpAmount] = useState('');

  const activeBookings = useMemo(
    () => reservations.filter((r) => ['Confirmed', 'Checked In', 'In Service'].includes(r.status)),
    [reservations]
  );

  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.totalThb, 0);
  const unpaidTotal = orders
    .filter((o) => o.paymentStatus === 'Unpaid')
    .reduce((sum, o) => sum + o.totalThb, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amountThb, 0);

  const addToCart = (id: string) => {
    const item = MENU_ITEMS.find((m) => m.id === id);
    if (!item) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === id);
      if (existing) {
        return prev.map((c) => (c.menuItemId === id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { menuItemId: id, name: item.name, qty: 1, unitPrice: item.priceThb }];
    });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartSubtotal = cart.reduce((sum, c) => sum + c.qty * c.unitPrice, 0);
  const cartTotal = Math.max(0, cartSubtotal - discount);

  const handleSaveOrder = () => {
    if (!selectedBookingId || cart.length === 0) return;
    const saved = createOrUpdateOrder(selectedBookingId, cart, discount);
    if (saved) {
      setCart([]);
      setDiscount(0);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(expAmount);
    if (!expDesc.trim() || !num || num <= 0) return;
    addExpense(expDesc.trim(), expCat, num);
    setExpDesc('');
    setExpAmount('');
  };

  return (
    <div className="space-y-6">
      {/* KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="text-xs text-[#817A6F]">ยอดรับชำระแล้ว (Orders Paid)</div>
          <div className="font-mono tabular-nums text-2xl text-[#E7C996] mt-1">
            ฿{paidRevenue.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#817A6F]">ยอดค้างชำระประจำโต๊ะ (Unpaid)</div>
          <div className="font-mono tabular-nums text-2xl text-[#F5F2EC] mt-1">
            ฿{unpaidTotal.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#817A6F]">รายจ่ายดำเนินงานที่บันทึก</div>
          <div className="font-mono tabular-nums text-2xl text-[#B7B0A3] mt-1">
            ฿{totalExpenses.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#16161B] rounded-lg border border-white/10 w-fit">
        {[
          { id: 'pos', label: 'POS & Orders' },
          { id: 'expenses', label: 'Expenses' },
          { id: 'inventory', label: 'Inventory' },
          { id: 'budget', label: 'งบลงทุน 80 ล้านบาท' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === t.id ? 'bg-[#D4AF72] text-[#0A0A0C]' : 'text-[#B7B0A3] hover:text-[#F5F2EC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Menu + Cart linked to Booking ID */}
          <div className="lg:col-span-5 noire-card-surface rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-medium text-[#F5F2EC]">เปิดออเดอร์เชื่อม Booking ID</h3>
              <p className="text-xs text-[#817A6F] mt-0.5">
                ผูก Order ID และ Payment ID กับการจองเพื่อตรวจสอบบัญชีครบวงจร
              </p>
            </div>

            <select
              value={selectedBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
            >
              {activeBookings.map((b) => (
                <option key={b.bookingId} value={b.bookingId}>
                  {b.bookingId} · โต๊ะ {b.tableId} · {b.customerName}
                </option>
              ))}
            </select>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {MENU_ITEMS.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#0E0E12] border border-white/6"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#F5F2EC] truncate">{m.name}</div>
                    <div className="text-[11px] text-[#817A6F] font-mono tabular-nums">
                      {m.category} · ฿{m.priceThb.toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(m.id)}
                    className="p-1.5 rounded bg-[#1D1D24] text-[#E7C996] hover:bg-[#D4AF72] hover:text-[#0A0A0C] transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                {cart.map((c) => (
                  <div key={c.menuItemId} className="flex items-center justify-between text-xs">
                    <span className="text-[#F5F2EC] truncate flex-1">{c.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.menuItemId, -1)}
                        className="w-5 h-5 rounded bg-white/10 text-[#F5F2EC]"
                      >
                        -
                      </button>
                      <span className="font-mono tabular-nums w-4 text-center">{c.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.menuItemId, 1)}
                        className="w-5 h-5 rounded bg-white/10 text-[#F5F2EC]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/8 text-xs">
                  <span className="text-[#817A6F]">ส่วนลดสมาชิก (บาท)</span>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                    className="w-24 px-2 py-1 text-right font-mono tabular-nums bg-[#0E0E12] border border-white/12 rounded text-[#F5F2EC]"
                  />
                </div>
                <div className="flex justify-between text-sm font-medium text-[#E7C996]">
                  <span>ยอดสุทธิ</span>
                  <span className="font-mono tabular-nums">฿{cartTotal.toLocaleString()}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSaveOrder}
                  className="w-full py-2.5 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996] transition-colors"
                >
                  บันทึกออเดอร์เข้าโต๊ะ
                </button>
              </div>
            )}
          </div>

          {/* Right: Orders & Payments ledger */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-medium text-[#F5F2EC]">รายการ Orders & Payments</h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#817A6F]">ช่องทางรับชำระ:</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                  className="px-2.5 py-1.5 bg-[#16161B] border border-white/12 rounded-md text-[#F5F2EC]"
                >
                  <option value="QR PromptPay">QR PromptPay</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Member Credit">Member Credit</option>
                </select>
              </div>
            </div>

            <div className="noire-card-surface rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[#817A6F] border-b border-white/10">
                  <tr>
                    <th className="py-3 px-4 font-normal">Order / Booking</th>
                    <th className="py-3 px-4 font-normal">โต๊ะ / ลูกค้า</th>
                    <th className="py-3 px-4 font-normal text-right">ยอดสุทธิ</th>
                    <th className="py-3 px-4 font-normal">สถานะ</th>
                    <th className="py-3 px-4 font-normal text-right">ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {orders.map((o) => (
                    <tr key={o.orderId} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <div className="text-[#E7C996]">{o.orderId}</div>
                        <div className="text-[#817A6F] text-[11px]">{o.bookingId}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[#F5F2EC]">{o.tableId}</div>
                        <div className="text-[#817A6F] text-[11px]">{o.customerName}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F2EC]">
                        ฿{o.totalThb.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            o.paymentStatus === 'Paid'
                              ? 'text-emerald-300'
                              : o.paymentStatus === 'Refunded'
                                ? 'text-rose-300'
                                : 'text-[#E7C996]'
                          }
                        >
                          {o.paymentStatus}
                        </span>
                        {o.paymentId && (
                          <div className="font-mono text-[10px] text-[#817A6F]">{o.paymentId}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        {o.paymentStatus === 'Unpaid' && (
                          <button
                            type="button"
                            onClick={() => processPayment(o.orderId, paymentMethod)}
                            className="px-2.5 py-1 bg-[#D4AF72] text-[#0A0A0C] font-medium rounded hover:bg-[#E7C996]"
                          >
                            รับชำระ
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(o)}
                          className="inline-flex items-center gap-1 px-2 py-1 border border-white/15 text-[#B7B0A3] rounded hover:text-[#F5F2EC]"
                        >
                          <Receipt className="w-3 h-3" />
                          ใบเสร็จ
                        </button>
                        {o.paymentStatus === 'Paid' && (
                          <button
                            type="button"
                            onClick={() => refundOrder(o.orderId)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[#817A6F] hover:text-rose-300"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {receiptOrder && (
              <div className="noire-card-gold rounded-xl p-5 space-y-3 text-xs">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-display text-xl tracking-[0.2em] text-[#E7C996]">NOIRÉ</div>
                    <div className="text-[#817A6F]">Digital Receipt · Bangkok</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptOrder(null)}
                    className="text-[#817A6F] hover:text-[#F5F2EC]"
                  >
                    ปิด
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 font-mono tabular-nums">
                  <div>
                    <span className="text-[#817A6F] block text-[10px]">Order ID</span>
                    {receiptOrder.orderId}
                  </div>
                  <div>
                    <span className="text-[#817A6F] block text-[10px]">Booking ID</span>
                    {receiptOrder.bookingId}
                  </div>
                  <div>
                    <span className="text-[#817A6F] block text-[10px]">Payment ID</span>
                    {receiptOrder.paymentId || 'Pending'}
                  </div>
                  <div>
                    <span className="text-[#817A6F] block text-[10px]">Method</span>
                    {receiptOrder.paymentMethod || '-'}
                  </div>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  {receiptOrder.items.map((it) => (
                    <div key={it.menuItemId} className="flex justify-between">
                      <span className="text-[#B7B0A3]">
                        {it.name} × {it.qty}
                      </span>
                      <span className="font-mono tabular-nums">
                        ฿{(it.qty * it.unitPrice).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {receiptOrder.discountThb > 0 && (
                    <div className="flex justify-between text-[#E7C996]">
                      <span>ส่วนลด</span>
                      <span className="font-mono tabular-nums">-฿{receiptOrder.discountThb.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-semibold text-[#F5F2EC] pt-2 border-t border-white/10">
                    <span>รวมสุทธิ</span>
                    <span className="font-mono tabular-nums">฿{receiptOrder.totalThb.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddExpense} className="lg:col-span-4 noire-card-surface rounded-xl p-5 space-y-4">
            <h3 className="text-base font-medium text-[#F5F2EC]">บันทึกค่าใช้จ่ายใหม่</h3>
            <input
              type="text"
              placeholder="รายละเอียดค่าใช้จ่าย"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
            />
            <select
              value={expCat}
              onChange={(e) => setExpCat(e.target.value as ExpenseRecord['category'])}
              className="w-full px-3 py-2 text-xs bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
            >
              <option value="Ingredients">Ingredients</option>
              <option value="Operations">Operations</option>
              <option value="Staffing">Staffing</option>
              <option value="Lighting & Sound">Lighting & Sound</option>
              <option value="Marketing">Marketing</option>
              <option value="Maintenance">Maintenance</option>
            </select>
            <input
              type="number"
              placeholder="จำนวนเงิน (บาท)"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#0E0E12] border border-white/12 rounded-lg text-[#F5F2EC]"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-[#D4AF72] text-[#0A0A0C] rounded-lg hover:bg-[#E7C996]"
            >
              บันทึกรายจ่าย
            </button>
          </form>

          <div className="lg:col-span-8 noire-card-surface rounded-xl overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[#817A6F] border-b border-white/10">
                <tr>
                  <th className="py-3 px-4 font-normal">ID / วันที่</th>
                  <th className="py-3 px-4 font-normal">หมวดหมู่</th>
                  <th className="py-3 px-4 font-normal">รายละเอียด</th>
                  <th className="py-3 px-4 font-normal text-right">จำนวนเงิน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#E7C996]">
                      {ex.id}
                      <div className="text-[#817A6F] text-[11px]">{ex.date}</div>
                    </td>
                    <td className="py-3 px-4 text-[#B7B0A3]">{ex.category}</td>
                    <td className="py-3 px-4 text-[#F5F2EC]">{ex.description}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F2EC]">
                      ฿{ex.amountThb.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'inventory' && (
        <div className="noire-card-surface rounded-xl overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-[#817A6F] border-b border-white/10">
              <tr>
                <th className="py-3 px-4 font-normal">รายการสต็อก</th>
                <th className="py-3 px-4 font-normal">หมวดหมู่</th>
                <th className="py-3 px-4 font-normal">ซัพพลายเออร์</th>
                <th className="py-3 px-4 font-normal text-right">คงเหลือ</th>
                <th className="py-3 px-4 font-normal text-right">ปรับยอด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {inventory.map((inv) => {
                const low = inv.stockQty <= inv.reorderLevel;
                return (
                  <tr key={inv.id}>
                    <td className="py-3 px-4 text-[#F5F2EC]">
                      {inv.name}
                      {low && <div className="text-[11px] text-amber-400">ต่ำกว่าจุดสั่งซื้อ ({inv.reorderLevel} {inv.unit})</div>}
                    </td>
                    <td className="py-3 px-4 text-[#B7B0A3]">{inv.category}</td>
                    <td className="py-3 px-4 text-[#817A6F]">{inv.supplier}</td>
                    <td className={`py-3 px-4 text-right font-mono tabular-nums ${low ? 'text-amber-400' : 'text-[#F5F2EC]'}`}>
                      {inv.stockQty} {inv.unit}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => adjustInventory(inv.id, -1)}
                        className="px-2 py-1 rounded bg-white/8 hover:bg-white/15 text-[#F5F2EC]"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustInventory(inv.id, 5)}
                        className="px-2 py-1 rounded bg-[#D4AF72]/20 text-[#E7C996] hover:bg-[#D4AF72] hover:text-[#0A0A0C]"
                      >
                        +5
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'budget' && (
        <div className="noire-card-surface rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-medium text-[#F5F2EC]">งบประมาณโครงการตัวอย่าง (รวม 80 ล้านบาท)</h3>
            <p className="text-xs text-[#817A6F] mt-1">
              สัดส่วนงบลงทุนแนวคิดสำหรับอาคาร 3 ชั้นพร้อม Rooftop มากกว่า 500 ตร.ม.
            </p>
          </div>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PROJECT_BUDGET_80M} layout="vertical" margin={{ left: 20, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" stroke="#817A6F" tick={{ fontSize: 11 }} unit="M" />
                <YAxis type="category" dataKey="item" stroke="#B7B0A3" width={155} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#121216', border: '1px solid rgba(212,175,114,0.35)', borderRadius: 8, fontSize: 12 }}
                  formatter={(val: unknown) => [`${val} ล้านบาท`, 'งบลงทุน']}
                />
                <Bar dataKey="amountM" fill="#D4AF72" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
