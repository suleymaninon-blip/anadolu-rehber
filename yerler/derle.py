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
YAYINDA = True  # site 12 Aralık 2026 akşamı yayına açıldı
# Onaylı rehber olana kadar yer sayfalarındaki kutu rehber başvurusuna yönlendirir
REHBER_VAR = False
# Mobil uygulama yayına girene kadar yer sayfalarında "Uygulamada aç" yerine tıklanmayan "Uygulama yakında" görünür.
UYGULAMA_VAR = False
# Ziyaretçi fotoğrafı yükleme (13 Aralık 2026'da KVKK yurt dışı aktarım netleşene kadar kapatıldı).
# True yapınca form ve "Fotoğrafını paylaş" düğmesi geri gelir; onaylı fotoğraflar her iki durumda da görünür.
ZF_ACIK = False
ZF_SOON = {'tr': 'Fotoğraf paylaşımı çok yakında açılacak.', 'en': 'Photo sharing opens soon.', 'de': 'Das Teilen von Fotos ist bald möglich.', 'ru': 'Возможность делиться фото скоро появится.', 'ja': '写真の投稿はまもなく開始します。'}
CLD = "https://res.cloudinary.com/dsnmabr1p/image/upload/f_auto,q_auto,w_{w}/{k}"

UI = {
    "tr": dict(home="Ana sayfa", menu="Menüyü aç", explore="Keşfet", visitInfo="Ziyaret Bilgileri", history="TARİHÇE", all="Tümü",
               monuments="ÖNE ÇIKAN YAPILAR", more="Ayrıntılar", legend="EFSANE", people="ÜNLÜ KİŞİLER",
               sources="KAYNAKLAR", sourcesTitle="Akademik yayınlar ve temel eserler", openSource="Kaynağa git",
               visitGuide="ZİYARET REHBERİ", address="Adres", hours="Açılış saatleri", fee="Giriş ücreti",
               facilities="Olanaklar ve süre", checkNote="Saat ve ücretler değişebilir; gitmeden önce resmî müze sitesinden kontrol edin.",
               directions="Yol tarifi al", distances="Yaklaşık mesafeler (araçla)", **{"from": "Nereden"}, distance="Mesafe", time="Süre",
               transport="Toplu taşıma", tips="İpuçları", faqShort="SSS", faq="Sık Sorulan Sorular",
               nearby="Yakındaki ören yerleri", footerDesc="Anadolu'nun ören yerlerini tanıtan bağımsız rehber.",
               footerNote="Tarihler ve ölçüler genel kabul gören kaynaklara dayanır.", credits="Fotoğraf künyeleri", guideTitle="Rehberle gezin", guideText="Bu yer için sertifikalı bir yerel rehberle doğrudan iletişime geçin ya da yeri uygulamada harita ve efsaneleriyle açın.", guideBtn="Rehber bul", guideSoonTitle="Rehber ağımız kuruluyor", guideSoonText="Sertifikalı rehberlerle doğrudan iletişim çok yakında. Bu bölgede rehberlik yapıyorsanız başvurun.", guideApplyBtn="Rehber olarak başvur", appBtn="Uygulamada aç", appSoon="Uygulama yakında", enlarge="Fotoğrafı büyüt", close="Kapat", prev="Önceki fotoğraf", next="Sonraki fotoğraf",
               nav=[("story", "Tanıtım"), ("history", "Tarihçe"), ("monuments", "Yapılar"), ("walk", "__WALK__"), ("sources", "Kaynaklar"), ("visit", "Ziyaret"), ("faq", "SSS")]),
    "en": dict(home="Home", menu="Open menu", explore="Explore", visitInfo="Visitor Info", history="HISTORY", all="All",
               monuments="KEY MONUMENTS", more="Read more", legend="LEGEND", people="FAMOUS PEOPLE",
               sources="SOURCES", sourcesTitle="Academic publications & key works", openSource="Open source",
               visitGuide="VISITOR GUIDE", address="Address", hours="Opening hours", fee="Admission",
               facilities="Facilities & time needed", checkNote="Hours and prices can change; check the official museum website before you go.",
               directions="Get directions", distances="Approximate distances (by car)", **{"from": "From"}, distance="Distance", time="Time",
               transport="Public transport", tips="Tips", faqShort="FAQ", faq="Frequently Asked Questions",
               nearby="Nearby ancient sites", footerDesc="An independent guide to the ancient sites of Anatolia.",
               footerNote="Dates and measurements are based on generally accepted sources.", credits="Photo credits", guideTitle="Visit with a guide", guideText="Contact a certified local guide for this site directly, or open it in the app with its map and legends.", guideBtn="Find a guide", guideSoonTitle="Our guide network is opening", guideSoonText="Contacting certified guides directly is coming soon. If you guide in this region, apply now.", guideApplyBtn="Apply as a guide", appBtn="Open in the app", appSoon="App coming soon", enlarge="Enlarge photo", close="Close", prev="Previous photo", next="Next photo",
               nav=[("story", "About"), ("history", "History"), ("monuments", "Monuments"), ("walk", "__WALK__"), ("sources", "Sources"), ("visit", "Visit"), ("faq", "FAQ")]),
}

