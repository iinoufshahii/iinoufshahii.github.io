"use client";
/**
 * Adaptive Planner demo: six scenes of the Flutter app, rebuilt in HTML, played in a loop
 * inside the featured phone frame.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DemoLoop, Tap, demoEase as ease } from "@/components/ui/demo-loop";
import {
  BarChart3,
  BookOpen,
  Check,
  Home,
  ListChecks,
  Settings,
  Sparkles,
  Zap,
} from "lucide-react";

/*
 * A looping walkthrough of the Adaptive Planner app, rebuilt in HTML from the Flutter source
 * (colours from lib/theme/app_theme.dart, copy from lib/screens/*). It plays inside the phone
 * frame like a screen recording. The tasks and journal text are sample data.
 */

const BLUE = "#66B2D6";
const AQUA = "#4694B0";
const BG = "#F0F8FF";

function NavBar({ active }: { active: number }) {
  const items = [Home, BookOpen, ListChecks, BarChart3, Settings];
  const labels = ["Home", "Journal", "Tasks", "Analytics", "Settings"];
  return (
    <div className="absolute inset-x-3 bottom-3 flex justify-between rounded-2xl bg-white/80 px-3 py-2 shadow-[0_6px_20px_rgba(70,148,176,0.25)] backdrop-blur">
      {items.map((Icon, i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-0.5"
          style={{ color: i === active ? AQUA : "#9aa8b4" }}
        >
          <Icon size={15} strokeWidth={2.2} />
          <span className="text-[7px] font-semibold">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function Welcome() {
  return (
    <div
      className="flex h-full flex-col items-center px-5 pt-14"
      style={{ background: `linear-gradient(180deg, ${BLUE}, ${AQUA})` }}
    >
      <motion.img
        src="/dev/projects/planner-illustration.webp"
        alt=""
        className="w-52"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: [16, 0, -4, 0], opacity: 1 }}
        transition={{ duration: 2.4, ease }}
      />
      <motion.p
        className="mt-6 text-center text-[17px] font-semibold leading-snug text-white"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        Balance your tasks.
        <br />
        Balance your mind.
      </motion.p>
      <motion.div
        className="mt-auto mb-12 w-full space-y-2.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <motion.div
          className="relative rounded-xl bg-white py-2.5 text-center text-[12px] font-bold shadow-[0_4px_0_rgba(0,0,0,0.12)]"
          style={{ color: AQUA }}
          animate={{ scale: [1, 1, 0.95, 1] }}
          transition={{ delay: 2.4, duration: 0.4 }}
        >
          Get Started
          <Tap delay={2.35} />
        </motion.div>
        <div className="rounded-xl border border-white/70 py-2.5 text-center text-[12px] font-bold text-white">
          Login
        </div>
      </motion.div>
    </div>
  );
}

const MOODS = ["😊", "😐", "😔", "😩", "🧘"];

function Dashboard() {
  const [logged, setLogged] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLogged(true), 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="h-full px-4 pt-12" style={{ background: BG }}>
      <p className="text-[17px] font-bold text-slate-900">Good Morning, Nouf</p>
      <p className="text-[10px] text-slate-500">
        Stay focused and achieve your goals
      </p>

      <div className="mt-4 rounded-2xl bg-white p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <motion.span
            key={String(logged)}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="text-[30px]"
          >
            {logged ? "😊" : "🤔"}
          </motion.span>
          <div>
            <p className="text-[12px] font-bold text-slate-900">
              {logged ? "Feeling good today" : "How are you feeling?"}
            </p>
            <p className="text-[9px] text-slate-500">
              {logged ? "Mood check-in completed" : "Tap to log today's mood"}
            </p>
          </div>
        </div>
        <div className="mt-3 flex justify-between">
          {MOODS.map((m, i) => (
            <motion.span
              key={m}
              className="relative grid h-8 w-8 place-items-center rounded-full text-[16px]"
              animate={{
                backgroundColor: logged && i === 0 ? BLUE : "#eef5fa",
                scale: logged && i === 0 ? 1.12 : 1,
              }}
            >
              {m}
              {i === 0 && <Tap delay={1.3} />}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Due Today", "3", AQUA],
          ["Completed", "5", "#2f9e6a"],
          ["Overdue", "0", "#c0504d"],
        ].map(([label, n, c], i) => (
          <motion.div
            key={label}
            className="rounded-xl bg-white p-2 text-center shadow-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.12 }}
          >
            <p className="text-[18px] font-bold" style={{ color: c }}>
              {n}
            </p>
            <p className="text-[8px] text-slate-500">{label}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {logged && (
          <motion.div
            className="absolute inset-x-4 top-[330px] rounded-xl px-3 py-2 text-[10px] font-semibold text-white shadow-lg"
            style={{ background: AQUA }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            Mood logged successfully! 😊
          </motion.div>
        )}
      </AnimatePresence>
      <NavBar active={0} />
    </div>
  );
}

const TASKS = [
  { t: "Finish FYP report draft", tag: "Study", e: "High focus" },
  { t: "Reply to supervisor email", tag: "Work", e: "Quick win" },
  { t: "30 min walk", tag: "Health", e: "Recharge" },
  { t: "Revise ML lecture notes", tag: "Study", e: "Medium" },
];

function Suggestions() {
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [thinking, setThinking] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setThinking(false);
      setOrder([1, 0, 3, 2]);
    }, 1400);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="h-full px-4 pt-12" style={{ background: BG }}>
      <div className="flex items-center justify-between">
        <p className="text-[15px] font-bold text-slate-900">
          Smart Task Suggestions
        </p>
        <span
          className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold text-white"
          style={{ background: AQUA }}
        >
          <Sparkles size={9} /> AI powered
        </span>
      </div>
      <div className="mt-2 flex gap-1.5 text-[8px]">
        <span className="rounded-full bg-white px-2 py-0.5 text-slate-600 shadow-sm">
          Based on mood 😊
        </span>
        <span className="flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-slate-600 shadow-sm">
          <Zap size={8} /> Based on energy
        </span>
      </div>
      <div className="mt-2 h-4">
        {thinking && (
          <motion.p
            className="text-[9px] italic"
            style={{ color: AQUA }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            Reordering for how you feel…
          </motion.p>
        )}
      </div>
      <div className="mt-1 space-y-2">
        {order.map((idx, pos) => {
          const task = TASKS[idx];
          return (
            <motion.div
              layout
              key={idx}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-sm"
            >
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                style={{
                  background: pos === 0 && !thinking ? "#2f9e6a" : BLUE,
                }}
              >
                {pos + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-slate-900">
                  {task.t}
                </p>
                <p className="text-[8px] text-slate-500">
                  {task.tag} · {task.e}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
      <NavBar active={2} />
    </div>
  );
}

const SUBTASKS = [
  "Outline chapters 1–3",
  "Write methodology",
  "Add results charts",
  "Proofread & submit",
];

function Subtasks() {
  return (
    <div className="h-full px-4 pt-12" style={{ background: BG }}>
      <p
        className="text-[9px] font-semibold uppercase tracking-wider"
        style={{ color: AQUA }}
      >
        Task
      </p>
      <p className="text-[16px] font-bold text-slate-900">
        Finish FYP report draft
      </p>
      <p className="mt-1 text-[9px] text-slate-500">Due Friday · Study</p>

      <div className="mt-4 rounded-2xl bg-white p-3 shadow-sm">
        <p className="flex items-center gap-1 text-[11px] font-bold text-slate-900">
          <Sparkles size={11} color={AQUA} /> AI subtasks
        </p>
        <div className="mt-2 space-y-2">
          {SUBTASKS.map((s, i) => (
            <motion.div
              key={s}
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.35 }}
            >
              <motion.span
                className="grid h-4 w-4 place-items-center rounded-[5px] border"
                initial={{ backgroundColor: "#fff", borderColor: "#c7d6e0" }}
                animate={
                  i < 2
                    ? { backgroundColor: "#2f9e6a", borderColor: "#2f9e6a" }
                    : {}
                }
                transition={{ delay: 2 + i * 0.4 }}
              >
                {i < 2 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 2 + i * 0.4 }}
                  >
                    <Check size={10} color="#fff" strokeWidth={3} />
                  </motion.span>
                )}
              </motion.span>
              <span className="text-[10px] text-slate-700">{s}</span>
            </motion.div>
          ))}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full"
            style={{ background: AQUA }}
            initial={{ width: "0%" }}
            animate={{ width: "50%" }}
            transition={{ delay: 2.2, duration: 0.8 }}
          />
        </div>
        <p className="mt-1 text-right text-[8px] text-slate-500">2 of 4 done</p>
      </div>
      <NavBar active={2} />
    </div>
  );
}

const ENTRY =
  "Today felt calmer. I finished two subtasks early and actually took a break.";

function Journal() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(
      () => setN((v) => (v >= ENTRY.length ? v : v + 2)),
      30,
    );
    return () => clearInterval(id);
  }, []);
  const done = n >= ENTRY.length;
  return (
    <div className="h-full px-4 pt-12" style={{ background: BG }}>
      <p className="text-[16px] font-bold text-slate-900">New Journal Entry</p>
      <p className="text-[9px] text-slate-500">Monday, 8 December 2026</p>
      <div className="mt-3 min-h-[92px] rounded-2xl bg-white p-3 text-[11px] leading-relaxed text-slate-700 shadow-sm">
        {ENTRY.slice(0, n)}
        {!done && (
          <span
            className="ml-0.5 inline-block h-3 w-px animate-pulse align-middle"
            style={{ background: AQUA }}
          />
        )}
      </div>
      <AnimatePresence>
        {done && (
          <motion.div
            className="mt-3 rounded-2xl p-3 text-white shadow-md"
            style={{ background: `linear-gradient(135deg, ${BLUE}, ${AQUA})` }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1 text-[11px] font-bold">
                <Sparkles size={11} /> AI Suggestion
              </p>
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-[8px] font-bold">
                Positive
              </span>
            </div>
            <p className="mt-1.5 text-[9.5px] leading-snug text-white/95">
              Breaks are working for you. Keep a short walk after your first
              focus block tomorrow.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <NavBar active={1} />
    </div>
  );
}

const HOURS = [2.5, 3.2, 1.8, 4.1, 3.6, 2.2, 1.4];

function Analytics() {
  return (
    <div className="h-full px-4 pt-12" style={{ background: BG }}>
      <p className="text-[16px] font-bold text-slate-900">Analytics</p>
      <div className="mt-3 rounded-2xl bg-white p-3 shadow-sm">
        <p className="text-[11px] font-bold text-slate-900">
          Weekly Productivity Hours
        </p>
        <div className="mt-3 flex h-24 items-end justify-between gap-1.5">
          {HOURS.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <motion.div
                className="w-full rounded-t-md"
                style={{ background: i === 3 ? AQUA : BLUE }}
                initial={{ height: 0 }}
                animate={{ height: `${(h / 4.5) * 80}px` }}
                transition={{ delay: 0.2 + i * 0.08, duration: 0.6, ease }}
              />
              <span className="text-[7px] text-slate-400">{"MTWTFSS"[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
        <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="#e6eef4"
            strokeWidth="4"
          />
          <motion.circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={AQUA}
            strokeWidth="4"
            strokeLinecap="round"
            pathLength={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 0.72 }}
            transition={{ delay: 0.6, duration: 1 }}
          />
        </svg>
        <div>
          <p className="text-[11px] font-bold text-slate-900">
            Task Completion
          </p>
          <p className="text-[9px] text-slate-500">72% done this week</p>
          <p className="mt-1 text-[9px] font-semibold text-[#2f9e6a]">
            Very Positive journal streak
          </p>
        </div>
      </div>
      <NavBar active={3} />
    </div>
  );
}

const SCENES = [Welcome, Dashboard, Suggestions, Subtasks, Journal, Analytics];

/** Loops through the app's main flows inside the phone frame. */
export function PlannerDemo() {
  return <DemoLoop scenes={SCENES} background={BG} still={1} />;
}
