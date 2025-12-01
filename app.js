// ==================== CONFIG ====================
const CONFIG = {
    OWNER_EMAIL: localStorage.getItem('owner_email') || 'islamettiboev@gmail.com',
    JITSI_DOMAIN: 'meet.jit.si',
    OPENAI_KEY: localStorage.getItem('openai_key') || '',
    GEMINI_KEY: localStorage.getItem('gemini_key') || '',
    GOOGLE_CLIENT_ID: localStorage.getItem('google_client_id') || '',
    AI_MODEL: localStorage.getItem('ai_model') || 'openai'
};

// ==================== STATE ====================
const state = {
    user: null,
    token: null,
    currentPage: 'home',
    chatHistory: [],
    materials: [],
    currentTest: null,
    testTimer: null,
    isAiTyping: false,
    realtimeChannel: null
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 IELTS Pro 2026 ishga tushmoqda...');
    
    loadSettings();
    updateSupabaseBadge();
    loadUser();
    initNavigation();
    initGoogleSignIn();
    await loadMaterials();
    await loadHomeStats();
    initRealtimeSubscription();
    
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
    }, 500);
    
    console.log('✅ Tayyor!');
});

// ==================== SUPABASE STATUS ====================
function updateSupabaseBadge() {
    const badge = document.getElementById('supabase-status-badge');
    const text = document.getElementById('supabase-badge-text');
    
    if (window.supabaseClient) {
        badge.classList.add('connected');
        text.textContent = 'Supabase: Online';
    } else {
        badge.classList.remove('connected');
        text.textContent = 'Supabase: Offline';
    }
}

async function testSupabaseConnection() {
    showToast('Test qilinmoqda...', 'info');
    
    try {
        if (!window.supabaseClient) {
            // Try to create client
            const url = document.getElementById('supabase-url').value.trim();
            const key = document.getElementById('supabase-key').value.trim();
            
            if (!url || !key) {
                showToast('URL va Key kiriting', 'error');
                return;
            }
            
            window.supabaseClient = supabase.createClient(url, key);
        }
        
        // Test connection by selecting from any table
        const { data, error } = await window.supabaseClient.from('users').select('count').limit(1);
        
        if (error && error.code !== 'PGRST116') {
            console.error('Supabase test error:', error);
            showToast('❌ Ulanish xatosi: ' + error.message, 'error');
            updateApiStatus('supabase', false);
        } else {
            showToast('✅ Supabase ishlayapti!', 'success');
            updateApiStatus('supabase', true);
            updateSupabaseBadge();
        }
    } catch (e) {
        showToast('❌ Xatolik: ' + e.message, 'error');
        updateApiStatus('supabase', false);
    }
}

// ==================== REALTIME ====================
function initRealtimeSubscription() {
    if (!window.supabaseClient) return;
    
    // Subscribe to materials changes
    state.realtimeChannel = window.supabaseSubscribe('materials-channel', 'materials', (payload) => {
        console.log('Realtime update:', payload);
        if (payload.eventType === 'INSERT') {
            state.materials.unshift(payload.new);
            renderMaterials();
            showToast('Yangi material qo\'shildi!', 'info');
        } else if (payload.eventType === 'DELETE') {
            state.materials = state.materials.filter(m => m.id !== payload.old.id);
            renderMaterials();
        }
    });
}

// ==================== HOME STATS ====================
async function loadHomeStats() {
    // Get users count
    const users = await dbGet('users');
    const materials = await dbGet('materials');
    
    const homeUsers = document.getElementById('home-users');
    const homeMaterials = document.getElementById('home-materials');
    
    if (homeUsers) homeUsers.textContent = users.length || '0';
    if (homeMaterials) homeMaterials.textContent = materials.length || '0';
}

