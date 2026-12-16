import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Anatolia Guides — yapay zekâ tur planı ve lezzet rehberi.
// Anahtar kodda DEĞİL: Supabase Edge Function sırrı ANTHROPIC_API_KEY.
// Bu dosya yayındaki işlevin kopyasıdır (16 Aralık 2026, sürüm 12); değiştirirsen panelden/MCP ile yeniden dağıt.
const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY');

// Yalnız bu kaynaklardan gelen tarayıcı isteklerine cevap verilir.
// iOS/Android kabuğu yapılınca onun kaynağı (ör. capacitor://localhost) buraya eklenmeli.
const IZINLI = [
  'https://anatoliaguides.com',
  'https://www.anatoliaguides.com',
  'https://suleymaninon-blip.github.io',
  'http://localhost:8765',
];

const EN_UZUN_ISTEM = 8000;      // karakter
const SAATTE_EN_COK = 30;        // aynı IP'den saatte istek (işlev örneği başına)
const sayac = new Map<string, number[]>();

function basliklar(origin: string) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
}

function cevap(body: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: basliklar(origin) });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') || '';
  const izinli = IZINLI.includes(origin);
  const ac = izinli ? origin : IZINLI[0];

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: izinli ? 204 : 403, headers: basliklar(ac) });
  }
  if (req.method !== 'POST') return cevap({ error: 'Yalnız POST' }, 405, ac);
  if (!izinli) return cevap({ error: 'İzin yok' }, 403, ac);
  if (!ANTHROPIC_API_KEY) return cevap({ error: 'Sunucu ayarı eksik' }, 500, ac);

  // Basit hız sınırı
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'bilinmiyor';
  const simdi = Date.now();
  const liste = (sayac.get(ip) || []).filter(t => simdi - t < 3600_000);
  if (liste.length >= SAATTE_EN_COK) return cevap({ error: 'Çok fazla istek, lütfen biraz sonra tekrar deneyin.' }, 429, ac);
  liste.push(simdi);
  sayac.set(ip, liste);

  try {
    const { prompt } = await req.json();
    if (typeof prompt !== 'string' || !prompt.trim()) return cevap({ error: 'İstem boş' }, 400, ac);
    if (prompt.length > EN_UZUN_ISTEM) return cevap({ error: 'İstem çok uzun' }, 413, ac);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('[tur-planlayici] Anthropic hatası', response.status, JSON.stringify(data).slice(0, 300));
      return cevap({ error: 'Plan oluşturulamadı' }, 502, ac);
    }
    const metin = data.content?.[0]?.text || 'Plan oluşturulamadı.';
    return cevap({ plan: metin }, 200, ac);
  } catch (e) {
    console.error('[tur-planlayici] Hata', String(e));
    return cevap({ error: 'Sunucu hatası' }, 500, ac);
  }
});
