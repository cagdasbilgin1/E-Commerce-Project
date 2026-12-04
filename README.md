# Bandage E-Commerce

Workintech bitirme projesinin React ve Vite ile geliştirilen mağaza arayüzü. Ürün katalogları, üyelik, sepet, iki adımlı sipariş ve sipariş geçmişi hazır eğitim API’siyle çalışır. Ödeme akışı test kartları içindir.

[Canlı mağazayı aç](https://e-commerce-project-jet-kappa.vercel.app)

## Yerel geliştirme

```sh
npm ci
npm run dev
```

Üretim derlemesi için `npm run build`, kod kontrolü için `npm run lint` kullanılır. `npm run preview` üretim derlemesini yerelde sunar. Vercel yapılandırması, doğrudan açılan mağaza ve sipariş adreslerini React Router’a yönlendirir.

## Proje kaynakları

- [23 görevin açıklamaları ve Kanban panosu](https://github.com/users/cagdasbilgin1/projects/2)
- [Panoda belirtilen Figma tasarımı](https://www.figma.com/file/tXhNJv706AWM0lXlyxLH9l/)
- [Postman koleksiyonu](./postman_collection.json)

Girişten sonra “Remember Me” seçiliyse token `localStorage` içinde saklanır. Sipariş testlerinde `orderToken` değişkenine eğitim hesabının token’ı yazılır. `Create order` isteği eğitim hesabına sipariş kaydeder.

T21 taksit ekranını denemek için son kullanma tarihi gelecekte olan `4242 4242 4242 4242` test kartını ekleyin. Workintech kart için taksit bilgisi döndürmezse bu kartta 2 ve 3 taksit önizlemesi görünür. Workintech siparişi toplam tutarla kaydeder.
