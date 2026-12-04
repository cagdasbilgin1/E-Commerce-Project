# Bandage E-Commerce

Workintech bitirme projesinin React ve Vite ile geliştirilen mağaza arayüzü. Ürün katalogları, üyelik, sepet, iki adımlı sipariş ve sipariş geçmişi hazır eğitim API’siyle çalışır. Ödeme akışı test kartları içindir.

[Canlı mağazayı aç](https://e-commerce-project-jet-kappa.vercel.app)

## Yerel geliştirme

```sh
npm ci
npm run dev
```

Üretim derlemesi için `npm run build`, kod kontrolü için `npm run lint` kullanılır. `npm run preview` üretim derlemesini yerelde sunar. Vercel yapılandırması, doğrudan açılan mağaza ve sipariş adreslerini React Router’a yönlendirir.

## Spring Boot backend

Backend ayrı bir Maven modülüdür. Yerel kurulum için JDK 17+, Docker Compose ve katalog aktarımı için Node.js 18+ gerekir.

```sh
cd backend
docker compose up -d --wait
./mvnw spring-boot:run
```

Windows’ta `mvnw.cmd spring-boot:run` kullanın. Flyway, uygulama ilk açıldığında PostgreSQL tablolarını oluşturur. Yerel PostgreSQL portu `55432`, HTTP portu `8080`. Veritabanı portunu veya parolasını özelleştirmek için Compose ve Spring Boot süreçlerinde aynı `BANDAGE_DB_PORT` ve `BANDAGE_DB_PASSWORD` değerlerini kullanın.

Uygulama açıldıktan sonra ikinci terminalde `backend` dizininden katalog aktarımını ve HTTP testlerini çalıştırın.

```sh
node scripts/import-catalog.mjs
node --test scripts/catalog.test.mjs
```

Aktarım, Workintech’in açık kataloğundaki kayıtları kimliklerine göre ekler veya günceller. Uygulama katalog isteklerini PostgreSQL’den yanıtlar.

React, ürün ve kategoriler için `/api/catalog` yolunu kullanır. Vite, yerel geliştirmede ve önizlemede bu istekleri Spring Boot’a yönlendirir. Spring Boot başka bir adreste çalışıyorsa `CATALOG_PROXY_TARGET` ortam değişkenini ayarlayın. Giriş, adres, kart ve sipariş işlemleri Workintech API’sine gider.

### Canlı dağıtım

Vercel’de `vercel.json` yalnızca katalog yollarını [Render’daki Spring Boot API’sine](https://bandage-catalog-api.onrender.com/actuator/health) iletir. Render Blueprint, PostgreSQL bağlantısını özel ağ üzerinden verir. İlk dağıtımda Flyway, Workintech’in açık kataloğunu PostgreSQL’e aktarır. Sonraki istekler PostgreSQL’den yanıtlanır.

Render’ın ücretsiz web servisi boşta kaldığında uyur. Ücretsiz PostgreSQL örneği oluşturulduktan 30 gün sonra sona erer. [Render plan koşulları](https://render.com/docs/free)

### Spring Boot hesapları

Mağaza kayıt ve giriş işlemlerini Spring Boot’a gönderir. Vercel bu istekleri `/api/auth` üzerinden iletir. Yeni mağaza hesapları varsayılan olarak aktivasyon e-postası almadan giriş yapabilir. Daha önce doğrulama zorunluluğuyla açılmış hesapların doğrulama durumu korunur.

Adres, kart ve sipariş işlemleri Workintech hesabının ayrı oturumunu kullanır. Profildeki Workintech kayıt formu, yalnızca kullanıcı gönderdiğinde Workintech’ten yeni hesap ve aktivasyon e-postası ister. Mevcut Workintech hesapları için bu form yeniden gönderim sağlamaz.

Spring Boot’un e-posta doğrulamasını yeni kayıtlar için tekrar zorunlu kılmak isterseniz Render’da `AUTH_REQUIRE_EMAIL_VERIFICATION=true`, `AUTH_MAIL_API_KEY` ve doğrulanmış `AUTH_MAIL_FROM` değerlerini tanımlayın. `AUTH_ACTIVATION_PAGE` mağazanın `/verify-email` adresine işaret etmelidir.

- `GET /categories` kategori dizisini döndürür.
- `GET /products?category=3&filter=ceket&sort=price:desc&limit=25&offset=0` filtrelenmiş ürünleri ve sayfalama öncesi `total` değerini döndürür.
- `GET /products/322` bir ürünün ayrıntılarını döndürür. Kayıt bulunamadığında HTTP 404 döner.
- `GET /actuator/health` uygulamanın ve veritabanı bağlantısının durumunu kontrol eder.

## Proje kaynakları

- [23 görevin açıklamaları ve Kanban panosu](https://github.com/users/cagdasbilgin1/projects/2)
- [Panoda belirtilen Figma tasarımı](https://www.figma.com/file/tXhNJv706AWM0lXlyxLH9l/)
- [Postman koleksiyonu](./postman_collection.json)

Girişten sonra “Remember Me” seçiliyse token `localStorage` içinde saklanır. Sipariş testlerinde `orderToken` değişkenine eğitim hesabının token’ı yazılır. `Create order` isteği eğitim hesabına sipariş kaydeder.

T21 taksit ekranını denemek için son kullanma tarihi gelecekte olan `4242 4242 4242 4242` test kartını ekleyin. Workintech kart için taksit bilgisi döndürmezse bu kartta 2 ve 3 taksit önizlemesi görünür. Workintech siparişi toplam tutarla kaydeder.
