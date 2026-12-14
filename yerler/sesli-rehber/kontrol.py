#!/usr/bin/env python3
"""Sesli rehber metin denetimi: python3 yerler/sesli-rehber/kontrol.py <dil> [slug ...]
Uzunluk, kısaltma, parantez/emoji, sıra sayısı rakamı, kapanış satırı. Bilgi doğruluğunu DENETLEMEZ."""
import re, sys, pathlib
KOK = pathlib.Path(__file__).parent / "metin"
ARALIK = {"tr": (1700, 2400), "en": (1700, 2400), "de": (1700, 2500), "ru": (1700, 2500), "ja": (700, 1100)}
KAPANIS = {"tr": "İyi gezmeler.", "en": "Enjoy your visit.", "de": "Viel Freude beim Erkunden.", "ru": "Приятной прогулки.", "ja": "どうぞ、ごゆっくりお楽しみください。"}
YASAK = {
    "tr": [r"\bMÖ\b", r"\bMS\b", r"\bkm\b", r"\byy\b", r"\bvb\b", r"\börn\b", r"\b\d+\.\s*(yüzyıl|binyıl|bin yıl)", r"\b[IVX]+\.\s"],
    "en": [r"\bc\.\s", r"\bkm\b", r"\b\d+(st|nd|rd|th)\b", r"\be\.g\.", r"\bi\.e\."],
    "de": [r"v\.\s?Chr\.", r"n\.\s?Chr\.", r"\bkm\b", r"\bz\.\s?B\.", r"\bca\.\s", r"\b\d+\.\s*(Jahrhundert|Jahrtausend)"],
    "ru": [r"до н\.\s?э\.", r"\bн\.\s?э\.", r"\bкм\b", r"\bв\.\s", r"\bвв\.", r"\bгг?\.\s"],
    "ja": [r"紀元前\d+世紀"],
}
ORTAK = [r"[()\[\]/~%#*•]", r"[\U0001F300-\U0001FAFF☀-➿]"]
def denetle(dil, yol):
    m = yol.read_text(encoding="utf-8").strip()
    s = []
    lo, hi = ARALIK[dil]
    if not lo <= len(m) <= hi: s.append(f"uzunluk {len(m)} ({lo}–{hi})")
    for d in YASAK[dil] + ORTAK:
        x = re.search(d, m)
        if x: s.append(f"yasak: «{x.group(0)}»")
    if m.splitlines()[-1].strip() != KAPANIS[dil]: s.append("kapanış satırı yok")
    if re.match(r"(Hoş geldiniz|Welcome|Willkommen|Добро пожаловать|ようこそ)", m): s.append("kalıp açılış")
    if dil != "ja" and m.count("?") > 2: s.append(f"{m.count('?')} soru cümlesi")
    return s
def main():
    dil = sys.argv[1]; sluglar = sys.argv[2:] or sorted(p.stem for p in (KOK / dil).glob("*.txt"))
    hata = 0
    for sl in sluglar:
        y = KOK / dil / f"{sl}.txt"
        if not y.exists(): print(f"{sl}: dosya yok"); hata += 1; continue
        s = denetle(dil, y)
        print(f"{sl}: " + ("tamam" if not s else "; ".join(s))); hata += bool(s)
    sys.exit(1 if hata else 0)
if __name__ == "__main__": main()
