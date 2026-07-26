# Osiyo Menu

Elektron menyu tizimi – "OSIYO" restorani uchun maxsus ishlab chiqilgan.

## Loyiha haqida

Ushbu loyiha mijozlar uchun qulay elektron menyu va uni boshqarish uchun maxsus admin panelni o'z ichiga oladi.
Barcha ma'lumotlar foydalanuvchi brauzerining xotirasida (`localStorage`) saqlanadi.

### Imkoniyatlar:
- **Asosiy menyu (Mijozlar uchun):** Mahsulotlarni qulay izlash, filtrlash va kategoriyalar bo'ylab tezkor harakatlanish.
- **Admin panel:** `/boshqaruv-osiyo-2026` sahifasi orqali menyuni tahrirlash (nom, rasm, narx, turlari).
- **Dinamik narxlar:** Mahsulotlarga bir nechta narx (masalan: 0.5L, 1L, 1.5L) va chegirma (oldprice) yozish imkoniyati.
- **Tezkor:** Brauzer xotirasidan ishlagani uchun juda tez ishlaydi.

## Ishga tushirish

Loyiha kompyuteringizda ishlashi uchun **Node.js** (npm) o'rnatilgan bo'lishi kerak.

```sh
# Kodni yuklab olish
git clone <this-repository-url>
cd <repository-name>

# Paketlarni o'rnatish
npm install

# Dasturni ishga tushirish
npm run dev
```

## Texnologiyalar (Stack)

- **TanStack Start**
- **TypeScript**
- **React**
- **Tailwind CSS v4**