// ==================== SETTINGS ====================
function loadSettings() {
    const settings = {
        'supabase-url': localStorage.getItem('supabase_url') || '',
        'supabase-key': localStorage.getItem('supabase_key') || '',
        'openai-key': localStorage.getItem('openai_key') || '',
        'gemini-key': localStorage.getItem('gemini_key') || '',
        'google-client-id': localStorage.getItem('google_client_id') || '',
        'owner-email': localStorage.getItem('owner_email') || CONFIG.OWNER_EMAIL,
        'ai-model': localStorage.getItem('ai_model') || 'openai'
    };

    CONFIG.OPENAI_KEY = settings['openai-key'];
    CONFIG.GEMINI_KEY = settings['gemini-key'];
    CONFIG.GOOGLE_CLIENT_ID = settings['google-client-id'];
    CONFIG.OWNER_EMAIL = settings['owner-email'];
    CONFIG.AI_MODEL = settings['ai-model'];

    setTimeout(() => {
        Object.entries(settings).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) {
                if (el.type === 'radio') {
                    const radio = document.querySelector(`input[name="ai-model"][value="${value}"]`);
                    if (radio) radio.checked = true;
                } else {
                    el.value = value;
                }
            }
        });

        updateApiStatus('supabase', !!window.supabaseClient);
        updateApiStatus('openai', !!settings['openai-key']);
        updateApiStatus('gemini', !!settings['gemini-key']);
        updateApiStatus('google', !!settings['google-client-id']);
    }, 100);
}

function updateApiStatus(api, connected) {
    const el = document.getElementById(`${api}-status`);
    if (el) {
        el.className = `api-status ${connected ? 'connected' : 'disconnected'}`;
        el.textContent = connected ? '🟢 Ulangan' : '⚫ Ulanmagan';
    }
}

function saveSupabaseConfig() {
    const url = document.getElementById('supabase-url').value.trim();
    const key = document.getElementById('supabase-key').value.trim();
    if (!url || !key) { showToast('URL va Key kiriting', 'error'); return; }
    
    localStorage.setItem('supabase_url', url);
    localStorage.setItem('supabase_key', key);
    
    // Recreate client
    window.SUPABASE_URL = url;
    window.SUPABASE_ANON_KEY = key;
    window.supabaseClient = supabase.createClient(url, key);
    
    updateApiStatus('supabase', true);
    updateSupabaseBadge();
    showToast('Supabase saqlandi! Sahifani yangilang.', 'success');
}

function saveOpenAIKey() {
    const key = document.getElementById('openai-key').value.trim();
    if (!key) { showToast('API Key kiriting', 'error'); return; }
    localStorage.setItem('openai_key', key);
    CONFIG.OPENAI_KEY = key;
    updateApiStatus('openai', true);
    showToast('OpenAI API key saqlandi!', 'success');
}

function saveGeminiKey() {
    const key = document.getElementById('gemini-key').value.trim();
    if (!key) { showToast('API Key kiriting', 'error'); return; }
    localStorage.setItem('gemini_key', key);
    CONFIG.GEMINI_KEY = key;
    updateApiStatus('gemini', true);
    showToast('Gemini API key saqlandi!', 'success');
}

function saveAIModel(model) {
    localStorage.setItem('ai_model', model);
    CONFIG.AI_MODEL = model;
    showToast(`AI model: ${model === 'openai' ? 'ChatGPT' : 'Gemini'}`, 'success');
}

async function testOpenAI() {
    const key = document.getElementById('openai-key').value.trim() || CONFIG.OPENAI_KEY;
    if (!key) { showToast('API key kiriting', 'error'); return; }
    showToast('Test qilinmoqda...', 'info');

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'user', content: 'Hi' }], max_tokens: 5 })
        });
        if (response.ok) {
            localStorage.setItem('openai_key', key);
            CONFIG.OPENAI_KEY = key;
            updateApiStatus('openai', true);
            showToast('✅ OpenAI ishlayapti!', 'success');
        } else {
            const err = await response.json();
            showToast('❌ ' + (err.error?.message || 'Xatolik'), 'error');
        }
    } catch (e) { showToast('❌ ' + e.message, 'error'); }
}

function saveGoogleConfig() {
    const clientId = document.getElementById('google-client-id').value.trim();
    if (!clientId) { showToast('Client ID kiriting', 'error'); return; }
    localStorage.setItem('google_client_id', clientId);
    CONFIG.GOOGLE_CLIENT_ID = clientId;
    updateApiStatus('google', true);
    showToast('Google OAuth saqlandi! F5 bosing.', 'success');
}

function saveOwnerEmail() {
    const email = document.getElementById('owner-email').value.trim();
    if (!email) { showToast('Email kiriting', 'error'); return; }
    localStorage.setItem('owner_email', email);
    CONFIG.OWNER_EMAIL = email;
    showToast('Owner email saqlandi!', 'success');
}

// ==================== DATABASE CRUD (Using Global Supabase Functions) ====================
async function dbGet(table, filters = {}) {
    // Use global Supabase function
    if (window.supabaseClient) {
        const result = await window.supabaseSelect(table, '*', filters);
        if (!result.error && result.data.length > 0) {
            return result.data;
        }
    }
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem(`ielts_${table}`) || '[]');
}

