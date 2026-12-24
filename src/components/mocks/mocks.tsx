"use client";
import { useEffect, useRef, useState } from "react";
import { StageModel, type StageLoader } from "../ui/StageModel";

/* All names, products and figures in these demonstrations are sample data. */

const yardScene: StageLoader = async () => {
  const { yard } = await import("@/three/diorama");
  return { build: yard, tone: "light", background: "#dcdce2", view: { pos: [0, 4.1, 5.6], look: [0, -0.1, 0.1], fov: 32 }, rotation: [0, -0.5, 0] };
};

export function LogisticsMock() {
  const [depot, setDepot] = useState("All depots");
  const [seen, setSeen] = useState<string[]>([]);
  const loads = [
    { id: "PLX 2041", depot: "Harbour", what: "Textiles", state: "Docked" },
    { id: "PLX 2077", depot: "Inland", what: "Machine parts", state: "Delayed" },
    { id: "PLX 2085", depot: "Harbour", what: "Citrus, chilled", state: "In transit" },
    { id: "PLX 2102", depot: "Inland", what: "Solar panels", state: "Docked" },
    { id: "PLX 2110", depot: "Harbour", what: "Ceramics", state: "In transit" },
  ];
  const list = loads.filter((l) => depot === "All depots" || l.depot === depot);
  return (
    <div className="grid h-full grid-rows-[42%_1fr] sm:grid-cols-[1.45fr_1fr] sm:grid-rows-1">
      <div className="relative bg-[#dcdce2]">
        <StageModel load={yardScene} poster="yard" className="size-full" />
        <div className="absolute left-3 top-3 flex gap-1.5 sm:left-5 sm:top-5">
          {["All depots", "Harbour", "Inland"].map((d) => <button key={d} type="button" aria-pressed={d === depot} onClick={() => setDepot(d)} className={`min-h-9 rounded-lg px-3 text-[0.82rem] font-medium ${d === depot ? "bg-ink text-white" : "bg-white hover:bg-white/70"}`}>{d}</button>)}
        </div>
        <p className="absolute bottom-5 left-5 hidden font-display text-xl font-medium sm:block">Yard, live</p>
      </div>
      <div className="flex min-h-0 flex-col p-4 sm:p-5">
        <p className="mb-2 font-display text-lg font-medium">{list.length} containers</p>
        <ul className="min-h-0 overflow-y-auto" data-lenis-prevent-wheel>
          {list.map((l) => {
            const flag = l.state === "Delayed" && !seen.includes(l.id);
            return (
              <li key={l.id} className="border-t border-black/10 py-2.5">
                <div className="flex justify-between gap-2"><span className="font-semibold">{l.id}</span><span className={flag ? "font-medium text-[#b3261e]" : "text-ink-muted"}>{l.state}</span></div>
                <div className="flex items-center justify-between gap-2 text-ink-muted"><span>{l.what}</span>
                  {flag && <button type="button" onClick={() => setSeen([...seen, l.id])} className="min-h-8 rounded-md bg-violet px-2.5 text-[0.8rem] font-medium text-white">Notify client</button>}
                  {l.state === "Delayed" && !flag && <span className="text-[0.82rem] text-violet">Client notified</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const goods = [
  { name: "Column coat", price: 240, bg: "#d9d3c7", fg: "#4b4438", d: "M78 40 100 32l22 8 26 22-10 40-14-5v83H76V97l-14 5-10-40Z" },
  { name: "Rib jumper", price: 95, bg: "#c9d2cf", fg: "#36504a", d: "M70 58 92 48q8 8 16 0l22 10 30 28-17 21-15-10v60H72V97l-15 10-17-21Z" },
  { name: "Pleat skirt", price: 110, bg: "#dccbc6", fg: "#7a4338", d: "M74 50h52l8 14 22 112H44L66 64Z" },
];
export function StoreMock() {
  const [i, setI] = useState(0);
  const [bag, setBag] = useState<number[]>([]);
  const g = goods[i];
  return (
    <div className="flex h-full flex-col transition-colors duration-700" style={{ background: g.bg, color: g.fg }}>
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="font-serif text-2xl italic">Sable &amp; Thread</span>
        <span aria-live="polite" className="font-medium">Bag ({bag.length}){bag.length > 0 && `, $${bag.reduce((a, b) => a + goods[b].price, 0)}`}</span>
      </div>
      <div className="relative min-h-0 flex-1">
        <svg key={i} viewBox="30 24 140 164" className="rise absolute inset-0 size-full" aria-hidden>
          <ellipse cx="100" cy="183" rx="46" ry="3" fill={g.fg} opacity=".2" />
          <path d={g.d} fill={g.fg} />
          <path d={g.d} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth=".8" transform="translate(4 7) scale(.96)" />
          {i === 0 && <path d="M100 34v146M92 70h0M108 90h0M108 108h0M108 126h0" stroke="#fff" strokeOpacity=".5" strokeWidth="1.400" strokeLinecap="round" />}
          {i === 1 && <path d="M80 100v54M88 100v54M96 100v54M104 100v54M112 100v54M120 100v54" stroke="#fff" strokeOpacity=".22" />}
          {i === 2 && <path d="M78 66 62 174M88 66l-8 108M100 66v108M112 66l8 108M122 66l16 108" stroke="#fff" strokeOpacity=".3" />}
        </svg>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 px-5 pb-5 sm:px-8 sm:pb-7">
        <div><p className="font-display text-3xl font-medium tracking-tight sm:text-5xl">{g.name}</p><p className="mt-1 text-base">${g.price}</p></div>
        <div className="flex gap-2">
          {goods.map((x, j) => <button key={x.name} type="button" aria-label={`Show ${x.name}`} aria-pressed={i === j} onClick={() => setI(j)} className="size-11 rounded-full border-2 transition-transform hover:scale-105" style={{ background: x.fg, borderColor: i === j ? "#fff" : "transparent" }} />)}
          <button type="button" onClick={() => setBag([...bag, i])} className="min-h-11 rounded-full px-5 font-medium text-white" style={{ background: g.fg }}>Add to bag</button>
        </div>
      </div>
    </div>
  );
}

const qa = [
  { q: "Can I change my plan mid-year?", a: "Yes. Changes take effect from the next billing date, and unused credit moves with you.", src: "Client agreement, section 4" },
  { q: "How do I add a colleague?", a: "Open Settings, then Team, and enter their work email. They'll receive an invitation straight away.", src: "Getting started guide, page 6" },
  { q: "I want to dispute an invoice.", a: "I'd rather a person handled this one. I've passed your message and invoice history to the accounts team.", src: "Handed to a person" },
];
export function AssistantMock() {
  const [log, setLog] = useState<number[]>([0]);
  const [typing, setTyping] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [log, typing]);
  const ask = (i: number) => {
    if (typing) return;
    setLog([...log, i]);
    setTyping(true);
    timer.current = window.setTimeout(() => setTyping(false), 900);
  };
  return (
    <div className="flex h-full flex-col bg-[#eef0ff]">
      <div className="flex items-center gap-3 bg-violet px-5 py-4 text-white"><span className="grid size-9 place-items-center rounded-full bg-white font-display text-lg font-semibold text-violet">R</span><div><p className="font-semibold">Relay</p><p className="text-[0.82rem] text-white/85">Answers from your documents</p></div></div>
      <div ref={box} data-lenis-prevent-wheel aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
        {log.map((i, k) => (
          <div key={k} className="space-y-3">
            <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-ink px-4 py-3 text-white">{qa[i].q}</p>
            {typing && k === log.length - 1 ? <p className="w-fit rounded-2xl rounded-bl-md bg-white px-4 py-3 text-ink-muted">Checking documents…</p> : (
              <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-3"><p>{qa[i].a}</p><p className="mt-2 text-[0.82rem] font-medium text-violet">{qa[i].src}</p></div>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto bg-white p-3 sm:p-4">
        {qa.map((x, i) => <button key={x.q} type="button" onClick={() => ask(i)} className="min-h-11 flex-none rounded-xl border border-black/15 px-4 hover:border-violet hover:text-violet">{x.q}</button>)}
      </div>
    </div>
  );
}

export function BookingMock() {
  const people = [{ n: "Physiotherapy", w: "45 minutes" }, { n: "Nutrition", w: "30 minutes" }, { n: "Massage", w: "60 minutes" }];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const times = ["08:30", "09:15", "10:00", "11:30", "13:00", "14:15", "15:00", "16:30"];
  const [who, setWho] = useState(0);
  const [day, setDay] = useState(1);
  const [time, setTime] = useState<string | null>("11:30");
  const [done, setDone] = useState(false);
  const free = (i: number) => (i * 3 + day * 2 + who) % 4 !== 0;
  const pick = (fn: () => void) => { setDone(false); fn(); };
  return (
    <div className="grid h-full bg-[#123c3a] text-white sm:grid-cols-[1fr_1.35fr]">
      <div className="hidden flex-col justify-between p-7 sm:flex">
        <p className="font-serif text-2xl italic">Morningside</p>
        <svg viewBox="0 0 200 170" className="w-full" aria-hidden><circle cx="100" cy="84" r="46" fill="#f3c98b" /><path d="M0 106q50-34 100 0t100 0v64H0Z" fill="#2a6f69" /><path d="M0 130q50-28 100 0t100 0v40H0Z" fill="#7fb8a9" /></svg>
        <p className="font-display text-2xl font-medium leading-tight">Feel better by the end of the week.</p>
      </div>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto bg-[#f7f5f0] p-4 text-ink sm:p-6" data-lenis-prevent-wheel>
        <div className="grid grid-cols-3 gap-2">
          {people.map((p, i) => <button key={p.n} type="button" aria-pressed={who === i} onClick={() => pick(() => { setWho(i); setTime(null); })} className={`rounded-xl p-2.5 text-left sm:p-3 ${who === i ? "bg-[#123c3a] text-white" : "bg-white"}`}><span className="block text-[0.82rem] font-semibold sm:text-[0.9rem]">{p.n}</span><span className="text-[0.8rem] opacity-80">{p.w}</span></button>)}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {days.map((d, i) => <button key={d} type="button" aria-pressed={day === i} onClick={() => pick(() => { setDay(i); setTime(null); })} className={`min-h-11 rounded-xl font-medium ${day === i ? "bg-[#f3c98b]" : "bg-white"}`}>{d}</button>)}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {times.map((t, i) => <button key={t} type="button" disabled={!free(i)} aria-pressed={time === t} onClick={() => pick(() => setTime(t))} className={`min-h-11 rounded-xl tabular-nums disabled:cursor-default disabled:text-black/35 disabled:line-through ${time === t && free(i) ? "bg-[#123c3a] text-white" : "border border-black/10"}`}>{t}</button>)}
        </div>
        <button type="button" disabled={!time} onClick={() => setDone(true)} className="mt-auto min-h-12 rounded-xl bg-[#123c3a] font-medium text-white disabled:opacity-50" aria-live="polite">{done ? `Booked for ${days[day]} at ${time}` : time ? `Book ${days[day]}, ${time}` : "Choose a time"}</button>
      </div>
    </div>
  );
}
