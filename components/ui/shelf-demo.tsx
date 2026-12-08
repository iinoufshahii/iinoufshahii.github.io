"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, Cpu, PackagePlus, Upload } from "lucide-react";
import { DemoLoop, Tap, demoEase as ease } from "@/components/ui/demo-loop";

/*
 * A looping walkthrough of the Retail Shelf Detection app: the merchandiser photographs a shelf,
 * the photo goes to the YOLOv11 model on the backend, and the app gets back a count per SKU and
 * a restock list. Products, counts and SKUs are sample data.
 */

const BG = "#F4F6F8";
const GREEN = "#16a34a";
const INK = "#0f172a";

type Sku = {
  id: string;
  name: string;
  color: string;
  count: number;
  target: number;
};
const SKUS: Sku[] = [
  {
    id: "SKU-1",
    name: "Orange Juice 1L",
    color: "#f97316",
    count: 4,
    target: 4,
  },
  {
    id: "SKU-2",
    name: "Fresh Milk 500ml",
    color: "#38bdf8",
    count: 6,
    target: 6,
  },
  {
    id: "SKU-3",
    name: "Corn Flakes 375g",
    color: "#ef4444",
    count: 0,
    target: 6,
  },
  {
    id: "SKU-4",
    name: "Mineral Water 1.5L",
    color: "#a855f7",
    count: 2,
    target: 5,
  },
];

/** Product positions on the shelf photo, so the detection boxes line up with them. */
type Item = { sku: number; x: number; y: number; w: number; h: number };
const ITEMS: Item[] = [
  ...[10, 40, 70, 100].map((x) => ({ sku: 0, x, y: 14, w: 24, h: 54 })),
  ...[160, 192].map((x) => ({ sku: 3, x, y: 10, w: 24, h: 58 })),
  ...[8, 44, 80, 116, 152, 188].map((x) => ({
    sku: 1,
    x,
    y: 92,
    w: 30,
    h: 46,
  })),
];
const PLANKS = [70, 140, 210];

function Product({ it }: { it: Item }) {
  if (it.sku === 1)
    return (
      <div
        className="absolute rounded-[3px] bg-white shadow-sm"
        style={{ left: it.x, top: it.y, width: it.w, height: it.h }}
      >
        <div className="mx-auto mt-0 h-2 w-3/5 rounded-t-sm bg-slate-200" />
        <div className="mt-2 h-3 bg-sky-400" />
      </div>
    );
  const body = it.sku === 0 ? "#fb923c" : "#c4b5fd";
  return (
    <div
      className="absolute"
      style={{ left: it.x, top: it.y, width: it.w, height: it.h }}
    >
      <div
        className="mx-auto h-[14%] w-[36%] rounded-t-sm"
        style={{ background: it.sku === 0 ? "#166534" : "#7c3aed" }}
      />
      <div
        className="h-[86%] rounded-[6px] shadow-sm"
        style={{ background: body }}
      >
        <div className="mx-[3px] translate-y-3 h-3 rounded-sm bg-white/80" />
      </div>
    </div>
  );
}

/** The photographed shelf (sample products, one empty row for the out-of-stock SKU). */
function Shelf({ boxes = false }: { boxes?: boolean }) {
  return (
    <div
      className="relative h-[220px] w-[228px] overflow-hidden rounded-xl"
      style={{ background: "linear-gradient(180deg,#e7e2d8,#d9d2c4)" }}
    >
      {PLANKS.map((y) => (
        <div
          key={y}
          className="absolute inset-x-0 h-2.5 bg-[#8b6f4e] shadow-[0_3px_4px_rgba(0,0,0,0.25)]"
          style={{ top: y }}
        />
      ))}
      {ITEMS.map((it, i) => (
        <Product key={i} it={it} />
      ))}
      <div
        className="absolute rounded-sm bg-yellow-300 px-1 text-[6px] font-bold text-slate-800"
        style={{ left: 98, top: 196 }}
      >
        SKU-3 · RM 9.90
      </div>
      {boxes && (
        <>
          {ITEMS.map((it, i) => {
            const s = SKUS[it.sku];
            return (
              <motion.div
                key={i}
                className="absolute rounded-[3px] border-[1.5px]"
                style={{
                  left: it.x - 2,
                  top: it.y - 2,
                  width: it.w + 4,
                  height: it.h + 4,
                  borderColor: s.color,
                }}
                initial={{ opacity: 0, scale: 1.3 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + i * 0.12, duration: 0.25 }}
              >
                <span
                  className="absolute -top-[9px] left-[-1.5px] whitespace-nowrap rounded-t-[2px] px-0.5 text-[5.5px] font-bold leading-[9px] text-white"
                  style={{ background: s.color }}
                >
                  {s.id} {(0.97 - (i % 4) * 0.02).toFixed(2)}
                </span>
              </motion.div>
            );
          })}
          <motion.div
            className="absolute rounded-[4px] border-[1.5px] border-dashed border-red-500 bg-red-500/10"
            style={{ left: 8, top: 150, width: 212, height: 54 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6, 1] }}
            transition={{ delay: 2.4, duration: 0.6 }}
          >
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-red-500 px-1.5 py-0.5 text-[7px] font-bold text-white">
              SKU-3 · gap detected
            </span>
          </motion.div>
        </>
      )}
    </div>
  );
}