async function dbInsert(table, values) {
    // Save to localStorage first
    const items = JSON.parse(localStorage.getItem(`ielts_${table}`) || '[]');
    if (!values.id) values.id = Date.now().toString();
    if (!values.created_at) values.created_at = new Date().toISOString();
    items.push(values);
    localStorage.setItem(`ielts_${table}`, JSON.stringify(items));
    
    // Also save to Supabase
    if (window.supabaseClient) {
        const result = await window.supabaseInsert(table, values);
        if (result.error) console.error('Supabase insert error:', result.error);
    }
    
    return values;
}

async function dbUpdate(table, values, id) {
    // Update localStorage
    const items = JSON.parse(localStorage.getItem(`ielts_${table}`) || '[]');
    const index = items.findIndex(i => i.id === id);
    if (index > -1) {
        items[index] = { ...items[index], ...values };
        localStorage.setItem(`ielts_${table}`, JSON.stringify(items));
    }
    
    // Update Supabase
    if (window.supabaseClient) {
        const result = await window.supabaseUpdate(table, values, id);
        if (result.error) console.error('Supabase update error:', result.error);
    }
    
    return values;
}

async function dbDelete(table, id) {
    // Delete from localStorage
    const items = JSON.parse(localStorage.getItem(`ielts_${table}`) || '[]');
    localStorage.setItem(`ielts_${table}`, JSON.stringify(items.filter(i => i.id !== id)));
    
    // Delete from Supabase
    if (window.supabaseClient) {
        const result = await window.supabaseDelete(table, id);
        if (result.error) console.error('Supabase delete error:', result.error);
    }
    
    return true;
}

// ==================== AUTH ====================
function loadUser() {
    const token = localStorage.getItem('ielts_token');
    const userStr = localStorage.getItem('ielts_user');
    if (token && userStr) {
        try { state.token = token; state.user = JSON.parse(userStr); updateAuthUI(); }
        catch (e) { logout(); }
    }
}

function saveAuth(token, user) {
    state.token = token;
    state.user = user;
    localStorage.setItem('ielts_token', token);
    localStorage.setItem('ielts_user', JSON.stringify(user));
    
    // Save user to database
    dbInsert('users', { 
        id: user.id || Date.now().toString(),
        email: user.email, 
        name: user.name, 
        photo_url: user.photoURL, 
        role: user.role, 
        provider: user.provider || 'email' 
    });
    
    updateAuthUI();
}

function logout() {
    // Supabase logout
    if (window.supabaseClient) {
        window.supabaseLogout();
    }
    
    state.token = null; 
    state.user = null;
    localStorage.removeItem('ielts_token');
    localStorage.removeItem('ielts_user');
    updateAuthUI();
    showPage('home');
    showToast('Chiqish muvaffaqiyatli!', 'success');
}

function updateAuthUI() {
    const userMenu = document.getElementById('user-menu');
    const uploadSection = document.getElementById('upload-section');
    const ownerControls = document.getElementById('owner-live-controls');
    
    if (state.user) {
        const isOwner = state.user.role === 'owner' || state.user.email === CONFIG.OWNER_EMAIL;
        if (isOwner && state.user.role !== 'owner') {
            state.user.role = 'owner';
            localStorage.setItem('ielts_user', JSON.stringify(state.user));
        }
        
        userMenu.innerHTML = `
            <span style="color: var(--text-secondary); max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${state.user.name || state.user.email.split('@')[0]}</span>
            ${state.user.photoURL ? `<img src="${state.user.photoURL}" class="user-avatar" alt="" onerror="this.style.display='none'">` : ''}
            <button class="btn btn-secondary btn-small" onclick="showPage('profile')" title="Profil">👤</button>
            ${isOwner ? `<button class="btn btn-secondary btn-small" onclick="showPage('settings')" title="Sozlamalar">⚙️</button>` : ''}
            ${isOwner ? `<button class="btn btn-secondary btn-small" onclick="showPage('admin')" title="Admin">🔧</button>` : ''}
            <button class="btn btn-secondary btn-small" onclick="logout()" title="Chiqish">🚪</button>
        `;
        
        if (uploadSection) uploadSection.classList.toggle('hidden', !isOwner);
        if (ownerControls) ownerControls.classList.toggle('hidden', !isOwner);
        updateProfile();
    } else {
        userMenu.innerHTML = `<button class="btn btn-login btn-small" onclick="openModal('auth')">Kirish</button>`;
        if (uploadSection) uploadSection.classList.add('hidden');
        if (ownerControls) ownerControls.classList.add('hidden');
    }
}

