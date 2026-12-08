"""Ören yeri sayfalarını derler.

Kullanım: python3 yerler/derle.py   (deponun kök klasöründen; çıktı deponun köküne yazılır)
  icerik/<slug>.json  -> <çıktı>/<slug>/index.html (TR) ve <çıktı>/en/<slug>/index.html (EN)
"""
import json, math, pathlib, sys, urllib.parse
from jinja2 import Environment, FileSystemLoader, select_autoescape

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent
BASE = "https://anatoliaguides.com"
# Sayfalar onaylanıp yayına açılana kadar arama motorlarına kapalı tutulur
YAYINDA = False  # ön izleme kilidi açıkken arama motorlarına kapalı
# Onaylı rehber olana kadar yer sayfalarındaki kutu rehber başvurusuna yönlendirir
REHBER_VAR = False
CLD = "https://res.cloudinary.com/dsnmabr1p/image/upload/f_auto,q_auto,w_{w}/{k}"

UI = {
    "tr": dict(menu="Menüyü aç", explore="Keşfet", visitInfo="Ziyaret Bilgileri", history="TARİHÇE", all="Tümü",
               monuments="ÖNE ÇIKAN YAPILAR", more="Ayrıntılar", legend="EFSANE", people="ÜNLÜ KİŞİLER",
               sources="KAYNAKLAR", sourcesTitle="Akademik yayınlar ve temel eserler", openSource="Kaynağa git",
               visitGuide="ZİYARET REHBERİ", address="Adres", hours="Açılış saatleri", fee="Giriş ücreti",
               facilities="Olanaklar ve süre", checkNote="Saat ve ücretler değişebilir; gitmeden önce resmî müze sitesinden kontrol edin.",
               directions="Yol tarifi al", distances="Yaklaşık mesafeler (araçla)", **{"from": "Nereden"}, distance="Mesafe", time="Süre",
               transport="Toplu taşıma", tips="İpuçları", faqShort="SSS", faq="Sık Sorulan Sorular",
               nearby="Yakındaki ören yerleri", footerDesc="Anadolu'nun ören yerlerini tanıtan bağımsız rehber.",
               footerNote="Tarihler ve ölçüler genel kabul gören kaynaklara dayanır.", credits="Fotoğraf künyeleri", guideTitle="Rehberle gezin", guideText="Bu yer için sertifikalı bir yerel rehber ayırtın ya da yeri uygulamada harita ve efsaneleriyle açın.", guideBtn="Rehber bul", guideSoonTitle="Rehber ağımız kuruluyor", guideSoonText="Sertifikalı rehber rezervasyonu çok yakında. Bu bölgede rehberlik yapıyorsanız başvurun; bu arada yeri uygulamada harita ve efsaneleriyle açabilirsiniz.", guideApplyBtn="Rehber olarak başvur", appBtn="Uygulamada aç", enlarge="Fotoğrafı büyüt", close="Kapat", prev="Önceki fotoğraf", next="Sonraki fotoğraf",
               nav=[("story", "Tanıtım"), ("history", "Tarihçe"), ("monuments", "Yapılar"), ("sources", "Kaynaklar"), ("visit", "Ziyaret"), ("faq", "SSS")]),
    "en": dict(menu="Open menu", explore="Explore", visitInfo="Visitor Info", history="HISTORY", all="All",
               monuments="KEY MONUMENTS", more="Read more", legend="LEGEND", people="FAMOUS PEOPLE",
               sources="SOURCES", sourcesTitle="Academic publications & key works", openSource="Open source",
               visitGuide="VISITOR GUIDE", address="Address", hours="Opening hours", fee="Admission",
               facilities="Facilities & time needed", checkNote="Hours and prices can change; check the official museum website before you go.",
               directions="Get directions", distances="Approximate distances (by car)", **{"from": "From"}, distance="Distance", time="Time",
               transport="Public transport", tips="Tips", faqShort="FAQ", faq="Frequently Asked Questions",
               nearby="Nearby ancient sites", footerDesc="An independent guide to the ancient sites of Anatolia.",
               footerNote="Dates and measurements are based on generally accepted sources.", credits="Photo credits", guideTitle="Visit with a guide", guideText="Book a certified local guide for this site, or open it in the app with its map and legends.", guideBtn="Find a guide", guideSoonTitle="Our guide network is opening", guideSoonText="Booking certified guides is coming soon. If you guide in this region, apply now; meanwhile, open the site in the app with its map and legends.", guideApplyBtn="Apply as a guide", appBtn="Open in the app", enlarge="Enlarge photo", close="Close", prev="Previous photo", next="Next photo",
               nav=[("story", "About"), ("history", "History"), ("monuments", "Monuments"), ("sources", "Sources"), ("visit", "Visit"), ("faq", "FAQ")]),
}

def commons(photo, w):
    return "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(photo["file"].replace(" ", "_")) + f"?width={w}"

def km(a, b):
    r = 6371; p1, p2 = math.radians(a[0]), math.radians(b[0]); dp = p2 - p1; dl = math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))

def page_path(lang, slug):
    return f"/{slug}/" if lang == "tr" else f"/en/{slug}/"