WALK_UI = {'tr': {'walkNav': 'Gezi planı', 'walkEyebrow': 'ÖREN YERİNDE GEZİ PLANI', 'wDuration': 'Süre', 'wDistance': 'Yürüyüş', 'wDifficulty': 'Zorluk', 'wStart': 'Başlangıç', 'wBefore': 'Yola çıkmadan', 'wSee': 'Yapıyı gör', 'wStops': 'durak'}, 'en': {'walkNav': 'Walk', 'walkEyebrow': 'WALKING THE SITE', 'wDuration': 'Time', 'wDistance': 'Distance', 'wDifficulty': 'Difficulty', 'wStart': 'Start', 'wBefore': 'Before you set off', 'wSee': 'See the monument', 'wStops': 'stops'}, 'de': {'walkNav': 'Rundgang', 'walkEyebrow': 'RUNDGANG DURCH DIE STÄTTE', 'wDuration': 'Dauer', 'wDistance': 'Strecke', 'wDifficulty': 'Anspruch', 'wStart': 'Start', 'wBefore': 'Bevor Sie losgehen', 'wSee': 'Zum Bauwerk', 'wStops': 'Stationen'}, 'ru': {'walkNav': 'Маршрут', 'walkEyebrow': 'МАРШРУТ ПО ПАМЯТНИКУ', 'wDuration': 'Время', 'wDistance': 'Расстояние', 'wDifficulty': 'Сложность', 'wStart': 'Начало', 'wBefore': 'Перед выходом', 'wSee': 'К памятнику', 'wStops': 'остановок'}, 'ja': {'walkNav': '散策ルート', 'walkEyebrow': '遺跡の歩き方', 'wDuration': '所要時間', 'wDistance': '距離', 'wDifficulty': '難易度', 'wStart': 'スタート', 'wBefore': '出発前に', 'wSee': '見どころを見る', 'wStops': 'か所'}}

WALK_MAP_UI = {'tr': {'wLocate': 'Konumumu göster', 'wStop': 'Konumu kapat', 'wHere': 'Şu an buradasınız: {x}', 'wNear': 'En yakın durak: {x} · {d} m', 'wNext': 'Sıradaki durak: {x} · {d} m', 'wFar': 'Ören yerinden uzaktasınız ({d} km). Ören yerine geldiğinizde konumunuz haritada görünür.', 'wDenied': 'Konum izni verilmedi. Tarayıcı ya da telefon ayarlarından bu site için konuma izin verin.', 'wNoGps': 'Bu cihaz konum vermiyor.', 'wWait': 'Konum aranıyor…', 'wEntry': 'Giriş', 'wGpsNote': 'Konum internet olmadan da çalışır; harita zemini için bağlantı gerekir. Noktalar yaklaşıktır.', 'wDone': 'Son duraktasınız; yürüyüş burada biter.'}, 'en': {'wLocate': 'Show my location', 'wStop': 'Stop tracking', 'wHere': 'You are here: {x}', 'wNear': 'Nearest stop: {x} · {d} m', 'wNext': 'Next stop: {x} · {d} m', 'wFar': 'You are away from the site ({d} km). Your position appears on the map once you arrive.', 'wDenied': 'Location permission was not given. Allow location for this site in your browser or phone settings.', 'wNoGps': 'This device does not provide a location.', 'wWait': 'Finding your location…', 'wEntry': 'Entrance', 'wGpsNote': 'Location works without internet; the map background needs a connection. Points are approximate.', 'wDone': 'This is the last stop; the walk ends here.'}, 'de': {'wLocate': 'Meinen Standort zeigen', 'wStop': 'Ortung beenden', 'wHere': 'Sie sind hier: {x}', 'wNear': 'Nächste Station: {x} · {d} m', 'wNext': 'Nächste Station auf dem Weg: {x} · {d} m', 'wFar': 'Sie sind nicht vor Ort ({d} km). Vor Ort erscheint Ihr Standort auf der Karte.', 'wDenied': 'Keine Standortfreigabe. Erlauben Sie den Standort für diese Website in den Browser- oder Telefoneinstellungen.', 'wNoGps': 'Dieses Gerät liefert keinen Standort.', 'wWait': 'Standort wird gesucht…', 'wEntry': 'Eingang', 'wGpsNote': 'Die Ortung funktioniert ohne Internet; der Kartenhintergrund braucht eine Verbindung. Die Punkte sind ungefähr.', 'wDone': 'Letzte Station – hier endet der Rundgang.'}, 'ru': {'wLocate': 'Показать моё местоположение', 'wStop': 'Выключить', 'wHere': 'Вы здесь: {x}', 'wNear': 'Ближайшая остановка: {x} · {d} м', 'wNext': 'Следующая остановка: {x} · {d} м', 'wFar': 'Вы далеко от памятника ({d} км). На месте ваше положение появится на карте.', 'wDenied': 'Доступ к геолокации не разрешён. Разрешите его для этого сайта в настройках браузера или телефона.', 'wNoGps': 'Устройство не передаёт местоположение.', 'wWait': 'Определяем местоположение…', 'wEntry': 'Вход', 'wGpsNote': 'Геолокация работает без интернета; для подложки карты нужна связь. Точки приблизительные.', 'wDone': 'Это последняя остановка, маршрут здесь заканчивается.'}, 'ja': {'wLocate': '現在地を表示', 'wStop': '追跡を停止', 'wHere': '現在地：{x}', 'wNear': '最寄りの見どころ：{x}・{d}m', 'wNext': '次の見どころ：{x}・{d}m', 'wFar': '遺跡から離れています（{d}km）。遺跡に着くと地図に現在地が表示されます。', 'wDenied': '位置情報が許可されていません。ブラウザまたは端末の設定でこのサイトの位置情報を許可してください。', 'wNoGps': 'この端末は位置情報を取得できません。', 'wWait': '現在地を取得中…', 'wEntry': '入口', 'wGpsNote': '位置情報はインターネットなしでも使えます。地図の背景には接続が必要です。地点はおおよその位置です。', 'wDone': '最後の見どころです。散策はここで終わります。'}}