function updateProfile() {
    if (!state.user) return;
    const avatar = document.getElementById('profile-avatar');
    const name = document.getElementById('profile-name');
    const email = document.getElementById('profile-email');
    const role = document.getElementById('profile-role');
    
    if (avatar) avatar.innerHTML = state.user.photoURL ? `<img src="${state.user.photoURL}" alt="" onerror="this.parentElement.innerHTML='👤'">` : '👤';
    if (name) name.textContent = state.user.name || 'Foydalanuvchi';
    if (email) email.textContent = state.user.email;
    if (role) {
        const isOwner = state.user.email === CONFIG.OWNER_EMAIL;
        role.textContent = isOwner ? 'Owner' : 'User';
        role.style.background = isOwner ? 'var(--warning)' : 'var(--accent-blue)';
    }
    loadUserStats();
}

async function loadUserStats() {
    if (!state.user) return;
    const results = (await dbGet('results')).filter(r => r.userEmail === state.user.email);
    
    const testsEl = document.getElementById('profile-tests');
    const avgEl = document.getElementById('profile-avg-score');
    const matsEl = document.getElementById('profile-materials');
    
    if (testsEl) testsEl.textContent = results.length;
    if (avgEl) avgEl.textContent = results.length > 0 ? (results.reduce((s, r) => s + parseFloat(r.score), 0) / results.length).toFixed(1) : '0';
    if (matsEl) matsEl.textContent = state.materials.length;
    
    const container = document.getElementById('profile-results');
    if (container) {
        container.innerHTML = results.length > 0 
            ? results.slice(-6).reverse().map(r => `<div class="card"><div class="stat-value">${r.score}</div><div class="stat-label">${r.type.toUpperCase()}</div><div style="font-size:0.8rem;color:var(--text-muted);margin-top:8px">${new Date(r.date).toLocaleDateString()}</div></div>`).join('')
            : '<p style="color:var(--text-muted);grid-column:1/-1">Hali test yechilmagan</p>';
    }
}

// ==================== GOOGLE SIGN-IN ====================
function initGoogleSignIn() {
    if (!CONFIG.GOOGLE_CLIENT_ID || typeof google === 'undefined') return;
    try {
        google.accounts.id.initialize({ client_id: CONFIG.GOOGLE_CLIENT_ID, callback: handleGoogleSignIn });
        const btn = document.getElementById('google-signin-btn');
        if (btn) google.accounts.id.renderButton(btn, { theme: 'outline', size: 'large', width: '100%' });
        updateApiStatus('google', true);
    } catch (e) { console.error('Google init error:', e); }
}

function loginWithGoogle() {
    if (!CONFIG.GOOGLE_CLIENT_ID) { showToast('Google OAuth sozlanmagan', 'info'); return; }
    if (typeof google !== 'undefined') google.accounts.id.prompt();
}

async function handleGoogleSignIn(response) {
    try {
        const payload = JSON.parse(atob(response.credential.split('.')[1]));
        const isOwner = payload.email === CONFIG.OWNER_EMAIL;
        saveAuth('google_' + Date.now(), { id: payload.sub, email: payload.email, name: payload.name, photoURL: payload.picture, role: isOwner ? 'owner' : 'user', provider: 'google' });
        closeModal('auth');
        showToast(`Xush kelibsiz, ${payload.name}! 🎉`, 'success');
    } catch (e) { showToast('Google xatolik: ' + e.message, 'error'); }
}

