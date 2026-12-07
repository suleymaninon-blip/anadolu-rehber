"""İçerik dosyalarındaki doğrulanmış Türkçe efsaneleri uygulamanın EFSANELER verisine yazar.
Kullanım: python3 yerler/efsane_esitle.py <dosya.html|veri.js> [...]"""
import glob, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
for path in sys.argv[1:]:
    s = open(path, encoding="utf-8").read(); i = s.index("const EFSANELER = {"); n = 0
    for f in sorted(glob.glob(str(HERE / "icerik" / "*.json"))):
        d = json.load(open(f, encoding="utf-8")); lg = d["tr"].get("legend")
        if not lg: continue
        m = re.compile(r"\n'" + re.escape(d["id"]) + r"': \{ baslik: '((?:[^'\\]|\\.)*)', icerik: `([^`]*)` \},").search(s, i)
        if not m: print("bulunamadı:", d["slug"]); continue
        t = lg["title"].replace("\\", "\\\\").replace("'", "\\'")
        x = lg["text"].replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
        new = f"\n'{d['id']}': {{ baslik: '{t}', icerik: `{x}` }},"
        if m.group(0) != new: s = s[:m.start()] + new + s[m.end():]; n += 1
    open(path, "w", encoding="utf-8").write(s); print(path, n, "efsane güncellendi")
