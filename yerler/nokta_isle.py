#!/usr/bin/env python3
"""Sahadan gelen nokta kayıtlarını işler (/nokta/ sayfasının "Gönder" dosyası).

  python3 yerler/nokta_isle.py noktalar-....json            # yalnızca rapor
  python3 yerler/nokta_isle.py noktalar-....json --yaz      # icerik/<slug>.json → walkGeo'ya yazar

Aynı noktanın birden fazla kaydı hassasiyetle ağırlıklı ortalanır (1/acc²). ±10 m'den kötü kayıtlar
yalnızca daha iyisi yoksa kullanılır ve raporda işaretlenir. Duraklar walkGeo.stops / start'a,
sayfadaki yapılar walkGeo.monuments{id: [lat,lng]}'e, listede olmayanlar walkGeo.custom'a yazılır.
"""
import json, math, sys, pathlib
from collections import defaultdict

R = pathlib.Path(__file__).parent

def mesafe(a, b):
    r = math.pi / 180
    x = math.sin((b[0]-a[0])*r/2)**2 + math.cos(a[0]*r)*math.cos(b[0]*r)*math.sin((b[1]-a[1])*r/2)**2
    return 2 * 6371000 * math.asin(math.sqrt(x))

def anahtar(p):
    if p["kind"] == "stop": return ("stop", p["index"])
    if p["kind"] == "start": return ("start", None)
    if p["kind"] == "monument": return ("monument", p["monument"])
    return ("custom", p["name"].strip().lower())

def main():
    if len(sys.argv) < 2: print(__doc__); return 1
    paket = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    yaz = "--yaz" in sys.argv
    gruplar = defaultdict(lambda: defaultdict(list))
    for p in paket["points"]:
        gruplar[p["slug"]][anahtar(p)].append(p)
    for slug, g in gruplar.items():
        f = R / "icerik" / f"{slug}.json"
        if not f.exists(): print(f"! {slug}: içerik dosyası yok, atlandı"); continue
        raw = f.read_text(encoding="utf-8"); d = json.loads(raw)
        stops = (d["tr"].get("walk") or {}).get("stops", [])
        geo = d.setdefault("walkGeo", {})
        geo.setdefault("stops", [None] * len(stops))
        while len(geo["stops"]) < len(stops): geo["stops"].append(None)
        print(f"\n== {slug} ({len(stops)} durak)")
        for (kind, ref), kayitlar in sorted(g.items(), key=lambda x: (x[0][0], str(x[0][1]))):
            iyi = [k for k in kayitlar if k["acc"] <= 10] or kayitlar
            w = [1 / max(k["acc"], 1) ** 2 for k in iyi]
            lat = sum(k["lat"] * x for k, x in zip(iyi, w)) / sum(w)
            lng = sum(k["lng"] * x for k, x in zip(iyi, w)) / sum(w)
            p = [round(lat, 7), round(lng, 7)]
            acc = round(1 / math.sqrt(sum(w)), 1)
            yay = max((mesafe(p, [k["lat"], k["lng"]]) for k in iyi), default=0)
            eski = geo.get("start") if kind == "start" else (geo["stops"][ref] if kind == "stop" and ref < len(geo["stops"]) else (geo.get("monuments", {}).get(ref) if kind == "monument" else None))
            fark = f" · eskisinden {mesafe(p, eski):.0f} m" if eski else ""
            uyari = " ⚠ hassasiyet zayıf" if all(k["acc"] > 10 for k in kayitlar) else ""
            uyari += f" ⚠ kayıtlar arası {yay:.0f} m" if len(iyi) > 1 and yay > 15 else ""
            print(f"  {kind:8} {kayitlar[0]['name'][:45]:45} {p} ±{acc} m ({len(iyi)}/{len(kayitlar)} kayıt){fark}{uyari}")
            if not yaz: continue
            if kind == "start": geo["start"] = p
            elif kind == "stop" and ref < len(stops): geo["stops"][ref] = p
            elif kind == "monument": geo.setdefault("monuments", {})[ref] = p
            else:
                geo.setdefault("custom", [])
                geo["custom"] = [c for c in geo["custom"] if c["name"].strip().lower() != ref] + [{"name": kayitlar[0]["name"], "geo": p}]
        if yaz:
            geo["note"] = (geo.get("note", "") + f" Saha kaydı {paket.get('sent', '')[:10]} ile güncellendi.").strip()
            if any(s is None for s in geo["stops"]): print("  ! bazı durakların koordinatı hâlâ yok; harita yalnızca hepsi doluysa çizilir")
            f.write_text(json.dumps(d, ensure_ascii=False, indent=2) + ("\n" if raw.endswith("\n") else ""), encoding="utf-8")
            print(f"  → {f.name} güncellendi")
    return 0

sys.exit(main())
