#!/usr/bin/env python3
"""Yerel lezzet araştırma dosyalarını denetler: python3 yerler/lezzet/kontrol.py"""
import json, pathlib, sys
K = pathlib.Path(__file__).parent
yerler = {y["id"]: y for y in json.loads((K.parent / "yerler.json").read_text(encoding="utf-8"))}
hata, uyari, gor = [], [], {}
ALAN = ["tr", "en", "aciklama_tr", "aciklama_en", "emoji"]
DENIZ = ["midye", "balık", "kalamar", "karides", "ahtapot", "hamsi", "levrek", "çupra", "mussel", "fish"]
for f in sorted((K / "arastirma").glob("*.json")):
    for k in json.loads(f.read_text(encoding="utf-8")):
        i = str(k.get("id")); gor[i] = f.name
        if i not in yerler: hata.append(f"{f.name}: bilinmeyen id {i}"); continue
        if k.get("slug") != yerler[i]["slug"]: hata.append(f"{i}: slug {k.get('slug')} ≠ {yerler[i]['slug']}")
        if k.get("kapsam") not in ("ilce", "il"): hata.append(f"{i}: kapsam")
        ym = k.get("yemekler", [])
        if len(ym) < 3: uyari.append(f"{i} {k.get('slug')}: {len(ym)} yemek")
        for y in ym:
            for a in ALAN:
                if not y.get(a): hata.append(f"{i}: '{y.get('tr')}' alan eksik: {a}")
            if not y.get("kaynak"): hata.append(f"{i}: '{y.get('tr')}' kaynaksız")
            for x in y.get("kaynak", []):
                if not str(x.get("url", "")).startswith("http") or not x.get("ad"): hata.append(f"{i}: '{y.get('tr')}' kaynak bozuk")
            metin = (y.get("tr", "") + " " + y.get("aciklama_tr", "")).lower().replace("balıkesir", "")
            if any(d in metin for d in DENIZ):
                uyari.append(f"{i} {k.get('slug')}: deniz ürünü? '{y.get('tr')}' (kıyıda değilse sil)")
eksik = [f"{i} {y['slug']}" for i, y in yerler.items() if i not in gor]
print(f"{len(gor)}/{len(yerler)} yer · hata {len(hata)} · uyarı {len(uyari)}")
for x in hata: print("HATA", x)
for x in uyari: print("uyarı", x)
if eksik: print("eksik:", ", ".join(eksik))
sys.exit(1 if hata else 0)
