import * as THREE from "three";
import { brand } from "@/lib/brand";
import { glyphs, type Glyph } from "@/lib/glyphs";

/** Interface artwork for the 3D screens, drawn in code so there are no image downloads. */
const HEAD = '"Space Grotesk Variable", "Space Grotesk", sans-serif';
const BODY = '"Inter Variable", Inter, sans-serif';
const O = brand.orange;
const INK = "#33343a";
const G1 = "#f4f4f6"; // panel wells
const G2 = "#dfe0e4"; // quiet bars
const G3 = "#b3b5bd"; // stronger bars

type Ctx = CanvasRenderingContext2D;

export async function fontsReady() {
  if (typeof document === "undefined" || !document.fonts) return;
  const load = Promise.all([document.fonts.load(`600 40px ${HEAD}`), document.fonts.load(`500 20px ${BODY}`)]);
  await Promise.race([load, new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
}

function make(w: number, h: number, draw: (c: Ctx) => void, bg = "#ffffff") {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const c = el.getContext("2d")!;
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  draw(c);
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
const dot = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
const txt = (c: Ctx, s: string, x: number, y: number, size: number, fill: string, weight = 500, head = false) => {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px ${head ? HEAD : BODY}`;
  c.fillText(s, x, y);
};
const dots = (c: Ctx) => [930, 958, 986].forEach((x, i) => dot(c, x, 34, 9, i === 1 ? G3 : O));

export const siteTexture = () =>
  make(1024, 680, (c) => {
    dots(c);
    txt(c, "Studio Kaya", 56, 92, 28, INK, 700, true);
    [0, 1, 2].forEach((i) => rr(c, 560 + i * 96, 78, 66, 12, 6, G3));
    txt(c, "Spaces that", 56, 240, 80, INK, 600, true);
    txt(c, "slow you down.", 56, 326, 80, INK, 600, true);
    rr(c, 56, 372, 190, 58, 29, O);
    txt(c, "See projects", 90, 409, 20, "#241300", 600);
    c.save();
    c.beginPath();
    c.roundRect(650, 140, 318, 420, 22);
    c.clip();
    c.fillStyle = "#e6e6ea";
    c.fillRect(650, 140, 318, 420);
    dot(c, 884, 240, 46, O);
    rr(c, 700, 300, 150, 330, 75, "#c7c8cf");
    rr(c, 738, 360, 76, 300, 38, "#7e8089");
    c.fillStyle = "#d8d9de";
    c.fillRect(850, 420, 140, 160);
    c.restore();
    [56, 246, 436].forEach((x, i) => rr(c, x, 500, 170, 130, 16, i === 1 ? "#fbd9b9" : G2));
  });

export const dashboardTexture = () =>
  make(1024, 680, (c) => {
    rr(c, 0, 0, 104, 680, 0, G1);
    rr(c, 0, 0, 104, 120, 0, O);
    dot(c, 52, 60, 24, "#ffffff");
    [0, 1, 2, 3, 4].forEach((i) => rr(c, 30, 176 + i * 62, 44, 12, 6, G3));
    txt(c, "Operations", 144, 84, 38, INK, 600, true);
    dots(c);
    ["Orders", "In progress", "Completed"].forEach((s, i) => {
      rr(c, 144 + i * 284, 122, 262, 142, 18, G1);
      dot(c, 176 + i * 284, 158, 11, i === 1 ? O : G3);
      txt(c, s, 200 + i * 284, 165, 21, "#6b6d76");
      rr(c, 168 + i * 284, 196, 190, 12, 6, G2);
      rr(c, 168 + i * 284, 226, [130, 170, 90][i], 12, 6, O);
    });
    rr(c, 144, 292, 546, 344, 18, G1);
    const pts = [60, 104, 92, 150, 132, 190, 178, 240];
    c.beginPath();
    pts.forEach((v, i) => c[i ? "lineTo" : "moveTo"](184 + i * 66, 600 - v));
    c.strokeStyle = O;
    c.lineWidth = 6;
    c.lineJoin = "round";
    c.stroke();
    pts.forEach((v, i) => dot(c, 184 + i * 66, 600 - v, 9, O));
    rr(c, 712, 292, 262, 344, 18, G1);
    c.lineWidth = 34;
    ([[-1.57, 1.9, O], [2, 3.4, "#fbc896"], [3.5, 4.61, G3]] as const).forEach(([a, b, col]) => {
      c.beginPath();
      c.arc(843, 420, 72, a, b);
      c.strokeStyle = col;
      c.stroke();
    });
    [0, 1, 2].forEach((i) => rr(c, 750, 546 + i * 28, [180, 140, 110][i], 11, 6, G2));
  });

export const codeTexture = () =>
  make(1024, 680, (c) => {
    dots(c);
    const V = brand.ember, C = "#d9700f", W = INK, M = "#9a9ca5";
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
    rr(c, 0, 0, 72, 680, 0, G1);
    c.font = "600 27px ui-monospace, Menlo, Consolas, monospace";
    lines.forEach(([ind, parts], i) => {
      const y = 112 + i * 50;
      c.fillStyle = G3;
      c.fillText(String(i + 1).padStart(2), 20, y);
      let x = 100 + ind * 44;
      parts.forEach(([s, col]) => {
        c.fillStyle = col;
        c.fillText(s, x, y);
        x += c.measureText(s).width;
      });
    });
  });

export const chatTexture = () =>
  make(720, 860, (c) => {
    dot(c, 70, 72, 30, O);
    txt(c, "Assistant", 122, 84, 32, INK, 600, true);
    rr(c, 200, 150, 480, 100, 28, "#e9e9ed");
    txt(c, "Where is order 2041?", 236, 210, 28, INK);
    rr(c, 40, 290, 540, 210, 28, O);
    ["It left the depot this", "morning and arrives", "on Thursday."].forEach((s, i) => txt(c, s, 76, 350 + i * 42, 28, "#241300", 600));
    rr(c, 40, 530, 330, 92, 22, G1);
    txt(c, "Source: courier log", 70, 585, 23, "#6b6d76");
    rr(c, 40, 740, 640, 80, 40, G1);
    dot(c, 640, 780, 28, O);
  });

export const shopTexture = () =>
  make(560, 1160, (c) => {
    rr(c, 190, 22, 180, 36, 18, "#2a2b30");
    txt(c, "New season", 40, 146, 46, INK, 600, true);
    ["All", "Bags", "Knitwear"].forEach((s, i) => {
      rr(c, 40 + [0, 84, 188][i], 176, [70, 90, 136][i], 46, 23, i ? "#e9e9ed" : O);
      txt(c, s, 60 + [0, 84, 188][i], 206, 20, i ? "#4c4e59" : "#241300", 600);
    });
    const tile = (x: number, y: number, h: number, bg: string, art: () => void, name: string) => {
      rr(c, x, y, 230, h, 24, bg);
      art();
      txt(c, name, x + 4, y + h + 34, 21, INK, 600);
      rr(c, x + 4, y + h + 48, 76, 12, 6, G3);
    };
    tile(40, 250, 300, "#fde3cb", () => {
      rr(c, 95, 360, 120, 130, 18, O);
      c.lineWidth = 12;
      c.strokeStyle = brand.ember;
      c.beginPath();
      c.arc(155, 362, 34, Math.PI, 0);
      c.stroke();
    }, "Day bag");
    tile(290, 250, 220, "#e9e9ed", () => {
      dot(c, 405, 360, 58, "#4a4b52");
      dot(c, 405, 360, 26, "#e9e9ed");
    }, "Ring speaker");
    tile(290, 560, 300, "#ececf0", () => {
      c.fillStyle = "#94969f";
      c.beginPath();
      ([[345, 640], [385, 618], [405, 632], [425, 618], [465, 640], [488, 720], [456, 730], [452, 820], [358, 820], [354, 730], [322, 720]] as const).forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
      c.fill();
    }, "Knit jumper");
    tile(40, 640, 220, "#ececf0", () => {
      rr(c, 86, 744, 140, 44, 22, "#4a4b52");
      rr(c, 86, 700, 90, 60, 26, O);
    }, "Trail shoe");
    rr(c, 40, 1040, 480, 80, 40, "#2a2b30");
    txt(c, "View bag", 224, 1090, 27, "#ffffff", 600);
  });

export const chartTexture = () =>
  make(1024, 680, (c) => {
    dots(c);
    txt(c, "Reach by channel", 56, 100, 42, INK, 600, true);
    ["Search", "Social", "Email", "Referral", "Paid"].forEach((s, i) => {
      txt(c, s, 56, 192 + i * 96, 26, "#6b6d76");
      rr(c, 200, 164 + i * 96, 770, 38, 19, G1);
      rr(c, 200, 164 + i * 96, [750, 610, 460, 370, 280][i], 38, 19, i === 0 ? O : i === 1 ? "#fbb877" : G3);
    });
  });

export const glyphTexture = (kind: Glyph, bg = "#ffffff", fg: string = brand.orange) =>
  make(256, 256, (c) => {
    c.translate(53, 53);
    c.scale(6.25, 6.25);
    c.strokeStyle = fg;
    c.lineWidth = 1.900;
    c.lineCap = c.lineJoin = "round";
    c.stroke(new Path2D(glyphs[kind]));
  }, bg);

const radial = (stops: [number, string][]) =>
  make(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, s]) => g.addColorStop(o, s));
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
export const haloTexture = () => radial([[0, "rgba(245,138,44,.75)"], [0.45, "rgba(250,160,80,.32)"], [1, "rgba(250,160,80,0)"]]);
export const dotTexture = () => radial([[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]]);
/** Falls off across a ribbon's width, for the light an orange line throws on the floor. */
export const beamTexture = () =>
  make(64, 4, (c) => {
    c.clearRect(0, 0, 64, 4);
    const g = c.createLinearGradient(0, 0, 64, 0);
    ([[0, 0], [0.3, 0.16], [0.5, 0.62], [0.7, 0.16], [1, 0]] as const).forEach(([o, a]) => g.addColorStop(o, `rgba(247,146,56,${a})`));
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 4);
  });
/** Rows of windows for city buildings. */
export const windowsTexture = (cols: number, rows: number) =>
  make(cols * 32, rows * 32, (c) => {
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) rr(c, x * 32 + 9, y * 32 + 8, 14, 16, 1, (x * 7 + y * 5) % 11 === 0 ? "#f6dcc2" : "#7a8eac");
  }, "#c6d3e6");