# Telefonda kısaltılmış listeler için (gezi durakları)
MOBIL_UI = {'tr': {'privacy': 'Gizlilik ve KVKK', 'readMore': 'Devamını oku', 'wMore': 'Bütün durakları göster ({n})'}, 'en': {'privacy': 'Privacy', 'readMore': 'Read more', 'wMore': 'Show all stops ({n})'}, 'de': {'privacy': 'Datenschutz', 'readMore': 'Weiterlesen', 'wMore': 'Alle Stationen zeigen ({n})'}, 'ru': {'privacy': 'Конфиденциальность', 'readMore': 'Читать дальше', 'wMore': 'Показать все остановки ({n})'}, 'ja': {'privacy': 'プライバシー', 'readMore': '続きを読む', 'wMore': 'すべての見どころを表示（{n}）'}}

ZF_UI = {'tr': {'locale': 'tr-TR', 'zfNav': 'Ziyaretçilerden', 'zfEyebrow': 'ZİYARETÇİLERDEN', 'zfTitle': 'Sizin objektifinizden', 'zfLead': 'Bu ören yerini gezenlerin çektiği fotoğraflar. Her fotoğraf yayından önce ekibimiz tarafından kontrol edilir; beğendiklerinize kalp bırakın.', 'zfShare': 'Fotoğrafını paylaş', 'zfEmpty': 'Henüz ziyaretçi fotoğrafı yok. İlk fotoğrafı siz paylaşın.', 'zfOpen': 'Fotoğrafı büyüt', 'zfLike': 'Beğen', 'zfBy': 'Fotoğraf:', 'zfName': 'Adınız', 'zfCity': 'Şehir / ülke (isteğe bağlı)', 'zfCap': 'Kısa not (isteğe bağlı)', 'zfFile': 'Fotoğraf seçin', 'zfConsent': "Bu fotoğrafı ben çektim; adımla Anatolia Guides'ta yayımlanmasına izin veriyorum. Fotoğrafta tanınabilir başka kişilerin yüzü yok.", 'zfSend': 'Onaya gönder', 'zfSending': 'Gönderiliyor…', 'zfThanks': 'Teşekkürler! Fotoğrafınız kontrol edildikten sonra burada yayımlanacak.', 'zfErrName': 'Lütfen adınızı yazın.', 'zfErrFile': 'Lütfen bir fotoğraf seçin.', 'zfErrType': 'Yalnızca fotoğraf dosyası yüklenebilir.', 'zfErrSize': 'Dosya çok büyük (en fazla 25 MB).', 'zfErrConsent': 'Lütfen izin kutusunu işaretleyin.', 'zfErrSend': 'Gönderilemedi. Bağlantınızı kontrol edip yeniden deneyin.', 'zfNote': 'Fotoğrafınız onaydan önce görünmez. Adınız fotoğrafın altında yer alır; dilediğinizde info@anatoliaguides.com adresinden kaldırılmasını isteyebilirsiniz.'}, 'en': {'locale': 'en-GB', 'zfNav': 'From visitors', 'zfEyebrow': 'FROM OUR VISITORS', 'zfTitle': 'Through your lens', 'zfLead': 'Photos taken by people who have walked this site. Every photo is checked by our team before it appears; leave a heart on the ones you like.', 'zfShare': 'Share your photo', 'zfEmpty': 'No visitor photos yet. Be the first to share one.', 'zfOpen': 'Enlarge photo', 'zfLike': 'Like', 'zfBy': 'Photo:', 'zfName': 'Your name', 'zfCity': 'City / country (optional)', 'zfCap': 'Short note (optional)', 'zfFile': 'Choose a photo', 'zfConsent': "I took this photo and allow Anatolia Guides to publish it with my name. No other recognisable people's faces are in it.", 'zfSend': 'Send for review', 'zfSending': 'Sending…', 'zfThanks': 'Thank you! Your photo will appear here once it has been reviewed.', 'zfErrName': 'Please enter your name.', 'zfErrFile': 'Please choose a photo.', 'zfErrType': 'Only image files can be uploaded.', 'zfErrSize': 'The file is too large (25 MB max).', 'zfErrConsent': 'Please tick the permission box.', 'zfErrSend': 'Could not send. Check your connection and try again.', 'zfNote': 'Your photo stays hidden until approved. Your name appears under it; you can ask for removal at any time via info@anatoliaguides.com.'}, 'de': {'locale': 'de-DE', 'zfNav': 'Von Besuchern', 'zfEyebrow': 'VON UNSEREN BESUCHERN', 'zfTitle': 'Durch Ihre Linse', 'zfLead': 'Fotos von Menschen, die diese Stätte besucht haben. Jedes Foto wird vor der Veröffentlichung von unserem Team geprüft; vergeben Sie ein Herz für Ihre Favoriten.', 'zfShare': 'Foto teilen', 'zfEmpty': 'Noch keine Besucherfotos. Teilen Sie das erste.', 'zfOpen': 'Foto vergrößern', 'zfLike': 'Gefällt mir', 'zfBy': 'Foto:', 'zfName': 'Ihr Name', 'zfCity': 'Stadt / Land (optional)', 'zfCap': 'Kurze Notiz (optional)', 'zfFile': 'Foto auswählen', 'zfConsent': 'Ich habe dieses Foto selbst aufgenommen und erlaube Anatolia Guides, es mit meinem Namen zu veröffentlichen. Es zeigt keine erkennbaren Gesichter anderer Personen.', 'zfSend': 'Zur Prüfung senden', 'zfSending': 'Wird gesendet…', 'zfThanks': 'Danke! Ihr Foto erscheint hier, sobald es geprüft wurde.', 'zfErrName': 'Bitte geben Sie Ihren Namen ein.', 'zfErrFile': 'Bitte wählen Sie ein Foto.', 'zfErrType': 'Nur Bilddateien können hochgeladen werden.', 'zfErrSize': 'Die Datei ist zu groß (max. 25 MB).', 'zfErrConsent': 'Bitte setzen Sie das Häkchen zur Erlaubnis.', 'zfErrSend': 'Senden fehlgeschlagen. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.', 'zfNote': 'Ihr Foto bleibt bis zur Freigabe unsichtbar. Ihr Name steht darunter; Sie können die Entfernung jederzeit über info@anatoliaguides.com verlangen.'}, 'ru': {'locale': 'ru-RU', 'zfNav': 'От посетителей', 'zfEyebrow': 'ОТ НАШИХ ПОСЕТИТЕЛЕЙ', 'zfTitle': 'Вашими глазами', 'zfLead': 'Фотографии тех, кто побывал здесь. Каждое фото перед публикацией проверяет наша команда; ставьте сердечко понравившимся.', 'zfShare': 'Поделиться фото', 'zfEmpty': 'Фотографий посетителей пока нет. Станьте первым.', 'zfOpen': 'Увеличить фото', 'zfLike': 'Нравится', 'zfBy': 'Фото:', 'zfName': 'Ваше имя', 'zfCity': 'Город / страна (необязательно)', 'zfCap': 'Короткая подпись (необязательно)', 'zfFile': 'Выберите фото', 'zfConsent': 'Это фото сделал я и разрешаю Anatolia Guides опубликовать его с моим именем. На нём нет узнаваемых лиц других людей.', 'zfSend': 'Отправить на проверку', 'zfSending': 'Отправляем…', 'zfThanks': 'Спасибо! Фото появится здесь после проверки.', 'zfErrName': 'Пожалуйста, укажите имя.', 'zfErrFile': 'Пожалуйста, выберите фото.', 'zfErrType': 'Можно загружать только изображения.', 'zfErrSize': 'Файл слишком большой (не более 25 МБ).', 'zfErrConsent': 'Пожалуйста, отметьте согласие.', 'zfErrSend': 'Не удалось отправить. Проверьте соединение и попробуйте снова.', 'zfNote': 'Фото не видно до одобрения. Под ним будет ваше имя; удалить его можно в любой момент, написав на info@anatoliaguides.com.'}, 'ja': {'locale': 'ja-JP', 'zfNav': '訪問者の写真', 'zfEyebrow': '訪問者から', 'zfTitle': 'あなたのレンズから', 'zfLead': 'この遺跡を訪れた人たちが撮った写真です。掲載前にすべてチームが確認しています。気に入った写真にハートを。', 'zfShare': '写真を投稿', 'zfEmpty': 'まだ訪問者の写真はありません。最初の一枚を投稿してください。', 'zfOpen': '写真を拡大', 'zfLike': 'いいね', 'zfBy': '撮影：', 'zfName': 'お名前', 'zfCity': '都市・国（任意）', 'zfCap': 'ひとこと（任意）', 'zfFile': '写真を選択', 'zfConsent': 'この写真は私が撮影したもので、Anatolia Guides が私の名前とともに掲載することを許可します。ほかの人の顔がはっきり写っていません。', 'zfSend': '確認に送る', 'zfSending': '送信中…', 'zfThanks': 'ありがとうございます！確認後、ここに掲載されます。', 'zfErrName': 'お名前を入力してください。', 'zfErrFile': '写真を選択してください。', 'zfErrType': '画像ファイルのみ投稿できます。', 'zfErrSize': 'ファイルが大きすぎます（最大25MB）。', 'zfErrConsent': '許可のチェックを入れてください。', 'zfErrSend': '送信できませんでした。接続を確認してもう一度お試しください。', 'zfNote': '写真は承認されるまで表示されません。写真の下にお名前が表示されます。削除のご希望は info@anatoliaguides.com までいつでもどうぞ。'}}