def main():
    env = Environment(loader=FileSystemLoader(HERE), autoescape=select_autoescape(["html"]))
    tpl = env.get_template("sablon.html")
    sites = json.loads((HERE / "yerler.json").read_text(encoding="utf-8"))
    seeds = {s["slug"]: json.loads((HERE / "tohum" / f"{s['slug']}.json").read_text(encoding="utf-8")) for s in sites}
    built = sorted(p.stem for p in (HERE / "icerik").glob("*.json"))
    errors = 0
    for slug in built:
        data = json.loads((HERE / "icerik" / f"{slug}.json").read_text(encoding="utf-8"))
        seed = seeds[slug]
        keys = [g.rsplit("/", 1)[1] for g in seed.get("galeri", [])]
        gallery = [CLD.format(w=1600, k=k) for k in keys] or ([seed["foto"]] if seed.get("foto") else [])
        gallery_sm = [CLD.format(w=800, k=k) for k in keys] or gallery
        coords = seed.get("koordinat")
        photos = {u["isim"]: u.get("foto") for u in seed.get("unluler", [])}
        for lang in ("tr", "en"):
            c = data[lang]
            for p in c.get("people") or []:
                p["photo"] = photos.get(p["name"])
            nearby = []
            if coords:
                for o in built:
                    if o == slug or not seeds[o].get("koordinat"):
                        continue
                    d = km(coords, seeds[o]["koordinat"])
                    if d <= 250:
                        od = json.loads((HERE / "icerik" / f"{o}.json").read_text(encoding="utf-8"))[lang]
                        ok = [g.rsplit("/", 1)[1] for g in seeds[o].get("galeri", [])]
                        nearby.append(dict(name=od["name"], city=seeds[o]["sehir"], km=round(d), href=page_path(lang, o),
                                           img=CLD.format(w=600, k=ok[0]) if ok else seeds[o].get("foto")))
                nearby = sorted(nearby, key=lambda n: n["km"])[:4]
            ph = data.get("photos") or {}
            credits = []
            def credit(x):
                credits.append(dict(alt=x.get(lang) or c["name"], author=x.get("author", ""), license=x.get("license", ""),
                                    licenseUrl=x.get("licenseUrl", ""), page="https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(x["file"].replace(" ", "_"))))
            if ph.get("hero"):
                hero = commons(ph["hero"], 1920); og = commons(ph["hero"], 1200); credit(ph["hero"])
            else:
                hero = gallery[0] if gallery else ""; og = CLD.format(w=1200, k=keys[0]) if keys else hero
            if ph.get("gallery"):
                side = [dict(url=commons(g, 800), full=commons(g, 1920), alt=g.get(lang, "")) for g in ph["gallery"][:2]]
                for g in ph["gallery"][:2]: credit(g)
            else:
                side = [dict(url=g, full=g, alt="") for g in gallery[1:3]]
            mon = {}
            for mid, x in (ph.get("monuments") or {}).items():
                mon[mid] = dict(sm=commons(x, 800), full=commons(x, 1920)); credit(x)
            if not ph:
                mon = {m["id"]: dict(sm=gallery_sm[m["image"]], full=gallery[m["image"]]) for m in c["monuments"]["items"] if m.get("image") is not None and m["image"] < len(gallery_sm)}
            url = BASE + page_path(lang, slug)
            jsonld = {"@context": "https://schema.org", "@graph": [
                {"@type": "TouristAttraction", "name": c["name"], "description": c["seoDescription"], "url": url,
                 "image": og or None, "inLanguage": lang,
                 "address": {"@type": "PostalAddress", "addressLocality": seed["sehir"], "addressCountry": "TR"},
                 **({"geo": {"@type": "GeoCoordinates", "latitude": coords[0], "longitude": coords[1]}} if coords else {})},
                {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in c["faq"]]},
            ]}
            ui = UI[lang]
            html = tpl.render(rehber_var=REHBER_VAR, site_id=data["id"], noindex=not YAYINDA, lang=lang, c=c, ui=ui, nav=ui["nav"], url=url, url_tr=BASE + page_path("tr", slug),
                              url_en=BASE + page_path("en", slug), path_tr=page_path("tr", slug), path_en=page_path("en", slug),
                              og_image=og, hero=hero, side_photos=side, mon_photos=mon, credits=credits, coords=coords,
                              unesco=data.get("unesco", seed.get("unesco")), nearby=nearby, home=BASE + ("/" if lang == "tr" else "/?lang=en"),
                              jsonld=json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/"))
            out = OUT / page_path(lang, slug).strip("/") / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(html, encoding="utf-8")
        print("yazıldı:", slug)
    return errors

def sitemap():
    built = sorted(p.stem for p in (HERE / "icerik").glob("*.json"))
    rows = [f"<url><loc>{BASE}/</loc></url>"]
    for slug in built:
        for lang in ("tr", "en"):
            alt = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{BASE}{page_path(l, slug)}"/>' for l in ("tr", "en"))
            rows.append(f"<url><loc>{BASE}{page_path(lang, slug)}</loc>{alt}</url>")
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8")
    print("sitemap.xml:", len(rows), "adres")

if __name__ == "__main__":
    rc = main()
    if YAYINDA:
        sitemap()
    import subprocess
    subprocess.run(["node", str(HERE / "anasayfa.js")], check=True)
    sys.exit(rc)
