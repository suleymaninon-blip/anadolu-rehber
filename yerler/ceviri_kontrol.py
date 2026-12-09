"""Çeviri dosyasını denetler: yerler/ceviri/<dil>/<slug>.json

Kullanım: python3 yerler/ceviri_kontrol.py <dil> <slug> [<slug> ...]
Yapı İngilizce içerikle (icerik/<slug>.json -> "en") birebir aynı olmalı;
id, url, href, file gibi alanlar ve sayılar değişmemeli; metinler boş olmamalı ve çevrilmiş olmalı.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
LANGS = ("de", "ru", "ja")
SABIT = {"id", "url", "href", "file", "image", "group", "category", "lat", "lng", "slug"}
SCRIPT = {"ru": re.compile(r"[А-Яа-яЁё]"), "ja": re.compile(r"[぀-ヿ一-鿿]")}


def karsilastir(en, tr, yol, hatalar, metinler):
    if isinstance(en, dict):
        if not isinstance(tr, dict):
            hatalar.append(f"{yol}: nesne bekleniyordu"); return
        eksik = set(en) - set(tr); fazla = set(tr) - set(en)
        if eksik: hatalar.append(f"{yol}: eksik anahtarlar {sorted(eksik)}")
        if fazla: hatalar.append(f"{yol}: fazla anahtarlar {sorted(fazla)}")
        for k in en:
            if k in tr:
                if k in SABIT and en[k] != tr[k] and not (k == "category" and ".sources" in yol):
                    hatalar.append(f"{yol}.{k}: değişmemeli ({en[k]!r} -> {tr[k]!r})")
                else:
                    karsilastir(en[k], tr[k], f"{yol}.{k}", hatalar, metinler)
    elif isinstance(en, list):
        if not isinstance(tr, list) or len(tr) != len(en):
            hatalar.append(f"{yol}: liste uzunluğu {len(en)} olmalı"); return
        for i, (a, b) in enumerate(zip(en, tr)):
            karsilastir(a, b, f"{yol}[{i}]", hatalar, metinler)
    elif isinstance(en, str):
        if not isinstance(tr, str):
            hatalar.append(f"{yol}: metin bekleniyordu"); return
        if en.strip() and not tr.strip():
            hatalar.append(f"{yol}: boş")
        if en.startswith("http"):
            if tr != en: hatalar.append(f"{yol}: bağlantı değişmemeli")
        elif len(en) > 25:
            metinler.append((en, tr))
    else:
        if en != tr:
            hatalar.append(f"{yol}: değer değişmemeli ({en!r} -> {tr!r})")


def denetle(lang, slug):
    hatalar = []
    src = json.loads((HERE / "icerik" / f"{slug}.json").read_text(encoding="utf-8"))
    p = HERE / "ceviri" / lang / f"{slug}.json"
    if not p.exists():
        return [f"dosya yok: {p}"]
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"JSON hatası: {e}"]
    if d.get("lang") != lang or d.get("slug") != slug:
        hatalar.append("lang/slug alanları yanlış")
    metinler = []
    karsilastir(src["en"], d.get("content"), "content", hatalar, metinler)
    ph = src.get("photos") or {}
    dp = d.get("photos") or {}
    if ph.get("hero") and not (dp.get("hero") or "").strip():
        hatalar.append("photos.hero altyazısı eksik")
    if len(dp.get("gallery") or []) != len(ph.get("gallery") or []):
        hatalar.append(f"photos.gallery {len(ph.get('gallery') or [])} altyazı olmalı")
    if set((dp.get("monuments") or {})) != set((ph.get("monuments") or {})):
        hatalar.append(f"photos.monuments anahtarları {sorted(ph.get('monuments') or {})} olmalı")
    ayni = sum(1 for a, b in metinler if a == b)
    if metinler and ayni / len(metinler) > 0.15:
        hatalar.append(f"çevrilmemiş görünen {ayni}/{len(metinler)} metin var")
    if lang in SCRIPT and metinler:
        yazisiz = sum(1 for _, b in metinler if not SCRIPT[lang].search(b))
        if yazisiz / len(metinler) > 0.15:
            hatalar.append(f"{yazisiz}/{len(metinler)} metinde {lang} yazısı yok")
    return hatalar


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in LANGS:
        sys.exit("Kullanım: python3 yerler/ceviri_kontrol.py <de|ru|ja> <slug> [...]")
    kod = 0
    for slug in sys.argv[2:]:
        h = denetle(sys.argv[1], slug)
        if h:
            kod = 1; print(f"✗ {sys.argv[1]}/{slug}"); [print("   -", x) for x in h[:30]]
        else:
            print(f"✓ {sys.argv[1]}/{slug}")
    sys.exit(kod)