UI["de"] = dict(home="Startseite", menu="Menü öffnen", explore="Entdecken", visitInfo="Besucherinfos", history="GESCHICHTE", all="Alle",
               monuments="SEHENSWÜRDIGKEITEN", more="Mehr lesen", legend="LEGENDE", people="BERÜHMTE PERSÖNLICHKEITEN",
               sources="QUELLEN", sourcesTitle="Fachliteratur und Standardwerke", openSource="Zur Quelle",
               visitGuide="BESUCHERFÜHRER", address="Adresse", hours="Öffnungszeiten", fee="Eintritt",
               facilities="Einrichtungen & Zeitbedarf", checkNote="Öffnungszeiten und Preise können sich ändern; prüfen Sie vor dem Besuch die offizielle Museumswebsite.",
               directions="Route planen", distances="Ungefähre Entfernungen (mit dem Auto)", **{"from": "Von"}, distance="Entfernung", time="Fahrzeit",
               transport="Öffentliche Verkehrsmittel", tips="Tipps", faqShort="FAQ", faq="Häufige Fragen",
               nearby="Antike Stätten in der Nähe", footerDesc="Ein unabhängiger Führer zu den antiken Stätten Anatoliens.",
               footerNote="Daten und Maße beruhen auf allgemein anerkannten Quellen.", credits="Bildnachweise", guideTitle="Mit Guide besichtigen", guideText="Kontaktieren Sie für diese Stätte direkt einen zertifizierten lokalen Guide oder öffnen Sie sie in der App mit Karte und Legenden.", guideBtn="Guide finden", guideSoonTitle="Unser Guide-Netzwerk entsteht", guideSoonText="Der direkte Kontakt zu zertifizierten Guides ist bald möglich. Wenn Sie in dieser Region führen, bewerben Sie sich jetzt.", guideApplyBtn="Als Guide bewerben", appBtn="In der App öffnen", appSoon="App bald verfügbar", enlarge="Foto vergrößern", close="Schließen", prev="Vorheriges Foto", next="Nächstes Foto",
               nav=[("story", "Überblick"), ("history", "Geschichte"), ("monuments", "Bauwerke"), ("walk", "__WALK__"), ("sources", "Quellen"), ("visit", "Besuch"), ("faq", "FAQ")])