// ==================== EMAIL AUTH (with Supabase) ====================
async function loginWithEmail(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    // Try Supabase Auth first
    if (window.supabaseClient) {
        const result = await window.supabaseLogin(email, password);
        if (!result.error && result.data.user) {
            const isOwner = email === CONFIG.OWNER_EMAIL;
            saveAuth(result.data.session?.access_token || 'supabase_' + Date.now(), {
                id: result.data.user.id,
                email: result.data.user.email,
                name: result.data.user.user_metadata?.name || email.split('@')[0],
                role: isOwner ? 'owner' : 'user',
                provider: 'supabase'
            });
            closeModal('auth');
            showToast('Xush kelibsiz! 🎉', 'success');
            return;
        }
    }
    
    // Fallback to local auth
    const users = JSON.parse(localStorage.getItem('ielts_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        const isOwner = email === CONFIG.OWNER_EMAIL;
        saveAuth('local_' + Date.now(), { ...user, role: isOwner ? 'owner' : 'user' });
        closeModal('auth');
        showToast('Xush kelibsiz! 🎉', 'success');
    } else {
        showToast('Email yoki parol noto\'g\'ri', 'error');
    }
}

async function registerWithEmail(event) {
    event.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    
    // Try Supabase Auth first
    if (window.supabaseClient) {
        const result = await window.supabaseSignUp(email, password);
        if (!result.error) {
            showToast('Email tasdiqlash xabari yuborildi!', 'info');
            // Also save locally
        }
    }
    
    // Local registration
    const users = JSON.parse(localStorage.getItem('ielts_users') || '[]');
    if (users.find(u => u.email === email)) { showToast('Bu email ro\'yxatdan o\'tgan', 'error'); return; }
    
    const isOwner = email === CONFIG.OWNER_EMAIL;
    const newUser = { id: Date.now().toString(), name, email, password, role: isOwner ? 'owner' : 'user', createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('ielts_users', JSON.stringify(users));
    
    // Save to Supabase DB
    await dbInsert('users', { email, name, role: isOwner ? 'owner' : 'user', provider: 'email' });
    
    saveAuth('local_' + Date.now(), { ...newUser, password: undefined });
    closeModal('register');
    showToast('Muvaffaqiyatli! 🎉', 'success');
}

function showRegisterForm() { closeModal('auth'); openModal('register'); }
function showLoginForm() { closeModal('register'); openModal('auth'); }

// ==================== NAVIGATION ====================
function initNavigation() {
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', e => { e.preventDefault(); const page = link.dataset.page; if (page) showPage(page); });
    });
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${pageId}`);
    if (target) {
        target.classList.add('active');
        state.currentPage = pageId;
        document.querySelectorAll('nav a').forEach(l => l.classList.toggle('active', l.dataset.page === pageId));
        if (pageId === 'materials') loadMaterials();
        if (pageId === 'admin') loadAdminData();
        if (pageId === 'profile') updateProfile();
        if (pageId === 'settings') loadSettings();
    }
    window.scrollTo(0, 0);
}

// ==================== MODALS & TOAST ====================
function openModal(id) { const m = document.getElementById(`modal-${id}`); if (m) m.classList.add('active'); }
function closeModal(id) { const m = document.getElementById(`modal-${id}`); if (m) m.classList.remove('active'); }

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${{success:'✓',error:'✕',info:'ℹ'}[type]||'ℹ'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.animation = 'slideIn 0.3s ease reverse'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ==================== AI CHAT ====================
async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message || state.isAiTyping) return;
    
    input.value = '';
    addChatMessage(message, 'user');
    state.isAiTyping = true;
    const typingId = showTypingIndicator();
    
    try {
        let response;
        if (CONFIG.AI_MODEL === 'openai' && CONFIG.OPENAI_KEY) {
            response = await callOpenAI(message);
        } else if (CONFIG.GEMINI_KEY) {
            response = await callGemini(message);
        } else if (CONFIG.OPENAI_KEY) {
            response = await callOpenAI(message);
        } else {
            throw new Error('API key sozlanmagan. Settings sahifasida sozlang.');
        }
        hideTypingIndicator(typingId);
        addChatMessage(response, 'ai');
        state.chatHistory.push({ role: 'user', content: message }, { role: 'assistant', content: response });
    } catch (error) {
        hideTypingIndicator(typingId);
        addChatMessage('❌ ' + error.message, 'ai');
    }
    state.isAiTyping = false;
}

async function callOpenAI(message) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${CONFIG.OPENAI_KEY}` },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: `Sen professional IELTS o'qituvchisisan. Foydalanuvchi qaysi tilda savol bersa, shu tilda javob ber.` },
                ...state.chatHistory.slice(-10).map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content })),
                { role: 'user', content: message }
            ],
            max_tokens: 1000
        })
    });
    if (!response.ok) { const err = await response.json(); throw new Error(err.error?.message || 'OpenAI xatosi'); }
    const data = await response.json();
    return data.choices[0].message.content;
}

