import * as THREE from "three";
import { brand } from "@/lib/brand";

/** Interface artwork for the 3D screens, drawn in code so there are no image downloads. */
const HEAD = '"Space Grotesk Variable", "Space Grotesk", sans-serif';
const BODY = '"Inter Variable", Inter, sans-serif';

type Ctx = CanvasRenderingContext2D;

export async function fontsReady() {
  if (typeof document === "undefined" || !document.fonts) return;
  const load = Promise.all([document.fonts.load(`600 40px ${HEAD}`), document.fonts.load(`500 20px ${BODY}`)]);
  await Promise.race([load, new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
}

function make(w: number, h: number, draw: (c: Ctx) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const txt = (c: Ctx, s: string, x: number, y: number, size: number, fill: string, weight = 500, head = false) => {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px ${head ? HEAD : BODY}`;
  c.fillText(s, x, y);
};
const bar = (c: Ctx, bg: string, dot: string) => {
  c.fillStyle = bg;
  c.fillRect(0, 0, 1024, 52);
  [28, 54, 80].forEach((x, i) => {
    c.fillStyle = i === 0 ? brand.violet : dot;
    c.beginPath();
    c.arc(x, 26, 8, 0, 7);
    c.fill();
  });
};

export const siteTexture = () =>
  make(1024, 680, (c) => {
    c.fillStyle = "#f1f0ee";
    c.fillRect(0, 0, 1024, 680);
    bar(c, "#ffffff", "#d3d4da");
    rr(c, 330, 13, 364, 26, 13, "#eeeef2");
    txt(c, "Studio Kaya", 56, 112, 26, "#14151a", 700, true);
    ["Work", "Studio", "Journal"].forEach((s, i) => txt(c, s, 640 + i * 96, 110, 19, "#5b5d68"));
    rr(c, 920, 84, 60, 38, 19, "#14151a");
    txt(c, "Spaces that", 56, 256, 82, "#14151a", 600, true);
    txt(c, "slow you down.", 56, 344, 82, "#14151a", 600, true);
    rr(c, 56, 392, 176, 54, 27, brand.violet);
    txt(c, "See projects", 86, 426, 20, "#ffffff", 600);
    // An arch and sun illustration
    rr(c, 650, 170, 318, 400, 20, "#d9d4f7");
    c.save();
    c.beginPath();
    c.roundRect(650, 170, 318, 400, 20);
    c.clip();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(880, 270, 46, 0, 7);
    c.fill();
    c.fillStyle = "#7f68ea";
    c.beginPath();
    c.roundRect(700, 330, 150, 300, [75, 75, 0, 0]);
    c.fill();
    c.fillStyle = "#4b36b0";
    c.beginPath();
    c.roundRect(738, 380, 76, 260, [38, 38, 0, 0]);
    c.fill();
    c.fillStyle = "#a897f4";
    c.fillRect(850, 440, 140, 160);
    c.restore();
    [56, 246, 436].forEach((x, i) => rr(c, x, 520, 170, 120, 14, ["#dcdce2", "#c7efF4", "#e6e2fb"][i]));
  });

export const dashboardTexture = () =>
  make(1024, 680, (c) => {
    c.fillStyle = "#15171c";
    c.fillRect(0, 0, 1024, 680);
    bar(c, "#1d2027", "#3a3d47");
    c.fillStyle = "#1a1c22";
    c.fillRect(0, 52, 190, 628);
    ["Overview", "Orders", "Customers", "Reports", "Settings"].forEach((s, i) => {
      if (!i) rr(c, 16, 84, 158, 44, 10, "#2b2650");
      txt(c, s, 34, 113 + i * 56, 19, i ? "#8a8d98" : "#ffffff");
    });
    txt(c, "Overview", 226, 118, 34, "#ffffff", 600, true);
    ["Orders", "Response time", "Tasks automated"].forEach((s, i) => {
      rr(c, 226 + i * 256, 148, 238, 112, 14, "#20232b");
      txt(c, s, 246 + i * 256, 184, 17, "#9a9da8");
      rr(c, 246 + i * 256, 208, [120, 90, 150][i], 18, 9, [brand.violet, brand.cyan, "#e8e9ee"][i]);
    });
    rr(c, 226, 280, 494, 360, 14, "#20232b");
    const pts = [60, 90, 82, 130, 120, 176, 168, 220, 248];
    const px = (i: number) => 256 + i * 54;
    c.beginPath();
    pts.forEach((v, i) => c[i ? "lineTo" : "moveTo"](px(i), 600 - v));
    c.strokeStyle = brand.violet;
    c.lineWidth = 6;
    c.lineJoin = "round";
    c.stroke();
    c.lineTo(px(8), 610);
    c.lineTo(px(0), 610);
    c.fillStyle = "rgba(120,86,255,.22)";
    c.fill();
    rr(c, 738, 280, 256, 360, 14, "#20232b");
    c.lineWidth = 28;
    [[0, 3.6, brand.violet], [3.75, 5.2, brand.cyan], [5.35, 6.13, "#e8e9ee"]].forEach(([a, b, col]) => {
      c.beginPath();
      c.arc(866, 410, 74, a as number, b as number);
      c.strokeStyle = col as string;
      c.stroke();
    });
    [0, 1, 2].forEach((i) => rr(c, 766, 530 + i * 32, [180, 140, 110][i], 12, 6, "#3a3d49"));
  });

export const codeTexture = () =>
  make(1024, 680, (c) => {
    c.fillStyle = "#14161b";
    c.fillRect(0, 0, 1024, 680);
    bar(c, "#1d2027", "#3a3d47");
    const V = "#a48dff", C = brand.cyan, W = "#e9eaf0", M = "#71747f";
    const lines: [number, [string, string][]][] = [
      [0, [["export async function ", V], ["fulfil", C], ["(order) {", W]]],
      [1, [["const ", V], ["stock = ", W], ["await ", V], ["inventory", C], [".check(order)", W]]],
      [1, [["if ", V], ["(!stock.ready) ", W], ["return ", V], ["reorder(stock)", W]]],
      [0, []],
      [1, [["// Sync every connected system", M]]],
      [1, [["await ", V], ["Promise", C], [".all([", W]]],
      [2, [["crm", C], [".update(order),", W]]],
      [2, [["billing", C], [".invoice(order),", W]]],
      [2, [["courier", C], [".book(order),", W]]],
      [1, [["])", W]]],
      [0, [["}", W]]],
    ];
    c.font = "500 27px ui-monospace, Menlo, Consolas, monospace";
    lines.forEach(([ind, parts], i) => {
      const y = 116 + i * 50;
      c.fillStyle = "#454852";
      c.fillText(String(i + 1).padStart(2), 28, y);
      let x = 92 + ind * 44;
      parts.forEach(([s, col]) => {
        c.fillStyle = col;
        c.fillText(s, x, y);
        x += c.measureText(s).width;
      });
    });
  });

export const chatTexture = () =>
  make(720, 860, (c) => {
    c.fillStyle = "#17191f";
    c.fillRect(0, 0, 720, 860);
    rr(c, 40, 40, 60, 60, 30, brand.violet);
    txt(c, "Assistant", 122, 82, 32, "#ffffff", 600, true);
    rr(c, 200, 150, 480, 100, 28, "#2f3340");
    txt(c, "Where is order 2041?", 236, 210, 28, "#ffffff");
    rr(c, 40, 290, 540, 210, 28, brand.violet);
    txt(c, "It left the depot this", 76, 350, 28, "#ffffff");
    txt(c, "morning and arrives", 76, 392, 28, "#ffffff");
    txt(c, "on Thursday.", 76, 434, 28, "#ffffff");
    rr(c, 40, 530, 330, 92, 22, "#22252e");
    txt(c, "Source: courier log", 70, 585, 23, "#a5a7b0");
    rr(c, 40, 740, 640, 80, 40, "#22252e");
    txt(c, "Ask anything", 80, 789, 25, "#7c7f8a");
    rr(c, 612, 752, 56, 56, 28, brand.cyan);
  });

export const shopTexture = () =>
  make(560, 1160, (c) => {
    c.fillStyle = "#f3f2f0";
    c.fillRect(0, 0, 560, 1160);
    rr(c, 190, 22, 180, 36, 18, "#101114");
    txt(c, "New season", 40, 146, 46, "#14151a", 600, true);
    ["All", "Bags", "Knitwear"].forEach((s, i) => {
      rr(c, 40 + [0, 84, 188][i], 176, [70, 90, 136][i], 46, 23, i ? "#e2e2e7" : "#14151a");
      txt(c, s, 60 + [0, 84, 188][i], 206, 20, i ? "#4c4e59" : "#ffffff");
    });
    const tile = (x: number, y: number, h: number, bg: string, art: () => void, name: string) => {
      rr(c, x, y, 230, h, 24, bg);
      art();
      txt(c, name, x + 4, y + h + 34, 21, "#14151a", 600);
      rr(c, x + 4, y + h + 48, 76, 12, 6, "#c4c5cd");
    };
    tile(40, 250, 300, "#dcd6fb", () => {
      rr(c, 95, 360, 120, 130, 18, brand.violet);
      c.lineWidth = 12;
      c.strokeStyle = "#4b36b0";
      c.beginPath();
      c.arc(155, 362, 34, Math.PI, 0);
      c.stroke();
    }, "Day bag");
    tile(290, 250, 220, "#d3f0f4", () => {
      c.fillStyle = "#2b2d36";
      c.beginPath();
      c.arc(405, 360, 58, 0, 7);
      c.fill();
      c.fillStyle = "#d3f0f4";
      c.beginPath();
      c.arc(405, 360, 26, 0, 7);
      c.fill();
    }, "Ring speaker");
    tile(290, 560, 300, "#e4e4e9", () => {
      c.fillStyle = "#8b8e9b";
      c.beginPath();
      c.moveTo(345, 640);
      c.lineTo(385, 618);
      c.quadraticCurveTo(405, 640, 425, 618);
      c.lineTo(465, 640);
      c.lineTo(488, 720);
      c.lineTo(456, 730);
      c.lineTo(452, 820);
      c.lineTo(358, 820);
      c.lineTo(354, 730);
      c.lineTo(322, 720);
      c.fill();
    }, "Knit jumper");
    tile(40, 640, 220, "#ececf0", () => {
      rr(c, 86, 744, 140, 44, 22, "#14151a");
      rr(c, 86, 700, 90, 60, 26, brand.cyan);
    }, "Trail shoe");
    rr(c, 40, 1040, 480, 80, 40, "#14151a");
    txt(c, "View bag", 224, 1090, 27, "#ffffff", 600);
  });

export const chartTexture = () =>
  make(1024, 680, (c) => {
    c.fillStyle = "#17191f";
    c.fillRect(0, 0, 1024, 680);
    txt(c, "Reach by channel", 56, 92, 40, "#ffffff", 600, true);
    ["Search", "Social", "Email", "Referral", "Paid"].forEach((s, i) => {
      const w = [760, 620, 470, 380, 290][i];
      txt(c, s, 56, 182 + i * 96, 24, "#a5a7b0");
      rr(c, 190, 158 + i * 96, 780, 34, 17, "#23262f");
      rr(c, 190, 158 + i * 96, w, 34, 17, i === 0 ? brand.violet : i === 1 ? brand.cyan : "#5d6170");
    });
  });

export const glyphTexture = (kind: "bag" | "heart" | "check" | "bolt", bg: string, fg: string) =>
  make(256, 256, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = c.fillStyle = fg;
    c.lineWidth = 18;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    if (kind === "bag") {
      c.roundRect(68, 100, 120, 104, 14);
      c.moveTo(96, 100);
      c.arc(128, 96, 32, Math.PI, 0);
      c.stroke();
    } else if (kind === "check") {
      c.moveTo(72, 134);
      c.lineTo(112, 174);
      c.lineTo(188, 88);
      c.stroke();
    } else if (kind === "bolt") {
      c.moveTo(142, 52);
      c.lineTo(84, 142);
      c.lineTo(124, 142);
      c.lineTo(112, 206);
      c.lineTo(174, 112);
      c.lineTo(132, 112);
      c.closePath();
      c.fill();
    } else {
      c.moveTo(128, 196);
      c.bezierCurveTo(28, 128, 72, 52, 128, 100);
      c.bezierCurveTo(184, 52, 228, 128, 128, 196);
      c.fill();
    }
  });

/** Soft round sprite for particles. */
export const dotTexture = () =>
  make(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });

export const shadowTexture = () =>
  make(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,.6)");
    g.addColorStop(0.5, "rgba(0,0,0,.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
