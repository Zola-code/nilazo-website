"use client";
import { useRef } from "react";
import { asset } from "@/lib/asset";
import type { MockId, Project } from "@/lib/projects";
import { AssistantMock, BookingMock, LogisticsMock, StoreMock } from "./mocks";

const mocks: Record<MockId, { view: React.ComponentType; host: string }> = {
  logistics: { view: LogisticsMock, host: "portline.demo" },
  store: { view: StoreMock, host: "sableandthread.demo" },
  assistant: { view: AssistantMock, host: "relay.demo" },
  booking: { view: BookingMock, host: "morningside.demo" },
};

/** A browser window that turns towards the cursor. Demonstrations inside it are working interfaces. */
export function ProjectPreview({ project, flip = false, flat = false }: { project: Project; flip?: boolean; flat?: boolean }) {
  const card = useRef<HTMLDivElement>(null);
  const rest = flat ? "rotateX(0deg) rotateY(0deg)" : `rotateX(3deg) rotateY(${flip ? 9 : -9}deg)`;
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || flat || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.current!.style.transform = `rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
  };
  const mock = project.mock ? mocks[project.mock] : null;
  const View = mock?.view;
  return (
    <div className="[perspective:1800px]" onPointerMove={move} onPointerLeave={() => { card.current!.style.transform = rest; }}>
      <div ref={card} className="overflow-hidden rounded-2xl bg-white text-ink shadow-[0_50px_90px_-30px_rgba(45,45,58,.45)] transition-transform duration-500 ease-out [color-scheme:light] max-lg:!transform-none" style={{ transform: rest }}>
        <div className="flex h-10 items-center gap-1.5 border-b border-line bg-[#f4f4f6] px-4">
          <span className="size-2.5 rounded-full bg-orange" /><span className="size-2.5 rounded-full bg-black/15" /><span className="size-2.5 rounded-full bg-black/15" />
          <span className="mx-auto rounded-md bg-white px-6 py-0.5 text-[0.71rem] text-muted">{mock?.host ?? project.title}</span>
        </div>
        <div className="relative h-[27rem] overflow-hidden bg-white text-[0.8rem] leading-snug sm:h-[30rem] xl:h-[33rem]">
          {View ? <View /> : project.imageUrl ? (
            <picture>
              {project.imageSmall && <source media="(max-width: 640px)" srcSet={asset(project.imageSmall)} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(project.imageUrl)} alt={`${project.title} preview`} loading="lazy" className="size-full object-cover object-top" />
            </picture>
          ) : <div className="grid size-full place-items-center bg-orange p-8 text-center font-display text-5xl text-ink">{project.title}</div>}
        </div>
      </div>
    </div>
  );
}
