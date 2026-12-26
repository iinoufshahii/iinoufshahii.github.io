"use client";
/**
 * A looping look at the FinNexus app, drawn in code: the dashboard, then the goals screen. Amounts are sample data.
 */
import { motion } from "motion/react";
import { ArrowRight, Bell, ChevronUp, House, Info, List, MapPin, Plus, ShoppingCart, Star, TriangleAlert, User } from "lucide-react";
import { DemoLoop, demoEase } from "@/components/ui/demo-loop";

const BG = "linear-gradient(#3730a3, #312e81)";
const CARD = "#1f2937";
const MUTED = "#9ca3af";
const TEAL = "#14b8a6";
const TEAL_LIGHT = "#2dd4bf";
function NavBar({ active }: { active: number }) {
  const items = [
    { Icon: House, label: "Home" },
    { Icon: List, label: "Transactions" },
    { Icon: Info, label: "AI Insights" },
    { Icon: Star, label: "Goals" }
  ];
  return <div className="absolute inset-x-0 bottom-0 flex justify-around px-1 pb-4 pt-2" style={{ background: CARD }}>
    {items.map(({ Icon, label }, i) => <span
      key={label}
      className="flex flex-col items-center gap-0.5 text-[8px]"
      style={{ color: i === active ? TEAL_LIGHT : MUTED }}
    >
      <Icon size={15} />
      {label}
    </span>)}
  </div>;
}
const payments = [
  { name: "Shopee (Phone)", due: "Nov 15, 2025", amount: "RM 85.00", color: "#f97316" },
  { name: "Zalora (Clothing)", due: "Nov 20, 2025", amount: "RM 120.50", color: "#3b82f6" },
  { name: "Lazada (Electronics)", due: "Nov 28, 2025", amount: "RM 250.00", color: "#ef4444" }
];
function Dashboard() {
  return <div className="h-full px-4 pt-12 text-white" style={{ background: BG }}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[11px]" style={{ color: MUTED }}>Welcome back,</p>
        <p className="text-[17px] font-bold">Nouf</p>
      </div>
      <span className="flex gap-3">
        <Bell size={16} />
        <User size={16} />
      </span>
    </div>
    <div className="mt-4 rounded-2xl p-4 text-center" style={{ background: CARD }}>
      <p className="text-[11px]" style={{ color: MUTED }}>Total Balance</p>
      <p className="text-[25px] font-bold leading-tight">RM 10,947.00</p>
      <p className="mt-1 flex items-center justify-center gap-0.5 text-[10px] text-[#22c55e]">
        <ChevronUp size={11} />
        {" +RM 340.20 this month"}
      </p>
      <span
        className="mt-3 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[10px] font-semibold"
        style={{ background: TEAL }}
      >
        View Details{" "}
        <ArrowRight size={11} />
      </span>
    </div>
    <div className="mt-3 rounded-2xl p-4" style={{ background: CARD }}>
      <p className="flex items-center justify-between text-[13px] font-bold">
        BNPL Debt Manager{" "}
        <ShoppingCart size={15} color="#f97316" />
      </p>
      <p className="mt-1 text-[10px]" style={{ color: MUTED }}>3 upcoming payments</p>
      {payments.map((p, i) => <motion.div
        key={p.name}
        className="mt-2.5 flex items-center gap-2"
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 + i * 0.15 }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
        <span className="flex-1 text-[10px] leading-tight">
          {p.name}
          <span className="block text-[8.5px]" style={{ color: MUTED }}>
            Due:{" "}
            {p.due}
          </span>
        </span>
        <span className="text-[10px] font-medium">{p.amount}</span>
      </motion.div>)}
      <p className="mt-3 flex justify-between text-[10px] font-semibold">
        Total Due This Month{" "}
        <span className="text-[11px] font-bold text-[#f97316]">RM 455.50</span>
      </p>
    </div>
    <NavBar active={0} />
  </div>;
}
const goals = [
  {
    name: "Emergency Fund",
    kind: "Safety Net",
    saved: "RM 12,500",
    target: "RM 18,000",
    pct: 69,
    Icon: TriangleAlert,
    bg: "linear-gradient(90deg,#ef4444,#f97316)"
  },
  { name: "Japan Vacation", kind: "Travel", saved: "RM 5,600", target: "RM 8,000", pct: 70, Icon: MapPin, bg: "linear-gradient(90deg,#3b82f6,#06b6d4)" },
  { name: "House Downpayment", kind: "Housing", saved: "RM 22,000", target: "RM 50,000", pct: 44, Icon: House, bg: "linear-gradient(90deg,#10b981,#22c55e)" }
];
function Goals() {
  return <div className="h-full px-4 pt-12 text-white" style={{ background: BG }}>
    <div className="flex items-center justify-between gap-2">
      <div>
        <p className="text-[17px] font-bold">My Goals</p>
        <p className="text-[9.5px] text-[#d8b4fe]">3 active goals, total RM 40,100 saved</p>
      </div>
      <span
        className="flex shrink-0 items-center gap-0.5 rounded-lg px-2 py-1.5 text-[9px] font-semibold"
        style={{ background: TEAL_LIGHT }}
      >
        <Plus size={10} />
        {" Add Goal"}
      </span>
    </div>
    <p className="mt-4 text-[13px] font-bold">Active Goals</p>
    {goals.map((g, i) => <div key={g.name} className="mt-2.5 rounded-2xl p-3" style={{ background: CARD }}>
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: g.bg }}>
          <g.Icon size={13} />
        </span>
        <p className="text-[11px] font-bold leading-tight">
          {g.name}
          <span className="block text-[8.5px] font-normal" style={{ color: MUTED }}>{g.kind}</span>
        </p>
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-semibold">
        <span>{g.saved}</span>
        <span style={{ color: MUTED }}>
          of{" "}
          {g.target}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#374151]">
        <motion.div
          className="h-full rounded-full"
          style={{ background: TEAL_LIGHT }}
          initial={{ width: "0%" }}
          animate={{ width: `${g.pct}%` }}
          transition={{ delay: 0.3 + i * 0.15, duration: 0.8, ease: demoEase }}
        />
      </div>
    </div>)}
    <NavBar active={3} />
  </div>;
}
export function FinNexusDemo() {
  return <DemoLoop scenes={[Dashboard, Goals]} background={BG} sceneMs={4200} />;
}