UI["ru"] = dict(home="Главная", menu="Открыть меню", explore="Исследовать", visitInfo="Для посетителей", history="ИСТОРИЯ", all="Все",
               monuments="ГЛАВНЫЕ ПАМЯТНИКИ", more="Подробнее", legend="ЛЕГЕНДА", people="ИЗВЕСТНЫЕ ЛЮДИ",
               sources="ИСТОЧНИКИ", sourcesTitle="Научные публикации и основные труды", openSource="Открыть источник",
               visitGuide="ПУТЕВОДИТЕЛЬ", address="Адрес", hours="Часы работы", fee="Стоимость входа",
               facilities="Удобства и время посещения", checkNote="Часы работы и цены могут меняться; перед поездкой проверьте официальный сайт музея.",
               directions="Проложить маршрут", distances="Примерные расстояния (на машине)", **{"from": "Откуда"}, distance="Расстояние", time="Время",
               transport="Общественный транспорт", tips="Советы", faqShort="Вопросы", faq="Часто задаваемые вопросы",
               nearby="Древние памятники поблизости", footerDesc="Независимый путеводитель по древним памятникам Анатолии.",
               footerNote="Даты и размеры основаны на общепринятых источниках.", credits="Авторы фотографий", guideTitle="Экскурсия с гидом", guideText="Свяжитесь напрямую с сертифицированным местным гидом или откройте это место в приложении с картой и легендами.", guideBtn="Найти гида", guideSoonTitle="Сеть гидов скоро откроется", guideSoonText="Скоро можно будет напрямую связаться с сертифицированными гидами. Если вы работаете гидом в этом регионе, подайте заявку.", guideApplyBtn="Стать гидом", appBtn="Открыть в приложении", appSoon="Приложение скоро", enlarge="Увеличить фото", close="Закрыть", prev="Предыдущее фото", next="Следующее фото",
               nav=[("story", "Обзор"), ("history", "История"), ("monuments", "Памятники"), ("walk", "__WALK__"), ("sources", "Источники"), ("visit", "Посещение"), ("faq", "Вопросы")])
UI["ja"] = dict(home="ホーム", menu="メニューを開く", explore="詳しく見る", visitInfo="訪問情報", history="歴史", all="すべて",
               monuments="主な見どころ", more="詳しく読む", legend="伝説", people="ゆかりの人物",
               sources="参考文献", sourcesTitle="学術文献と主要文献", openSource="資料を開く",
               visitGuide="訪問ガイド", address="住所", hours="開館時間", fee="入場料",
               facilities="施設と所要時間", checkNote="開館時間と料金は変更されることがあります。お出かけ前に公式の博物館サイトでご確認ください。",
               directions="経路を表示", distances="おおよその距離（車）", **{"from": "出発地"}, distance="距離", time="所要時間",
               transport="公共交通機関", tips="ヒント", faqShort="FAQ", faq="よくある質問",
               nearby="近くの古代遺跡", footerDesc="アナトリアの古代遺跡を紹介する独立系ガイド。",
               footerNote="年代と寸法は一般に認められた資料に基づいています。", credits="写真クレジット", guideTitle="ガイドと巡る", guideText="この遺跡の公認現地ガイドに直接連絡するか、地図と伝説付きでアプリで開きましょう。", guideBtn="ガイドを探す", guideSoonTitle="ガイドネットワークを準備中", guideSoonText="公認ガイドへの直接の連絡はまもなく可能になります。この地域でガイドをされている方はご応募ください。", guideApplyBtn="ガイドとして応募", appBtn="アプリで開く", appSoon="アプリは近日公開", enlarge="写真を拡大", close="閉じる", prev="前の写真", next="次の写真",
               nav=[("story", "概要"), ("history", "歴史"), ("monuments", "見どころ"), ("walk", "__WALK__"), ("sources", "文献"), ("visit", "訪問"), ("faq", "FAQ")])
