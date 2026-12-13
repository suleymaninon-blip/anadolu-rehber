// Yeni kayıt bildirimi: sitede ya da uygulamada yeni bir rehber başvurusu, iletişim talebi,
// ziyaretçi fotoğrafı veya yorum eklenince info@anatoliaguides.com adresine kısa bir e-posta atar.
//
// Veritabanındaki tetikleyici (supabase/yeni_kayit_bildirim.sql) bu işleve yalnızca
// { tablo, id } gönderir. İşlev kaydı kendisi okur ve yalnızca son 5 dakikada eklenmiş
// kayıtlar için e-posta atar; bu yüzden ayrı bir gizli anahtar gerekmez. Dışarıdan biri
// çağırsa bile yalnızca gerçekten yeni eklenmiş bir kayıt için bildirim tetikleyebilir.
//
// Gerekli gizli değişkenler: GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN
// (yoksa geçici olarak RESEND_API_KEY ile Resend kullanılır).
// SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY Supabase tarafından otomatik verilir.
// Panelde "Verify JWT" KAPALI olmalı.

const ALICI = "info@anatoliaguides.com";
const PANEL = "https://anatoliaguides.com/admin-panel.html";
const TABLOLAR: Record<string, { sayfa: string; ad: string }> = {
  rehberler: { sayfa: "rehberler", ad: "Yeni rehber başvurusu" },
  rezervasyonlar: { sayfa: "talepler", ad: "Yeni iletişim talebi" },
  kullanici_fotograflar: { sayfa: "fotolar", ad: "Yeni ziyaretçi fotoğrafı" },
  yorumlar: { sayfa: "yorumlar", ad: "Yeni ören yeri yorumu" },
  rehber_yorumlar: { sayfa: "rehberyorum", ad: "Yeni rehber yorumu" },
};

const yanit = (govde: unknown, durum = 200) =>
  new Response(JSON.stringify(govde), { status: durum, headers: { "Content-Type": "application/json" } });

const kacir = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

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

let YERLER: Record<string, string> | null = null;
async function yerAdi(id: unknown): Promise<string> {
  if (id == null) return "";
  if (!YERLER) {
    YERLER = {};
    try {
      const t = await (await fetch("https://anatoliaguides.com/sites-data.js")).text();
      const bas = t.indexOf("["), son = t.indexOf("\n];", bas); // dosyada ikinci bir dizi (foto künyeleri) da var
      const liste = JSON.parse(t.slice(bas, son + 2));
      for (const y of liste) YERLER[String(y.id)] = y.name_tr || y.name_en || String(y.id);
    } catch (_) { /* ad bulunamazsa numara yazılır */ }
  }
  return YERLER[String(id)] || `#${id}`;
}

function satir(k: string, v: unknown) {
  if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "";
  const d = Array.isArray(v) ? v.join(", ") : v;
  return `<tr><td style="padding:5px 12px 5px 0;color:#8E8B83;font-size:13px;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:5px 0;font-size:14px">${kacir(d)}</td></tr>`;
}

