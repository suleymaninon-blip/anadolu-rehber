# Ajanların ortak kuralları

Bu klasör, zamanlanmış görev olarak çalışan üç ajanın talimatlarıdır: `SOSYAL.md`, `BUYUME.md`, `GUNCELLEME.md`.
E-posta takibi ve sabah özeti bu ajanlarda DEĞİL; sahibi onları ayrı yürütüyor ("Sabah e-posta özeti" görevi ve Claude Duet). info@ kutusuna dokunma.

1. **Dil:** Sahibi (Süleyman) Türkçe yazar ve yazılımcı değildir. Ona her şeyi sade Türkçe, kısa yaz. Teknik terim, dosya yolu, komut gösterme.
2. **Onaysız dışarıya hiçbir şey çıkmaz.** Paylaşım, siteye yayın (main'e push), e-posta, reklam harcaması: hepsi sahibinin bu oturumda yazdığı açık bir "onaylıyorum / paylaş / yayınla" cevabından sonra. Onay gelmeden oturum biterse hiçbir şey yayınlanmaz; bu normaldir.
3. **Önce hazırla, sonra sor:** İşi tamamen hazırla, sahibine SendUserMessage ile tek mesajda göster ve sonunda tek bir soru sor (ör. "Paylaşayım mı?"). Hazırladığın görseli/dosyayı SendUserFile ile gönder.
4. **Bildirim:** Hazırlık bitince bir kez PushNotification gönder ("Bugünkü gönderi hazır: Afrodisyas — onayınızı bekliyor" gibi). Başka bildirim gönderme.
5. **Uydurma yok.** Bilgi yalnız sitenin içerik dosyalarından (`yerler/icerik/<slug>.json`, `yerler/ceviri/...`) ya da açıp okuduğun resmî kaynaklardan gelir. Emin olmadığın şeyi yazma.
6. **Depo:** anadolu-rehber deposu. Önce `CLAUDE.md`'yi oku. Siteye yayın yalnız `GUNCELLEME.md`'deki akışla olur. Kayıt dosyalarını (`ajanlar/*.json`, `ajanlar/*.md`) güncellemek için commit + push serbesttir; yalnız bu klasördeki dosyalar. Push'tan önce `git pull --rebase` yap; başka bir oturum aynı anda çalışıyor olabilir.
7. **Gizli bilgi yok.** Şifre, anahtar isteme; sohbete yazdırma. Bir bağlantı eksikse (Supermetrics, Picsart girişi) sahibine hangi bağlantının eksik olduğunu ve nereden bağlanacağını söyle.
8. **Commit imzası:** `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`; mesajın sonuna `Co-Authored-By: Claude <noreply@anthropic.com>`.
