# Bandage E-Commerce

Workintech bitirme projesinin React ve Vite ile geliştirilen mağaza arayüzü. Ürün kataloğu, üyelik ve sipariş işlemleri Spring Boot ile PostgreSQL üzerinde çalışır. Ödeme adımı test kartıyla kullanılır.

[Canlı mağazayı aç](https://e-commerce-project-jet-kappa.vercel.app)

## Yerel geliştirme

```sh
npm ci
npm run dev
```

Üretim derlemesi için `npm run build`, kod kontrolü için `npm run lint` kullanılır. `npm run preview` üretim derlemesini yerelde sunar. Vercel yapılandırması, doğrudan açılan mağaza ve sipariş adreslerini React Router’a yönlendirir.

## Spring Boot backend

Backend ayrı bir Maven modülüdür. Yerel kurulum için JDK 17+ ve Docker Compose gerekir.

```sh
cd backend
docker compose up -d --wait
./mvnw spring-boot:run
```

Windows’ta `mvnw.cmd spring-boot:run` kullanın. Flyway, uygulama ilk açıldığında PostgreSQL tablolarını oluşturur. Yerel PostgreSQL portu `55432`, HTTP portu `8080`. Veritabanı portunu veya parolasını özelleştirmek için Compose ve Spring Boot süreçlerinde aynı `BANDAGE_DB_PORT` ve `BANDAGE_DB_PASSWORD` değerlerini kullanın.

Flyway boş veritabanlarına paket içindeki katalog verisini yükler. Spring Boot, paket içindeki kategori görsellerini de sunar. Katalog HTTP testlerini `backend` dizininde çalıştırabilirsiniz.

```sh
node --test scripts/catalog.test.mjs
```

Sipariş HTTP testi için izole bir PostgreSQL veritabanı kullanın. Test hesap, adres ve sipariş kaydı oluşturup stoktan bir ürün düşürür. `BANDAGE_API_URL` testte varsayılan `http://127.0.0.1:8080` adresini değiştirir.

```sh
node --test scripts/commerce.test.mjs
```

React katalog, hesap ve sipariş işlemleri için sırasıyla `/api/catalog`, `/api/auth` ve `/api/commerce` yollarını kullanır. Vite istekleri Spring Boot’a yönlendirir. Spring Boot başka bir adreste çalışıyorsa `CATALOG_PROXY_TARGET` ortam değişkenini ayarlayın.

### Canlı dağıtım

Vercel’de `vercel.json` bu üç yolu [Render’daki Spring Boot API’sine](https://bandage-catalog-api.onrender.com/actuator/health) iletir. Render Blueprint, PostgreSQL bağlantısını özel ağ üzerinden verir.

Render’ın ücretsiz web servisi boşta kaldığında uyur. Ücretsiz PostgreSQL örneği oluşturulduktan 30 gün sonra sona erer. [Render plan koşulları](https://render.com/docs/free)

### Spring Boot hesapları

Mağaza kayıt ve giriş işlemlerini Spring Boot’a gönderir. Vercel bu istekleri `/api/auth` üzerinden iletir. Yeni mağaza hesapları varsayılan olarak aktivasyon e-postası almadan giriş yapabilir. Daha önce doğrulama zorunluluğuyla açılmış hesapların doğrulama durumu korunur.

Adresler, test kartları ve siparişler Bandage hesabına aittir. Profildeki e-posta doğrulama bağlantısı, gönderim yapılandırıldığında Spring Boot üzerinden doğrulama e-postası istemeye yarar. Eski Workintech hesapları ve siparişleri için otomatik veri aktarımı bulunmaz.

Spring Boot’un e-posta doğrulamasını yeni kayıtlar için tekrar zorunlu kılmak isterseniz Render’da `AUTH_REQUIRE_EMAIL_VERIFICATION=true`, `AUTH_MAIL_API_KEY` ve doğrulanmış `AUTH_MAIL_FROM` değerlerini tanımlayın. `AUTH_ACTIVATION_PAGE` mağazanın `/verify-email` adresine işaret etmelidir.

- `GET /categories` kategori dizisini döndürür.
- `GET /products?category=3&filter=ceket&sort=price:desc&limit=25&offset=0` filtrelenmiş ürünleri ve sayfalama öncesi `total` değerini döndürür.
- `GET /products/322` bir ürünün ayrıntılarını döndürür. Kayıt bulunamadığında HTTP 404 döner.
- `GET /actuator/health` uygulamanın ve veritabanı bağlantısının durumunu kontrol eder.

## Proje kaynakları

- [23 görevin açıklamaları ve Kanban panosu](https://github.com/users/cagdasbilgin1/projects/2)
- [Panoda belirtilen Figma tasarımı](https://www.figma.com/file/tXhNJv706AWM0lXlyxLH9l/)
- [Postman koleksiyonu](./postman_collection.json)

Girişten sonra “Remember Me” seçiliyse oturum belirteci `localStorage` içinde saklanır. Postman koleksiyonundaki yerel `baseUrl` ile giriş isteğini çalıştırın. Koleksiyon Bandage oturum belirtecini ve son oluşturulan adres ile test kartı kimliklerini sipariş isteği için saklar.

Ödeme adımında son kullanma tarihi gelecekte olan `4242 4242 4242 4242` test kartını kullanın. Spring Boot tek çekim, 2 ve 3 taksit seçeneklerini döndürür. Sipariş, seçilen taksit sayısı ile toplam tutarı kaydeder. Kartın yalnızca son dört hanesi saklanır ve gerçek tahsilat yapılmaz.