// Veri azaltma (KVKK m. 4/2-ç): e-posta yalnızca "panelde yeni kayıt var" demek için gider.
// Ad soyad, iletişim bilgisi, ruhsat/oda numarası, not ve yorum metni e-postaya YAZILMAZ;
// bunlar yalnızca panelde görülür. Buraya kişisel veri ekleme.
async function icerik(tablo: string, r: Record<string, any>): Promise<{ konu: string; tablo: string }> {
  const yer = await yerAdi(r.oren_yeri_id);
  switch (tablo) {
    case "rehberler":
      return {
        konu: `Yeni rehber başvurusu${r.sehir ? " — " + r.sehir : ""}`,
        tablo: satir("Şehir", r.sehir) + satir("Diller", r.diller) +
          satir("Deneyim", r.deneyim_yil ? `${r.deneyim_yil} yıl` : "") + satir("Kaynak", r.kaynak),
      };
    case "rezervasyonlar":
      return {
        konu: `Yeni iletişim talebi: ${yer}${r.tur_tarihi ? " · " + r.tur_tarihi : ""}`,
        tablo: satir("Ören yeri", yer) + satir("İstenen tarih", r.tur_tarihi) +
          satir("Kişi sayısı", r.kisi_sayisi) + satir("Dil", r.dil) + satir("Kaynak", r.kaynak),
      };
    case "kullanici_fotograflar":
      return {
        konu: `Yeni ziyaretçi fotoğrafı: ${yer}`,
        tablo: satir("Ören yeri", yer) + satir("Kaynak", r.kaynak),
      };
    case "yorumlar":
      return {
        konu: `Yeni yorum: ${yer}${r.puan ? " · " + "★".repeat(Number(r.puan) || 0) : ""}`,
        tablo: satir("Ören yeri", yer) + satir("Puan", r.puan) + satir("Kaynak", r.kaynak),
      };
    default:
      return {
        konu: `Yeni rehber yorumu${r.puan ? " · " + "★".repeat(Number(r.puan) || 0) : ""}`,
        tablo: satir("Puan", r.puan),
      };
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return yanit({ hata: "Yalnız POST" }, 405);
  const { tablo, id } = await req.json().catch(() => ({}));
  const t = TABLOLAR[tablo as string];
  if (!t || id == null) return yanit({ hata: "tablo ve id gerekli" }, 400);

  // Kaydı yetkili anahtarla oku (anahtar Supabase içinde kalır, dışarı çıkmaz).
  const url = Deno.env.get("SUPABASE_URL")!, anahtar = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/${tablo}?id=eq.${encodeURIComponent(String(id))}&select=*`, {
    headers: { apikey: anahtar, Authorization: `Bearer ${anahtar}` },
  });
  const kayit = r.ok ? (await r.json())[0] : null;
  if (!kayit) return yanit({ hata: "Kayıt yok" }, 404);

  // Yalnız yeni kayıtlar: eski bir kayıt için tekrar tekrar bildirim tetiklenemez.
  const yas = Date.now() - new Date(kayit.olusturma_tarihi).getTime();
  if (!(yas >= 0 && yas < 5 * 60 * 1000)) return yanit({ atlandi: "eski kayıt" });

  const { konu, tablo: satirlar } = await icerik(tablo, kayit);
  const html = `<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#F6F2EA;color:#2B2722">
    <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#87652C;margin:0 0 6px">Anatolia Guides · Yönetim paneli</p>
    <h2 style="font-family:Georgia,serif;font-weight:normal;font-size:22px;margin:0 0 16px">${kacir(t.ad)}</h2>
    <div style="background:#fff;border:1px solid #E8E1D4;border-radius:8px;padding:16px 20px"><table style="border-collapse:collapse;width:100%">${satirlar}</table></div>
    <p style="margin:20px 0 0"><a href="${PANEL}#${t.sayfa}" style="background:#87652C;color:#fff;padding:11px 24px;border-radius:6px;text-decoration:none;font-size:14px;display:inline-block">Panelde aç</a></p>
    <p style="font-size:11px;color:#8E8B83;margin:20px 0 0">Bu e-posta sitedeki yeni bir kayıt üzerine otomatik gönderildi. Kişisel bilgiler e-postaya yazılmaz; ayrıntılar, onay ve yanıt paneldedir.</p></div>`;

  const g = await gmailGonder("Anatolia Guides Panel <info@anatoliaguides.com>", ALICI, konu, html);
  if (g !== null) return yanit({ ok: g, kanal: "gmail" }, g ? 200 : 502);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Anatolia Guides Panel <info@anatoliaguides.com>", to: [ALICI], subject: konu, html }),
  });
  return yanit({ ok: res.ok }, res.ok ? 200 : 502);
});
