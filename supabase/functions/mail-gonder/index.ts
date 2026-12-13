// Admin panelinden e-posta gönderir. Yalnız giriş yapmış admin çağırabilir.
// Anahtarlar koda değil, Supabase'teki gizli değişkenlere konur (aşağıya bakın).
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const yanit = (govde: unknown, durum = 200) =>
  new Response(JSON.stringify(govde), { status: durum, headers: { ...CORS, "Content-Type": "application/json" } });

// --- Gmail (Google Workspace) ile gönderim, 13 Aralık 2026 ---
// Resend KVKK standart sözleşmesini imzalamadığı için e-postalar info@anatoliaguides.com
// Google Workspace hesabından Gmail API ile gönderilir. Gizli değişkenler (Supabase → Edge
// Functions → Secrets): GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN
// (Google Cloud'da "Internal" OAuth istemcisi, kapsam gmail.send). Bu üçü yoksa geçici
// olarak eski yol (Resend, RESEND_API_KEY) kullanılır.
const b64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};
const b64url = (s: string) => b64(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function gmailGonder(from: string, to: string, subject: string, html: string): Promise<boolean | null> {
  const id = Deno.env.get("GMAIL_CLIENT_ID"), sec = Deno.env.get("GMAIL_CLIENT_SECRET"), rt = Deno.env.get("GMAIL_REFRESH_TOKEN");
  if (!id || !sec || !rt) return null;
  const tok = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: sec, refresh_token: rt, grant_type: "refresh_token" }),
  }).then((r) => r.json()).catch(() => ({}));
  if (!tok.access_token) { console.error("Gmail token alınamadı", tok.error); return false; }
  const mesaj = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(html).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${tok.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: b64url(mesaj) }),
  });
  if (!res.ok) console.error("Gmail gönderim hatası", res.status, await res.text());
  return res.ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return yanit({ hata: "Yalnız POST" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return yanit({ hata: "Giriş gerekli" }, 401);
  const { data: admin } = await supabase.rpc("is_admin");
  if (admin !== true) return yanit({ hata: "Yetkisiz" }, 403);

  const { to, subject, html } = await req.json().catch(() => ({}));
  if (typeof to !== "string" || !to.includes("@") || !subject || !html) {
    return yanit({ hata: "to, subject ve html gerekli" }, 400);
  }

  const g = await gmailGonder("Anatolia Guides <info@anatoliaguides.com>", to, subject, html);
  if (g !== null) return yanit({ ok: g, kanal: "gmail" }, g ? 200 : 502);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Anatolia Guides <info@anatoliaguides.com>", to: [to], subject, html }),
  });
  return yanit({ ok: res.ok }, res.ok ? 200 : 502);
});
