"""İçerik dosyasını şemaya göre denetler. Kullanım: python3 yerler/kontrol.py <slug> [<slug> ...]"""
import json, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent

def check(slug):
    errs = []
    p = HERE / "icerik" / f"{slug}.json"
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except Exception as e:
        return [f"okunamadı: {e}"]
    if d.get("slug") != slug: errs.append("slug alanı dosya adıyla aynı değil")
    for lang in ("tr", "en"):
        c = d.get(lang)
        if not isinstance(c, dict): errs.append(f"{lang} yok"); continue
        for k in ["seoTitle", "seoDescription", "name", "heroEyebrow", "heroTagline", "heroIntro", "stats", "story", "timeline", "monuments", "feature", "sources", "visit", "faq"]:
            if not c.get(k): errs.append(f"{lang}.{k} eksik")
        if errs: continue
        if len(c["stats"]) != 4: errs.append(f"{lang}.stats 4 olmalı")
        if len(c["story"].get("paragraphs", [])) < 2: errs.append(f"{lang}.story.paragraphs az")
        tl = c["timeline"]; gids = {g["id"] for g in tl.get("groups", [])}
        if not 4 <= len(tl.get("items", [])) <= 8: errs.append(f"{lang}.timeline.items 5–7 olmalı")
        for t in tl.get("items", []):
            if t.get("group") not in gids: errs.append(f"{lang}.timeline: '{t.get('title')}' grubu tanımsız")
            for k in ("period", "title", "desc"):
                if not t.get(k): errs.append(f"{lang}.timeline öğesinde {k} eksik")
        mo = c["monuments"]; cids = {g["id"] for g in mo.get("categories", [])}
        if not 3 <= len(mo.get("items", [])) <= 7: errs.append(f"{lang}.monuments.items 4–6 olmalı")
        for m in mo.get("items", []):
            if m.get("category") not in cids: errs.append(f"{lang}.monuments: '{m.get('title')}' kategorisi tanımsız")
            for k in ("id", "tag", "title", "meta", "short", "detail"):
                if not m.get(k): errs.append(f"{lang}.monuments öğesinde {k} eksik")
        if len(c["feature"].get("highlights", [])) != 3: errs.append(f"{lang}.feature.highlights 3 olmalı")
        src = c["sources"].get("items", [])
        if not 3 <= len(src) <= 7: errs.append(f"{lang}.sources 4–6 olmalı")
        for s in src:
            if not str(s.get("url", "")).startswith("http"): errs.append(f"{lang}.sources: '{s.get('title')}' url geçersiz")
        v = c["visit"]
        for k in ("title", "intro", "address", "hours", "fee", "facilities", "distances", "routes", "transport", "tips"):
            if not v.get(k): errs.append(f"{lang}.visit.{k} eksik")
        if not 4 <= len(c["faq"]) <= 7: errs.append(f"{lang}.faq 5–6 olmalı")
        if len(c["seoDescription"]) > 170: errs.append(f"{lang}.seoDescription çok uzun ({len(c['seoDescription'])})")
    if not errs:
        tr, en = d["tr"], d["en"]
        for path in (("timeline", "items"), ("monuments", "items"), ("sources", "items"), ("faq",), ("stats",), ("feature", "highlights"), ("visit", "distances")):
            a, b = tr, en
            for k in path: a, b = a[k], b[k]
            if len(a) != len(b): errs.append(f"tr/en sayı farkı: {'.'.join(path)}")
        if [m["id"] for m in tr["monuments"]["items"]] != [m["id"] for m in en["monuments"]["items"]]: errs.append("tr/en monuments id'leri farklı")
        if bool(tr.get("legend")) != bool(en.get("legend")): errs.append("legend yalnızca bir dilde var")
        if len(tr.get("people") or []) != len(en.get("people") or []): errs.append("tr/en people sayısı farklı")
    ph = d.get("photos")
    if not ph or not ph.get("hero"): errs.append("photos.hero eksik")
    else:
        mids = {m["id"] for m in d["tr"]["monuments"]["items"]} if "tr" in d and "monuments" in d["tr"] else set()
        allp = [ph["hero"]] + ph.get("gallery", []) + list((ph.get("monuments") or {}).values())
        for x in allp:
            for k in ("file", "author", "license", "licenseUrl", "tr", "en"):
                if not x.get(k): errs.append(f"fotoğraf '{x.get('file')}': {k} eksik")
            if x.get("file", "").lower().startswith("file:"): errs.append(f"fotoğraf '{x['file']}': 'File:' öneki olmamalı")
            lic = x.get("license", "").upper()
            if "NC" in lic or "ND" in lic: errs.append(f"fotoğraf '{x.get('file')}': lisans uygun değil ({lic})")
        for mid in (ph.get("monuments") or {}):
            if mid not in mids: errs.append(f"photos.monuments: '{mid}' diye bir yapı yok")
    return errs

if __name__ == "__main__":
    bad = 0
    for slug in sys.argv[1:]:
        e = check(slug)
        print(("✓ " if not e else "✗ ") + slug + ("" if not e else "\n  - " + "\n  - ".join(e)))
        bad += bool(e)
    sys.exit(1 if bad else 0)