function Header({
  title,
  sub,
  dark = false,
}: {
  title: string;
  sub: string;
  dark?: boolean;
}) {
  return (
    <div className="px-4 pt-12">
      <p
        className="text-[15px] font-bold"
        style={{ color: dark ? "#fff" : INK }}
      >
        {title}
      </p>
      <p
        className="text-[9px]"
        style={{ color: dark ? "rgba(255,255,255,0.6)" : "#64748b" }}
      >
        {sub}
      </p>
    </div>
  );
}

function CameraScene() {
  return (
    <div className="h-full bg-[#0b0f14]">
      <Header title="Capture shelf" sub="Aisle 4 · Bay 2 · Store #018" dark />
      <div className="relative mx-auto mt-5 w-[228px]">
        <Shelf />
        {[
          "left-0 top-0 border-l-2 border-t-2",
          "right-0 top-0 border-r-2 border-t-2",
          "left-0 bottom-0 border-l-2 border-b-2",
          "right-0 bottom-0 border-r-2 border-b-2",
        ].map((c) => (
          <span
            key={c}
            className={`absolute h-5 w-5 rounded-[3px] border-white ${c}`}
          />
        ))}
        <motion.div
          className="absolute inset-x-0 h-[2px] bg-emerald-300/80 shadow-[0_0_10px_#6ee7b7]"
          initial={{ top: 0 }}
          animate={{ top: [0, 218, 0] }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
      </div>
      <p className="mt-3 text-center text-[9px] text-white/60">
        Fit the whole bay in the frame
      </p>
      <div className="absolute inset-x-0 bottom-10 flex justify-center">
        <motion.div
          className="relative grid h-14 w-14 place-items-center rounded-full border-4 border-white/90"
          animate={{ scale: [1, 1, 0.88, 1] }}
          transition={{ delay: 2.2, duration: 0.35 }}
        >
          <span className="h-10 w-10 rounded-full bg-white" />
          <Tap delay={2.15} />
        </motion.div>
      </div>
      <motion.div
        className="pointer-events-none absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.9, 0] }}
        transition={{ delay: 2.3, duration: 0.5, times: [0, 0.1, 0.3, 1] }}
      />
    </div>
  );
}

function DetectScene() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setStep(1), 800);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="h-full" style={{ background: BG }}>
      <Header title="Analysing photo" sub="Sent to the detection model" />
      <div className="mx-auto mt-4 w-[228px]">
        <Shelf boxes />
      </div>
      <div className="mx-4 mt-4 rounded-xl bg-white p-3 shadow-sm">
        <div
          className="flex items-center gap-2 text-[10px] font-semibold"
          style={{ color: INK }}
        >
          {step === 0 ? (
            <Upload size={12} color={GREEN} />
          ) : (
            <Cpu size={12} color={GREEN} />
          )}
          {step === 0 ? "Uploading photo…" : "Running YOLOv11 detection…"}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full"
            style={{ background: GREEN }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.8, ease: "easeInOut" }}
          />
        </div>
        <p className="mt-1.5 text-[8px] text-slate-500">
          12 products found · 1 gap
        </p>
      </div>
    </div>
  );
}

