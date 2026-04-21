/**
 * Tạo (hoặc cập nhật) tài khoản admin đăng nhập email/password.
 *
 * Mặc định:
 *   Email: admin@gmail.com
 *   Mật khẩu: Admin@WebsiteAI2026!
 *
 * Ghi đè: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
 *
 * Cần trong .env.local: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * (phải là secret "service_role" trong Dashboard → API — KHÔNG dùng anon public)
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Đọc JWT không verify — chỉ lấy claim `role` */
function jwtRole(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const p = token.split(".")[1];
    if (!p) return null;
    const b64 = p.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const json = JSON.parse(Buffer.from(b64 + pad, "base64").toString("utf8"));
    return json.role ?? null;
  } catch {
    return null;
  }
}

function loadEnvLocal() {
  const p = resolve(__dirname, "../.env.local");
  if (!existsSync(p)) return;

  const raw = readFileSync(p, "utf8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    // Luôn ghi đè từ file cho 2 biến quan trọng (tránh shell export rỗng / nhầm)
    if (k === "NEXT_PUBLIC_SUPABASE_URL" || k === "SUPABASE_SERVICE_ROLE_KEY") {
      process.env[k] = v;
    } else if (process.env[k] === undefined) {
      process.env[k] = v;
    }
  }
}

loadEnvLocal();

const email = process.env.ADMIN_EMAIL ?? "admin@gmail.com";
const password = process.env.ADMIN_PASSWORD ?? "Admin@WebsiteAI2026!";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
let serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

if (!url || !serviceKey) {
  console.error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local");
  console.error(`  URL: ${url ? "OK" : "THIẾU"}  |  SERVICE_ROLE: ${serviceKey ? "OK" : "THIẾU"}`);
  process.exit(1);
}

const role = jwtRole(serviceKey);
if (role !== "service_role") {
  console.error("SUPABASE_SERVICE_ROLE_KEY không phải service_role JWT.");
  if (role === "anon" || serviceKey === anonKey) {
    console.error("→ Bạn đang dùng ANON key. Vào Supabase → Project Settings → API → copy secret \"service_role\".");
  } else {
    console.error(`→ role trong token: ${role ?? "không đọc được"}`);
  }
  process.exit(1);
}

if (anonKey && serviceKey === anonKey) {
  console.error("SUPABASE_SERVICE_ROLE_KEY trùng NEXT_PUBLIC_SUPABASE_ANON_KEY — phải dùng service_role secret.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    perPage: 1000,
  });
  if (listErr) {
    console.error("listUsers:", listErr.message);
    process.exit(1);
  }

  const existing = listData.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (existing) {
    const { error: updAuth } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
    });
    if (updAuth) {
      console.error("updateUserById:", updAuth.message);
      process.exit(1);
    }
    const { error: profErr } = await supabase
      .from("profiles")
      .update({
        is_admin: true,
        role: "admin",
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    if (profErr) {
      console.error("profiles update:", profErr.message);
      process.exit(1);
    }
    console.log("Đã cập nhật user có sẵn + is_admin + role=admin");
  } else {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createErr || !created.user) {
      console.error("createUser:", createErr?.message ?? "unknown");
      process.exit(1);
    }
    const { error: profErr } = await supabase
      .from("profiles")
      .update({
        is_admin: true,
        role: "admin",
        updated_at: new Date().toISOString(),
      })
      .eq("id", created.user.id);
    if (profErr) {
      console.error("profiles update:", profErr.message);
      process.exit(1);
    }
    console.log("Đã tạo user mới + is_admin + role=admin");
  }

  console.log("");
  console.log("Đăng nhập:");
  console.log("  Email:", email);
  console.log("  Mật khẩu:", password);
  console.log("");
  console.log("Nên đổi mật khẩu sau lần đầu (Settings) hoặc đặt ADMIN_PASSWORD khi chạy script.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
