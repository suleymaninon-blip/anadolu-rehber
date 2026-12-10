#!/usr/bin/env python3
"""Gezi planı (walk) denetimi: python3 yerler/gezi_kontrol.py <slug> [<slug> ...]"""
import json, sys, pathlib
R = pathlib.Path(__file__).parent
TYPES = {"sun", "water", "shoes", "access", "time", "ticket"}
KEYS = ["title", "intro", "duration", "distance", "difficulty", "start"]
def check(slug):
    err = []
    ic = json.loads((R / "icerik" / f"{slug}.json").read_text())
    walks = {"tr": ic["tr"].get("walk"), "en": ic["en"].get("walk")}
    mons = {m["id"] for m in ic["tr"]["monuments"]["items"]}
    for l in ["de", "ru", "ja"]:
        p = R / "ceviri" / l / f"{slug}.json"
        walks[l] = json.loads(p.read_text())["content"].get("walk") if p.exists() else None
    ref = walks["tr"]
    if not ref: return [f"{slug}: tr walk yok"]
    for l, w in walks.items():
        if not w: err.append(f"{l}: walk yok"); continue
        for k in KEYS:
            if not isinstance(w.get(k), str) or not w[k].strip(): err.append(f"{l}: {k} boş")
        st, wa = w.get("stops") or [], w.get("warnings") or []
        if not 5 <= len(st) <= 9: err.append(f"{l}: durak sayısı {len(st)} (5–9)")
        if not 2 <= len(wa) <= 4: err.append(f"{l}: uyarı sayısı {len(wa)} (2–4)")
        if len(st) != len(ref.get("stops", [])): err.append(f"{l}: durak sayısı tr ile farklı")
        if len(wa) != len(ref.get("warnings", [])): err.append(f"{l}: uyarı sayısı tr ile farklı")
        for i, s in enumerate(st):
            for k in ["name", "time", "text"]:
                if not isinstance(s.get(k), str) or not s[k].strip(): err.append(f"{l}: durak {i+1} {k} boş")
            m = s.get("monument")
            if m is not None and m not in mons: err.append(f"{l}: durak {i+1} monument '{m}' yok")
            if i < len(ref["stops"]) and m != ref["stops"][i].get("monument"): err.append(f"{l}: durak {i+1} monument tr ile farklı")
        for i, x in enumerate(wa):
            if x.get("type") not in TYPES: err.append(f"{l}: uyarı {i+1} type '{x.get('type')}'")
            if not (x.get("text") or "").strip(): err.append(f"{l}: uyarı {i+1} metin boş")
            if i < len(ref["warnings"]) and x.get("type") != ref["warnings"][i].get("type"): err.append(f"{l}: uyarı {i+1} type tr ile farklı")
        if l != "en" and l != "tr":
            import re
            latin = sum(len(re.findall(r"[A-Za-z]{4,}", s["text"])) for s in st)
            if l in ("ru", "ja") and latin > len(st) * 4: err.append(f"{l}: metinlerde çok fazla Latin harfli kelime, çevrilmemiş olabilir")
    return [f"{slug}: {e}" for e in err]
bad = 0
for s in sys.argv[1:]:
    e = check(s); bad += len(e)
    print("\n".join(e) if e else f"{s}: tamam")
sys.exit(1 if bad else 0)