function Count({ to, delay }: { to: number; delay: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!to) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      id = setInterval(() => setN((v) => (v >= to ? v : v + 1)), 90);
    }, delay * 1000);
    return () => {
      clearTimeout(t);
      if (id) clearInterval(id);
    };
  }, [to, delay]);
  return <>{n}</>;
}

function ResultsScene() {
  return (
    <div className="h-full" style={{ background: BG }}>
      <Header title="Shelf count" sub="Aisle 4 · Bay 2 · just now" />
      <div className="mx-4 mt-4 space-y-2">
        {SKUS.map((s, i) => {
          const out = s.count === 0;
          const low = !out && s.count < s.target;
          return (
            <motion.div
              key={s.id}
              className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm"
              style={{
                boxShadow: out ? "inset 0 0 0 1.5px #ef4444" : undefined,
              }}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.15, ease }}
            >
              <span
                className="h-8 w-1.5 rounded-full"
                style={{ background: s.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[8px] font-bold text-slate-500">{s.id}</p>
                <p
                  className="truncate text-[11px] font-semibold"
                  style={{ color: INK }}
                >
                  {s.name}
                </p>
              </div>
              <div className="text-right">
                <p
                  className="text-[18px] font-bold leading-none"
                  style={{ color: out ? "#ef4444" : low ? "#d97706" : INK }}
                >
                  <Count to={s.count} delay={0.4 + i * 0.15} />
                </p>
                <p
                  className="text-[7px] font-semibold"
                  style={{ color: out ? "#ef4444" : low ? "#d97706" : GREEN }}
                >
                  {out
                    ? "Out of stock"
                    : low
                      ? `Low · ${s.target} facings`
                      : "OK"}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
      <motion.p
        className="mx-4 mt-3 flex items-center gap-1 text-[9px] font-semibold text-red-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        <AlertTriangle size={10} /> 2 products need restocking
      </motion.p>
    </div>
  );
}

function RestockScene() {
  const [ordered, setOrdered] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOrdered(true), 2000);
    return () => clearTimeout(t);
  }, []);
  const need = SKUS.filter((s) => s.count < s.target);
  return (
    <div className="h-full" style={{ background: BG }}>
      <Header title="Need to stock" sub="Suggested from this shelf photo" />
      <div className="mx-4 mt-4 space-y-2">
        {need.map((s, i) => (
          <motion.div
            key={s.id}
            className="rounded-xl bg-white p-3 shadow-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.15 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[8px] font-bold text-slate-500">{s.id}</p>
                <p className="text-[11px] font-semibold" style={{ color: INK }}>
                  {s.name}
                </p>
              </div>
              <span
                className="rounded-full px-2 py-0.5 text-[8px] font-bold text-white"
                style={{ background: s.count === 0 ? "#ef4444" : "#d97706" }}
              >
                +{s.target - s.count + 2} units
              </span>
            </div>
            <p className="mt-1 text-[8px] text-slate-500">
              On shelf {s.count} of {s.target}
            </p>
          </motion.div>
        ))}
      </div>
      <div className="mx-4 mt-4">
        <motion.div
          className="relative flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[11px] font-bold text-white"
          animate={{
            backgroundColor: ordered ? "#15803d" : GREEN,
            scale: [1, 1, 0.95, 1],
          }}
          transition={{ scale: { delay: 1.85, duration: 0.3 } }}
        >
          {ordered ? (
            <Check size={12} strokeWidth={3} />
          ) : (
            <PackagePlus size={12} />
          )}
          {ordered ? "Order sent" : "Place order"}
          <Tap delay={1.8} />
        </motion.div>
      </div>
      <AnimatePresence>
        {ordered && (
          <motion.div
            className="absolute inset-x-4 bottom-8 rounded-xl px-3 py-2 text-[10px] font-semibold text-white shadow-lg"
            style={{ background: INK }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            ✓ Restock order placed for 2 SKUs
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const SCENES = [CameraScene, DetectScene, ResultsScene, RestockScene];

/** Loops through capture → detection → per-SKU counts → restock order inside the phone frame. */
export function ShelfDemo() {
  return <DemoLoop scenes={SCENES} background={BG} still={2} sceneMs={4000} />;
}
