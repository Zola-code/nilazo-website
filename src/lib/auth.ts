import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { secret } from "./request";

const NAME = "nilazo_admin";
const DAYS = 7;
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
/** Changing ADMIN_PASSWORD signs everyone out. */
const sign = (exp: string) => createHmac("sha256", secret()).update(`${exp}.${process.env.ADMIN_PASSWORD}`).digest("hex");

export const adminReady = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12;
export const passwordOk = (p: string) => adminReady() && same(p, process.env.ADMIN_PASSWORD!);

export async function startSession() {
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: DAYS * 86400 });
}
export const endSession = async () => (await cookies()).delete(NAME);
export async function isAdmin() {
  if (!adminReady()) return false;
  const [exp, mac] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  return !!exp && !!mac && Number(exp) > Date.now() && same(mac, sign(exp));
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