LANGS = ("tr", "en", "de", "ru", "ja")
LOCALE = {"tr": "tr_TR", "en": "en_US", "de": "de_DE", "ru": "ru_RU", "ja": "ja_JP"}

def commons(photo, w):
    return "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(photo["file"].replace(" ", "_")) + f"?width={w}"

def km(a, b):
    r = 6371; p1, p2 = math.radians(a[0]), math.radians(b[0]); dp = p2 - p1; dl = math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))

def page_path(lang, slug):
    return f"/{slug}/" if lang == "tr" else f"/{lang}/{slug}/"

def load_lang(slug, lang, data=None):
    """Bir yerin içeriği ve foto altyazıları; tr/en kaynakta, diğerleri yerler/ceviri/<dil>/<slug>.json"""
    data = data or json.loads((HERE / "icerik" / f"{slug}.json").read_text(encoding="utf-8"))
    if lang in ("tr", "en"):
        ph = data.get("photos") or {}
        caps = dict(hero=(ph.get("hero") or {}).get(lang, ""), gallery=[g.get(lang, "") for g in ph.get("gallery") or []],
                    monuments={k: v.get(lang, "") for k, v in (ph.get("monuments") or {}).items()})
        return data[lang], caps
    p = HERE / "ceviri" / lang / f"{slug}.json"
    if not p.exists():
        return None, None
    t = json.loads(p.read_text(encoding="utf-8"))
    return t["content"], t.get("photos") or {}

