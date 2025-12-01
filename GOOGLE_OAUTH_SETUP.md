# 🔐 Google OAuth Sozlash Yo'riqnomasi

## 1. Google Cloud Console

1. https://console.cloud.google.com ga boring
2. Yangi project yarating yoki mavjud projectni tanlang

## 2. OAuth Consent Screen

1. **APIs & Services** → **OAuth consent screen**
2. **User Type**: External tanlang
3. **App information**:
   - App name: `IELTS Pro 2026`
   - User support email: sizning email
   - Developer contact: sizning email
4. **Save and Continue**

## 3. Credentials yaratish

1. **APIs & Services** → **Credentials**
2. **+ CREATE CREDENTIALS** → **OAuth client ID**
3. **Application type**: `Web application`
4. **Name**: `IELTS Pro Web`

## 4. ⚠️ MUHIM: Authorized JavaScript Origins

Bu yerga saytingiz domenlarini qo'shing:

### Lokal test uchun:
```
http://localhost
http://localhost:5500
http://127.0.0.1
http://127.0.0.1:5500
```

### Vercel deploy uchun:
```
https://your-project.vercel.app
https://ieltspro2026.vercel.app
```

### Custom domain uchun:
```
https://yourdomain.com
https://www.yourdomain.com
```

## 5. Authorized Redirect URIs

Odatda bo'sh qoldirish mumkin (frontend-only OAuth uchun).

Agar kerak bo'lsa:
```
https://yourdomain.com
https://yourdomain.com/auth/callback
```

## 6. Client ID olish

1. **CREATE** tugmasini bosing
2. **Client ID** paydo bo'ladi (masalan: `123456789-abc.apps.googleusercontent.com`)
3. Bu ID ni nusxalang

## 7. IELTS Pro ga qo'shish

1. Saytda ⚙️ **Settings** sahifasiga boring
2. **Google Client ID** maydoniga ID ni joylang
3. **Saqlash** tugmasini bosing
4. **Sahifani yangilang** (F5)

## 8. Test qilish

1. **Kirish** tugmasini bosing
2. **Google bilan kirish** tanlang
3. Google popup ochilishi kerak

## ⚠️ Xatolar va yechimlar

### "origin_mismatch" xatosi
- **Sabab**: Joriy URL Authorized JavaScript Origins ro'yxatida yo'q
- **Yechim**: Google Console da domen qo'shing va 5-10 daqiqa kuting

### "popup_closed_by_user"
- **Sabab**: Popup blocker
- **Yechim**: Brauzer sozlamalarida popup ga ruxsat bering

### "invalid_client"
- **Sabab**: Noto'g'ri Client ID
- **Yechim**: Client ID ni tekshiring

## 📋 Domenlar ro'yxati namunasi

```
http://localhost
http://localhost:3000
http://localhost:5500
http://127.0.0.1
http://127.0.0.1:5500
https://ieltspro2026.vercel.app
https://your-custom-domain.com
```

## 🕐 Eslatma

Google Console da o'zgarishlar **5 daqiqadan bir necha soatgacha** vaqt olishi mumkin. Sabr qiling!

---

Savollar uchun: islamettiboev@gmail.com