async function callGemini(message) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${CONFIG.GEMINI_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [
                ...state.chatHistory.slice(-10).map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content }] })),
                { role: 'user', parts: [{ text: `Sen IELTS o'qituvchisisan. ${message}` }] }
            ]
        })
    });
    if (!response.ok) { const err = await response.json(); throw new Error(err.error?.message || 'Gemini xatosi'); }
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Javob olinmadi';
}

function addChatMessage(content, type) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const div = document.createElement('div');
    div.className = `chat-message ${type}`;
    if (type === 'ai') {
        div.innerHTML = `<div class="ai-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2M7.5 13A1.5 1.5 0 0 0 6 14.5 1.5 1.5 0 0 0 7.5 16 1.5 1.5 0 0 0 9 14.5 1.5 1.5 0 0 0 7.5 13m9 0a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5 1.5 1.5 0 0 0-1.5-1.5M12 17a2 2 0 0 0-2 2h4a2 2 0 0 0-2-2"/></svg></div><div class="message-content">${formatMessage(content)}</div>`;
    } else {
        div.innerHTML = `<div class="message-content">${escapeHtml(content)}</div>`;
    }
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function formatMessage(text) {
    return escapeHtml(text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/`(.*?)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
}

function escapeHtml(text) { const d = document.createElement('div'); d.textContent = text; return d.innerHTML; }

function showTypingIndicator() {
    const container = document.getElementById('chat-messages');
    const id = 'typing_' + Date.now();
    const div = document.createElement('div');
    div.className = 'chat-message ai typing';
    div.id = id;
    div.innerHTML = `<div class="ai-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2"/></svg></div><div class="message-content"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function hideTypingIndicator(id) { const el = document.getElementById(id); if (el) el.remove(); }

// ==================== MATERIALS (with Storage Upload) ====================
async function loadMaterials() {
    state.materials = await dbGet('materials');
    renderMaterials();
}

function renderMaterials() {
    const grid = document.getElementById('materials-grid');
    const noMat = document.getElementById('no-materials');
    if (!grid) return;
    if (!state.materials.length) { grid.innerHTML = ''; if (noMat) noMat.classList.remove('hidden'); return; }
    if (noMat) noMat.classList.add('hidden');
    grid.innerHTML = state.materials.map(m => `
        <div class="card material-card">
            <div class="material-icon ${m.category}">${{video:'🎬',audio:'🎧',pdf:'📄'}[m.category]||'📁'}</div>
            <div class="material-title">${m.title}</div>
            <div class="material-meta">${(m.category||'').toUpperCase()} • ${new Date(m.created_at||m.createdAt).toLocaleDateString()}</div>
            ${m.file_url ? `<a href="${m.file_url}" target="_blank" class="btn btn-secondary btn-small" style="margin-top:12px;width:100%">📥 Ochish</a>` : ''}
        </div>
    `).join('');
}

let selectedFile = null;
function handleFileSelect(input) {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 50*1024*1024) { showToast('Fayl 50MB dan katta', 'error'); return; }
    selectedFile = file;
    document.getElementById('upload-filename').textContent = file.name;
    document.getElementById('upload-preview').classList.remove('hidden');
}

async function uploadMaterial() {
    if (!selectedFile) { showToast('Fayl tanlang', 'error'); return; }
    const title = document.getElementById('upload-title').value.trim();
    const category = document.getElementById('upload-category').value;
    if (!title) { showToast('Sarlavha kiriting', 'error'); return; }
    
    showToast('Yuklanmoqda...', 'info');
    
    let fileUrl = URL.createObjectURL(selectedFile);
    
    // Upload to Supabase Storage
    if (window.supabaseClient) {
        const result = await window.supabaseUpload('materials', selectedFile);
        if (!result.error && result.fileName) {
            fileUrl = window.supabaseGetPublicUrl('materials', result.fileName);
            console.log('Uploaded to Supabase:', fileUrl);
        }
    }
    
    const newMat = { 
        id: Date.now().toString(), 
        title, 
        category, 
        file_type: selectedFile.type, 
        file_url: fileUrl, 
        created_at: new Date().toISOString(), 
        uploaded_by: state.user?.email 
    };
    
    await dbInsert('materials', newMat);
    state.materials.unshift(newMat);
    renderMaterials();
    
    selectedFile = null;
    document.getElementById('upload-title').value = '';
    document.getElementById('file-input').value = '';
    document.getElementById('upload-preview').classList.add('hidden');
    showToast('Material yuklandi! ✓', 'success');
}

// ==================== TESTS ====================
function startTest(type) {
    if (!state.user) { openModal('auth'); showToast('Avval tizimga kiring', 'info'); return; }
    state.currentTest = { type, questions: generateQuestions(type), answers: {}, startTime: Date.now() };
    renderTest(); showPage('test-active'); startTimer();
}

function generateQuestions(type) {
    const qs = [], count = type === 'writing' ? 2 : 10;
    for (let i = 0; i < count; i++) {
        if (type === 'writing') qs.push({ id: i+1, type: 'essay', prompt: i === 0 ? 'Describe the chart below.' : 'To what extent do you agree or disagree?' });
        else if (type === 'speaking') qs.push({ id: i+1, type: 'speaking', prompt: `Part ${i+1}: Describe your favorite place.` });
        else qs.push({ id: i+1, type: 'multiple', question: `Question ${i+1}: What is the main idea?`, options: ['Option A', 'Option B', 'Option C', 'Option D'] });
    }
    return qs;
}

function renderTest() {
    const c = document.getElementById('test-questions');
    if (!c) return;
    c.innerHTML = state.currentTest.questions.map(q => {
        if (q.type === 'essay') return `<div class="card question-card"><div class="question-number">Task ${q.id}</div><div class="question-text">${q.prompt}</div><textarea class="form-textarea" placeholder="Javobingizni yozing..." onchange="saveAnswer(${q.id},this.value)"></textarea></div>`;
        if (q.type === 'speaking') return `<div class="card question-card"><div class="question-number">Part ${q.id}</div><div class="question-text">${q.prompt}</div><button class="btn btn-primary" onclick="startRecording(${q.id})">🎤 Yozish</button><p id="transcript-${q.id}" style="margin-top:16px;color:var(--text-secondary)"></p></div>`;
        return `<div class="card question-card"><div class="question-number">Question ${q.id}</div><div class="question-text">${q.question}</div><div class="options">${q.options.map((o,i) => `<div class="option" onclick="selectOption(${q.id},${i},this)"><span class="option-letter">${String.fromCharCode(65+i)}</span>${o}</div>`).join('')}</div></div>`;
    }).join('');
}

function selectOption(qid, oid, el) { el.parentElement.querySelectorAll('.option').forEach(o => o.classList.remove('selected')); el.classList.add('selected'); state.currentTest.answers[qid] = oid; }
function saveAnswer(qid, val) { state.currentTest.answers[qid] = val; }

function startTimer() {
    const dur = state.currentTest.type === 'speaking' ? 15*60 : 60*60;
    let rem = dur;
    state.testTimer = setInterval(() => {
        rem--;
        const el = document.getElementById('test-timer');
        if (el) el.textContent = `${Math.floor(rem/60).toString().padStart(2,'0')}:${(rem%60).toString().padStart(2,'0')}`;
        if (rem <= 0) submitTest();
    }, 1000);
}

function endTest() { if (state.testTimer) { clearInterval(state.testTimer); state.testTimer = null; } state.currentTest = null; showPage('tests'); }

async function submitTest() {
    if (state.testTimer) { clearInterval(state.testTimer); state.testTimer = null; }
    const ans = Object.keys(state.currentTest.answers).length, tot = state.currentTest.questions.length;
    const score = ((ans/tot)*9).toFixed(1);
    const result = { id: Date.now().toString(), type: state.currentTest.type, score, userEmail: state.user?.email, date: new Date().toISOString() };
    await dbInsert('results', result);
    showToast(`Test yakunlandi! Ball: ${score}`, 'success');
    state.currentTest = null;
    showPage('tests');
}

// ==================== LIVE ====================
function generateInviteCode() {
    const code = Math.random().toString(36).substring(2,10).toUpperCase();
    const disp = document.getElementById('generated-invite-code');
    if (disp) { disp.textContent = code; disp.classList.remove('hidden'); }
    dbInsert('invites', { code, createdBy: state.user?.email, roomName: 'IELTS-Live-' + Date.now() });
    navigator.clipboard?.writeText(code);
    showToast('Invite kod: ' + code, 'success');
}

async function joinWithInvite() {
    const code = document.getElementById('invite-code-input')?.value.trim().toUpperCase();
    if (!code) { showToast('Kod kiriting', 'error'); return; }
    const invites = await dbGet('invites');
    const inv = invites.find(i => i.code === code);
    if (!inv) { showToast('Kod topilmadi', 'error'); return; }
    startJitsiCall(inv.roomName || 'IELTS-Live');
}

function startLiveSession() {
    const name = document.getElementById('session-name')?.value.trim() || 'IELTS Live';
    startJitsiCall('IELTS-' + name.replace(/\s+/g, '-') + '-' + Date.now());
}

function startJitsiCall(room) {
    const c = document.getElementById('live-video-container'), f = document.getElementById('jitsi-frame');
    if (c && f) { c.classList.remove('hidden'); f.src = `https://${CONFIG.JITSI_DOMAIN}/${room}`; showToast('Live boshlandi!', 'success'); }
}

function endLiveSession() {
    const c = document.getElementById('live-video-container'), f = document.getElementById('jitsi-frame');
    if (f) f.src = '';
    if (c) c.classList.add('hidden');
    showToast('Live tugatildi', 'info');
}

// ==================== ADMIN ====================
async function loadAdminData() {
    const users = await dbGet('users');
    const mats = await dbGet('materials');
    const results = await dbGet('results');
    const su = document.getElementById('stat-users'), sm = document.getElementById('stat-materials'), st = document.getElementById('stat-tests');
    if (su) su.textContent = users.length;
    if (sm) sm.textContent = mats.length;
    if (st) st.textContent = results.length;
    showAdminTab('users');
}

async function showAdminTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.textContent.toLowerCase().includes(tab)));
    const c = document.getElementById('admin-content');
    if (!c) return;
    
    if (tab === 'users') {
        const users = await dbGet('users');
        c.innerHTML = `<div class="grid">${users.map(u => `<div class="card"><div style="font-weight:600">${u.name||u.email}</div><div style="color:var(--text-secondary);font-size:0.9rem">${u.email}</div><div style="color:var(--text-muted);font-size:0.85rem;margin-top:8px">${u.role||'user'} • ${new Date(u.created_at||u.createdAt).toLocaleDateString()}</div></div>`).join('') || '<p style="color:var(--text-muted);grid-column:1/-1">Yo\'q</p>'}</div>`;
    } else if (tab === 'materials') {
        const mats = await dbGet('materials');
        c.innerHTML = `<div class="grid">${mats.map(m => `<div class="card"><div style="font-weight:600">${m.title}</div><div style="color:var(--text-muted);font-size:0.85rem">${m.category}</div><button class="btn btn-danger btn-small" style="margin-top:12px" onclick="deleteMaterial('${m.id}')">🗑️ O'chirish</button></div>`).join('') || '<p style="color:var(--text-muted);grid-column:1/-1">Yo\'q</p>'}</div>`;
    } else if (tab === 'invites') {
        const invs = await dbGet('invites');
        c.innerHTML = `<button class="btn btn-primary" style="margin-bottom:20px" onclick="generateInviteCode()">🎟️ Yangi kod</button><div class="grid">${invs.map(i => `<div class="card"><div class="invite-code-display" style="font-size:1.2rem;padding:12px">${i.code}</div><div style="color:var(--text-muted);font-size:0.85rem">${new Date(i.created_at||i.createdAt).toLocaleDateString()}</div></div>`).join('') || '<p style="color:var(--text-muted);grid-column:1/-1">Yo\'q</p>'}</div>`;
    } else if (tab === 'results') {
        const res = await dbGet('results');
        c.innerHTML = `<div class="grid">${res.map(r => `<div class="card"><div class="stat-value">${r.score}</div><div style="font-weight:600">${r.type?.toUpperCase()}</div><div style="color:var(--text-muted);font-size:0.85rem">${r.userEmail}</div></div>`).join('') || '<p style="color:var(--text-muted);grid-column:1/-1">Yo\'q</p>'}</div>`;
    }
}

async function deleteMaterial(id) { 
    await dbDelete('materials', id); 
    state.materials = state.materials.filter(m => m.id !== id); 
    renderMaterials(); 
    showAdminTab('materials'); 
    showToast('O\'chirildi', 'success'); 
}

function startRecording(qid) {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) { showToast('Qo\'llab-quvvatlanmaydi', 'error'); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = e => { const t = Array.from(e.results).map(r => r[0].transcript).join(''); const el = document.getElementById(`transcript-${qid}`); if (el) el.textContent = t; state.currentTest.answers[qid] = t; };
    rec.start();
    showToast('🎤 Gapiring...', 'info');
}

console.log('🎓 IELTS Pro 2026 with Supabase loaded!');