def langs_of(slug):
    return [l for l in LANGS if l in ("tr", "en") or (HERE / "ceviri" / l / f"{slug}.json").exists()]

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
        avail = langs_of(slug)
        for lang in avail:
            c, caps = load_lang(slug, lang, data)
            c = json.loads(json.dumps(c))
            trp = data["tr"].get("people") or []
            for i, p in enumerate(c.get("people") or []):
                p["photo"] = photos.get(p["name"]) or (photos.get(trp[i]["name"]) if i < len(trp) else None)
            nearby = []
            if coords:
                for o in built:
                    if o == slug or not seeds[o].get("koordinat"):
                        continue
                    d = km(coords, seeds[o]["koordinat"])
                    if d <= 250:
                        olang = lang if lang in langs_of(o) else "en"
                        od, _ = load_lang(o, olang)
                        ok = [g.rsplit("/", 1)[1] for g in seeds[o].get("galeri", [])]
                        nearby.append(dict(name=od["name"], city=seeds[o]["sehir"], km=round(d), href=page_path(olang, o),
                                           img=CLD.format(w=600, k=ok[0]) if ok else seeds[o].get("foto")))
                nearby = sorted(nearby, key=lambda n: n["km"])[:4]
            ph = data.get("photos") or {}
            credits = []
            def credit(x):
                credits.append(dict(alt=x.get("_cap") or c["name"], author=x.get("author", ""), license=x.get("license", ""),
                                    licenseUrl=x.get("licenseUrl", ""), page="https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(x["file"].replace(" ", "_"))))
            if ph.get("hero"):
                hero = commons(ph["hero"], 1920); og = commons(ph["hero"], 1200); credit(dict(ph["hero"], _cap=caps.get("hero")))
            else:
                hero = gallery[0] if gallery else ""; og = CLD.format(w=1200, k=keys[0]) if keys else hero
            if ph.get("gallery"):
                gcap = caps.get("gallery") or []
                side = [dict(url=commons(g, 800), full=commons(g, 1920), alt=gcap[i] if i < len(gcap) else "") for i, g in enumerate(ph["gallery"][:2])]
                for i, g in enumerate(ph["gallery"][:2]): credit(dict(g, _cap=gcap[i] if i < len(gcap) else ""))
            else:
                side = [dict(url=g, full=g, alt="") for g in gallery[1:3]]
            mon = {}
            for mid, x in (ph.get("monuments") or {}).items():
                mon[mid] = dict(sm=commons(x, 800), full=commons(x, 1920)); credit(dict(x, _cap=(caps.get("monuments") or {}).get(mid)))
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
            ui = dict(UI[lang], **WALK_UI[lang], **WALK_MAP_UI[lang], **ZF_UI[lang], **MOBIL_UI[lang])
            zfj = dict(ZF_UI[lang])
            if not ZF_ACIK: zfj['zfEmpty'] = ZF_SOON[lang]
            ui['zfSoon'] = ZF_SOON[lang]
            ui['zfJson'] = json.dumps({k: v for k, v in zfj.items()}, ensure_ascii=False).replace('</', '<\\/')
            alts = [dict(code=l, url=BASE + page_path(l, slug), path=page_path(l, slug)) for l in avail]
            html = tpl.render(walk_geo=(data.get("walkGeo") if c.get("walk") and data.get("walkGeo") and len(data["walkGeo"].get("stops") or []) == len(c["walk"]["stops"]) and all(data["walkGeo"]["stops"]) else None), rehber_var=REHBER_VAR, uygulama_var=UYGULAMA_VAR, zf_acik=ZF_ACIK, site_id=data["id"], noindex=not YAYINDA, lang=lang, c=c, ui=ui, nav=[(i, ui["walkNav"] if i == "walk" else l) for i, l in ui["nav"] if i != "walk" or c.get("walk")], url=url, url_tr=BASE + page_path("tr", slug),
                              url_en=BASE + page_path("en", slug), path_tr=page_path("tr", slug), path_en=page_path("en", slug), alts=alts, locale=LOCALE[lang],
                              og_image=og, hero=hero, side_photos=side, mon_photos=mon, credits=credits, coords=coords,
                              unesco=data.get("unesco", seed.get("unesco")), nearby=nearby, home=BASE + ("/" if lang == "tr" else f"/?lang={lang}"),
                              jsonld=json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/"))
            out = OUT / page_path(lang, slug).strip("/") / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(html, encoding="utf-8")
        print("yazıldı:", slug)
    return errors

def sitemap():
    built = sorted(p.stem for p in (HERE / "icerik").glob("*.json"))
    rows = [f"<url><loc>{BASE}/</loc></url>", f"<url><loc>{BASE}/muzekart/</loc></url>", f"<url><loc>{BASE}/rota/</loc></url>", f"<url><loc>{BASE}/rehber-ol/</loc></url>", f"<url><loc>{BASE}/gizlilik/</loc></url>"] + [f"<url><loc>{BASE}/bulten/{d}</loc></url>" for d in [""] + sorted(x.name + "/" for x in (HERE.parent / "bulten").iterdir() if x.is_dir())]
    for slug in built:
        avail = langs_of(slug)
        for lang in avail:
            alt = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{BASE}{page_path(l, slug)}"/>' for l in avail)
            rows.append(f"<url><loc>{BASE}{page_path(lang, slug)}</loc>{alt}</url>")
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8")
    print("sitemap.xml:", len(rows), "adres")

def nokta_duraklar():
    """Nokta kaydetme sayfası (/nokta/) için: her hazır yerin gezi durakları, yapıları ve mevcut koordinatları."""
    out = {}
    for f in sorted((HERE / "icerik").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        tr = d.get("tr", {})
        w = tr.get("walk") or {}
        g = d.get("walkGeo") or {}
        out[d["slug"]] = {
            "name": tr.get("name", d["slug"]),
            "start": w.get("start"),
            "startGeo": g.get("start"),
            "stops": [{"name": st["name"], "geo": (g.get("stops") or [None] * 99)[i] if i < len(g.get("stops") or []) else None} for i, st in enumerate(w.get("stops", []))],
            "monuments": [{"id": m["id"], "name": m["title"]} for m in tr.get("monuments", {}).get("items", [])],
        }
    (OUT / "nokta").mkdir(exist_ok=True)
    (OUT / "nokta" / "duraklar.js").write_text("// OTOMATİK ÜRETİLİR (yerler/derle.py → nokta_duraklar). Elle düzenlemeyin.\nwindow.NOKTA_DURAKLAR = " + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("nokta/duraklar.js:", len(out), "yer")

def ziyaret_bilgi():
    """Mobil uygulama (uygulama.html) için: her yerin ziyaret bilgisi (ücret, saat, olanaklar), dil başına bir dosya.
    Anahtar uygulamadaki YERLER id'si. Ücret/saat güncellemeleri yalnız icerik/ ve ceviri/ dosyalarında yapılır."""
    out = {l: {} for l in LANGS}
    for f in sorted((HERE / "icerik").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        for l in langs_of(d["slug"]):
            c, _ = load_lang(d["slug"], l, d)
            v = (c or {}).get("visit") or {}
            if v.get("fee") or v.get("hours"):
                out[l][str(d["id"])] = [v.get("fee", ""), v.get("hours", ""), v.get("facilities", ""), d["slug"]]
    (OUT / "assets" / "ziyaret").mkdir(parents=True, exist_ok=True)
    for l, o in out.items():
        (OUT / "assets" / "ziyaret" / f"{l}.json").write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("assets/ziyaret/*.json:", {l: len(o) for l, o in out.items()})

def uygulama_icerik():
    """Mobil uygulamanın efsane/ünlü/lezzet/test çevirileri: assets/uygulama-icerik/<dil>.json.
    Efsaneler yer sayfalarının legend çevirilerinden (uygulamadaki Türkçe efsane = icerik/ tr.legend, efsane_esitle.py),
    gerisi ve sayfası farklı 5 efsane yerler/uygulama-ceviri/<dil>.json'dan (elle/ajanla çevrildi; anahtarlar uygulamadaki Türkçe veriyle aynı)."""
    for l in LANGS:
        if l == "tr":
            continue
        p = HERE / "uygulama-ceviri" / f"{l}.json"
        el = json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
        efs = {}
        for f in sorted((HERE / "icerik").glob("*.json")):
            d = json.loads(f.read_text(encoding="utf-8"))
            if not d["tr"].get("legend"):
                continue
            c, _ = load_lang(d["slug"], l, d)
            g = (c or {}).get("legend")
            if g and g.get("text"):
                efs[str(d["id"])] = {"baslik": g.get("title", ""), "icerik": g["text"]}
        efs.update(el.get("efsaneler") or {})
        out = dict(el, efsaneler=efs)
        (OUT / "assets" / "uygulama-icerik").mkdir(parents=True, exist_ok=True)
        (OUT / "assets" / "uygulama-icerik" / f"{l}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"assets/uygulama-icerik/{l}.json: {len(efs)} efsane, {len(out.get('unluler') or {})} yer ünlüsü")

def efsane_listesi():
    """Ana sayfadaki Sinema Modu için yer sayfalarının efsaneleri: assets/efsaneler/<dil>.json = {slug: [başlık, metin]}.
    Metin sayfadakiyle aynıdır (paragraflar boş satırla ayrılır); çevirisi olmayan dilde o yer listede yoktur."""
    (OUT / "assets" / "efsaneler").mkdir(parents=True, exist_ok=True)
    for l in LANGS:
        efs = {}
        for f in sorted((HERE / "icerik").glob("*.json")):
            d = json.loads(f.read_text(encoding="utf-8"))
            if not d["tr"].get("legend"):
                continue
            if l in ("tr", "en"):
                g = d[l].get("legend")
            else:
                c, _ = load_lang(d["slug"], l, d)
                g = (c or {}).get("legend")
            if g and g.get("text"):
                efs[d["slug"]] = [g.get("title", ""), g["text"]]
        (OUT / "assets" / "efsaneler" / f"{l}.json").write_text(json.dumps(efs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"assets/efsaneler/{l}.json: {len(efs)} efsane")

# Uygulamada telefonun kendi sesiyle okunan anlatım (Web Speech API, ücretsiz). Önce 5 yer (14 Aralık 2026);
# yer eklemek için listeye slug ekle ve derle.py'yi çalıştır.
SESLI_TELEFON = ["gobeklitepe", "hattusa", "truva", "hierapolis-pamukkale", "kapadokya"]

def sesli_metin():
    """assets/sesli/<dil>.json: YERLER id'si → [başlık, [paragraflar]] (tanıtım + tarihçe + efsane)."""
    out = {l: {} for l in LANGS}
    for slug in SESLI_TELEFON:
        d = json.loads((HERE / "icerik" / f"{slug}.json").read_text(encoding="utf-8"))
        for l in langs_of(slug):
            c, _ = load_lang(slug, l, d)
            if not c:
                continue
            par = [c.get("heroIntro", "")]
            st = c.get("story") or {}
            if st.get("title"):
                par.append(st["title"] + ".")
            par += st.get("paragraphs") or []
            g = c.get("legend") or {}
            if g.get("text"):
                par.append((g.get("title") or "").rstrip(".") + ".")
                par += [x for x in g["text"].split("\n") if x.strip()]
            par = [x.strip() for x in par if x and x.strip()]
            out[l][str(d["id"])] = [c.get("name", ""), par]
    (OUT / "assets" / "sesli").mkdir(parents=True, exist_ok=True)
    for l, o in out.items():
        (OUT / "assets" / "sesli" / f"{l}.json").write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("assets/sesli/*.json:", {l: len(o) for l, o in out.items()})

def yerel_lezzet():
    """Mobil uygulama için ören yerine özgü, kaynaklı yerel lezzetler (yerler/lezzet/, 18 Aralık 2026).
    assets/lezzet/<dil>.json: {YERLER id: {b: başlık, k: "ilce"|"il", l: [[emoji, ad, açıklama, mekân türü, [[kaynak, url]], coğrafi işaret]]}}.
    TR/EN araştırma dosyalarından (arastirma/*.json), DE/RU/JA ceviri/<dil>.json'dan (slug → [[ad, açıklama, mekân türü]], aynı sıra)."""
    kok = HERE / "lezzet"
    kayit = []
    for f in sorted((kok / "arastirma").glob("*.json")):
        kayit += json.loads(f.read_text(encoding="utf-8"))
    if not kayit:
        return
    cev = {}
    for l in ("de", "ru", "ja"):
        f = kok / "ceviri" / f"{l}.json"
        cev[l] = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    out = {l: {} for l in LANGS}
    for k in kayit:
        ym = [y for y in k.get("yemekler", []) if y.get("kaynak")]
        if not ym:
            continue
        yer = k["ilce"] if k.get("kapsam") == "ilce" and k.get("ilce") else ""
        bas = f"{yer} · {k['il']}" if yer and yer != k["il"] else k["il"]
        for l in LANGS:
            sat = []
            for i, y in enumerate(ym):
                kay = [[x["ad"], x["url"]] for x in y["kaynak"]]
                if l == "tr":
                    t = [y["tr"], y["aciklama_tr"], y.get("yerTuru_tr", "")]
                elif l == "en":
                    t = [y["en"], y["aciklama_en"], y.get("yerTuru_en", "")]
                else:
                    c = cev[l].get(k["slug"])
                    t = c[i] if c and i < len(c) else [y["en"], y["aciklama_en"], y.get("yerTuru_en", "")]
                sat.append([y.get("emoji", "🍽️"), *t, kay, bool(y.get("cografiIsaret"))])
            out[l][str(k["id"])] = {"b": bas, "k": "ilce" if yer else "il", "l": sat}
    (OUT / "assets" / "lezzet").mkdir(parents=True, exist_ok=True)
    for l, o in out.items():
        (OUT / "assets" / "lezzet" / f"{l}.json").write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("assets/lezzet/*.json:", {l: len(o) for l, o in out.items()})

if __name__ == "__main__":
    rc = main()
    nokta_duraklar()
    ziyaret_bilgi()
    uygulama_icerik()
    efsane_listesi()
    sesli_metin()
    yerel_lezzet()
    if YAYINDA:
        sitemap()
    import subprocess
    subprocess.run(["node", str(HERE / "anasayfa.js")], check=True)
    sys.exit(rc)
