"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, passwordOk, requireAdmin, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { visitorKey } from "@/lib/request";

export type FormState = { error?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const key = visitorKey(await headers());
  const { rows } = await db().query("select count(*)::int as n from login_attempts where visitor = $1 and at > now() - interval '15 minutes'", [key]);
  if (rows[0].n >= 8) return { error: "Too many attempts. Wait 15 minutes and try again." };
  if (!passwordOk(String(form.get("password") ?? ""))) {
    await db().query("insert into login_attempts (visitor) values ($1)", [key]);
    return { error: "That password is not correct." };
  }
  await db().query("delete from login_attempts where visitor = $1 or at < now() - interval '1 day'", [key]);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function saveProject(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(form.get(k) ?? "").trim();
  const list = (k: string) => s(k).split(",").map((x) => x.trim()).filter(Boolean);
  const id = s("id");
  const title = s("title");
  const slug = (s("slug") || title).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!title || !slug || !s("industry") || !s("summary")) return { error: "Title, industry and summary are required." };
  const live = s("live_url");
  if (live && !/^https?:\/\//i.test(live)) return { error: "The live link must start with https://" };
  let image = s("image_url") || null;
  const file = form.get("image");
  if (file instanceof File && file.size) {
    if (file.size > 4 * 1024 * 1024) return { error: "The image must be smaller than 4 MB." };
    const data = Buffer.from(await file.arrayBuffer());
    const type = imageType(data);
    if (!type) return { error: "Use a PNG, JPEG or WebP image." };
    const mid = randomUUID();
    await db().query("insert into media (id, type, data) values ($1,$2,$3)", [mid, type, data]);
    image = `/media/${mid}`;
  }
  const row = [slug, title, s("industry"), s("summary"), s("challenge"), s("solution"), list("services"), list("technology"), image, live || null, form.get("published") === "on", Number.parseInt(s("sort"), 10) || 0];
  try {
    if (id) await db().query("update projects set slug=$1,title=$2,industry=$3,summary=$4,challenge=$5,solution=$6,services=$7,technology=$8,image_url=$9,live_url=$10,published=$11,sort=$12,updated_at=now() where id=$13", [...row, id]);
    else await db().query("insert into projects (slug,title,industry,summary,challenge,solution,services,technology,image_url,live_url,published,sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)", row);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { error: "Another project already uses that web address. Change the title or address." };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function deleteProject(form: FormData) {
  await requireAdmin();
  await db().query("delete from projects where id = $1", [String(form.get("id"))]);
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function setHandled(form: FormData) {
  await requireAdmin();
  await db().query("update enquiries set handled = $2 where id = $1", [String(form.get("id")), form.get("handled") === "1"]);
  revalidatePath("/admin");
}
