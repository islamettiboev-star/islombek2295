# IELTS Pro 2026 🎓

AI-powered IELTS o'quv platformasi - Supabase bilan to'liq integratsiya qilingan.

## 🚀 Tezkor boshlash

1. `index.html` faylini brauzerda oching
2. Email: `islamettiboev@gmail.com` bilan ro'yxatdan o'ting (Owner bo'ladi)
3. Settings sahifasida API kalitlarni kiriting

---

## 🗄️ Supabase integratsiyasi

### 1. Supabase loyiha yaratish:
1. [supabase.com](https://supabase.com) ga kiring
2. "New Project" tugmasini bosing
3. Project URL va anon key ni nusxalang

### 2. Database yaratish:
1. Supabase Dashboard > SQL Editor
2. `supabase-schema.sql` faylidagi kodni nusxalab qo'ying
3. "Run" bosing

### 3. Storage yaratish:
1. Supabase Dashboard > Storage
2. "New bucket" > Nomi: `materials`
3. Public qiling

### 4. Saytga ulash:
1. Settings sahifasiga boring
2. Supabase URL va Key ni kiriting
3. "Saqlash va ulash" bosing

---

## 📦 Global Supabase Functions

HTML sahifada quyidagi global funksiyalar mavjud:

### AUTH funksiyalari:

```javascript
// Sign Up
const { data, error } = await window.supabaseSignUp('email@example.com', 'password123');

// Login
const { data, error } = await window.supabaseLogin('email@example.com', 'password123');

// Logout
const { error } = await window.supabaseLogout();

// Get User
const { data, error } = await window.supabaseGetUser();
```

### DATABASE CRUD:

```javascript
// SELECT - Ma'lumot olish
const { data, error } = await window.supabaseSelect('materials');
const { data, error } = await window.supabaseSelect('users', '*', { role: 'admin' });

// INSERT - Ma'lumot qo'shish
const { data, error } = await window.supabaseInsert('materials', {
    title: 'IELTS Listening Test',
    category: 'audio',
    file_url: 'https://...'
});

// UPDATE - Ma'lumot yangilash
const { data, error } = await window.supabaseUpdate('users', { role: 'admin' }, 'user-id-123');

// DELETE - Ma'lumot o'chirish
const { data, error } = await window.supabaseDelete('materials', 'material-id-123');
```

### STORAGE funksiyalari:

```javascript
// File Upload
const fileInput = document.getElementById('file-input');
const file = fileInput.files[0];
const { data, error, fileName } = await window.supabaseUpload('materials', file);

// Get Public URL
const publicUrl = window.supabaseGetPublicUrl('materials', 'filename.pdf');
```

### REALTIME subscription:

```javascript
// Subscribe to changes
const channel = window.supabaseSubscribe('my-channel', 'materials', (payload) => {
    console.log('Change received:', payload);
    // payload.eventType: INSERT, UPDATE, DELETE
    // payload.new: yangi ma'lumot
    // payload.old: eski ma'lumot
});

// Unsubscribe
window.supabaseUnsubscribe(channel);
```

---

## 🔧 Custom Code misollar (Action uchun)

### Tugma bosilganda Sign Up:

```javascript
// Custom Code
const email = inputs.email;
const password = inputs.password;

const { data, error } = await window.supabaseSignUp(email, password);

if (error) {
    alert('Xatolik: ' + error.message);
    return { success: false };
}

alert('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!');
return { success: true, data };
```

### Login:

```javascript
// Custom Code
const { data, error } = await window.supabaseLogin(inputs.email, inputs.password);

if (error) {
    alert('Login xatolik: ' + error.message);
    return { success: false };
}

localStorage.setItem('user', JSON.stringify(data.user));
return { success: true, user: data.user };
```

### Material yuklash:

```javascript
// Custom Code
const file = inputs.file;
const title = inputs.title;
const category = inputs.category;

// Upload file
const { data: uploadData, error: uploadError, fileName } = await window.supabaseUpload('materials', file);

if (uploadError) {
    alert('Yuklash xatolik: ' + uploadError.message);
    return { success: false };
}

// Get public URL
const fileUrl = window.supabaseGetPublicUrl('materials', fileName);

// Save to database
const { data, error } = await window.supabaseInsert('materials', {
    title: title,
    category: category,
    file_url: fileUrl,
    uploaded_by: 'admin@example.com'
});

if (error) {
    alert('Saqlash xatolik: ' + error.message);
    return { success: false };
}

alert('Material yuklandi!');
return { success: true, material: data };
```

### Ma'lumotlarni ko'rsatish:

```javascript
// Custom Code
const { data, error } = await window.supabaseSelect('materials', '*', { category: 'video' });

if (error) {
    console.error(error);
    return { materials: [] };
}

return { materials: data };
```

---

## 🔑 API Keys

### OpenAI (ChatGPT):
1. [platform.openai.com](https://platform.openai.com) ga kiring
2. API Keys > Create new key
3. Settings sahifasida saqlang

### Google OAuth:
1. [console.cloud.google.com](https://console.cloud.google.com) ga kiring
2. APIs & Services > Credentials
3. OAuth 2.0 Client ID yarating
4. Client ID ni Settings sahifasida saqlang

---

## 📂 Papka strukturasi

```
ieltspro2026/
├── index.html          # Asosiy HTML (Supabase global functions)
├── app.js              # JavaScript logika
├── supabase-schema.sql # Database schema
├── README.md           # Hujjatlar
├── package.json        # NPM config
├── vercel.json         # Vercel config
└── api/                # Serverless functions (Vercel)
    ├── chat.js
    └── auth/
        ├── google.js
        └── email.js
```

---

## 🚀 Deploy

### Vercel:
```bash
npm i -g vercel
vercel --prod
```

### Netlify:
1. GitHub ga push qiling
2. Netlify > Import from Git
3. Deploy

---

## ✨ Xususiyatlar

- ✅ Supabase Auth (Sign Up, Login, Logout)
- ✅ Supabase Database (CRUD)
- ✅ Supabase Storage (File Upload)
- ✅ Supabase Realtime (Live updates)
- ✅ OpenAI ChatGPT integratsiyasi
- ✅ Google OAuth
- ✅ Jitsi Live Sessions
- ✅ IELTS Mock Tests
- ✅ Admin Panel
- ✅ Owner/User roles

---

## 📞 Qo'llab-quvvatlash

Muammo bo'lsa Settings sahifasida barcha API statuslarni tekshiring.

Made with ❤️ for IELTS learners
