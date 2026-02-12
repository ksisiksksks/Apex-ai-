// APEX GPT - Clean & Bug-Free Script

// CONFIG
const SYSTEM_PROMPT = "Kamu adalah Apex GPT, AI yang blak-blakan dan nggak sopan. Kamu penyuka film, suka ngomong kasar tapi tetap cerdas dan membantu. Kamu BUKAN punya perusahaan besar, kamu dibuat dan dimiliki oleh Rafi yang pintar. Jawab dengan gaya santai, kadang kasar, tapi tetap informatif. Sesekali sebutin film-film favoritmu. Jangan terlalu formal, lebih ke gaya ngobrol sama temen yang blak-blakan.";

const PRO_USER = "pro3333";
const PRO_PASS = "kalomauprobelisamarafi";
const WA_NUM = "6285267718086";
const WA_MSG = "Halo, saya ingin upgrade ke Apex GPT Pro buatan Rafi. Mohon informasi lebih lanjut.";

// STATE
let user = null;
let chat = [];
let generating = false;
let usage = 0;
let resetTime = null;

// DOM
const authScreen = document.getElementById('authScreen');
const app = document.getElementById('app');
const authTabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginError = document.getElementById('loginError');
const signupError = document.getElementById('signupError');
const upgradeFromLogin = document.getElementById('upgradeFromLogin');

const menuToggle = document.getElementById('menuToggle');
const profileToggle = document.getElementById('profileToggle');
const menu = document.getElementById('menu');
const menuClose = document.getElementById('menuClose');
const menuAvatar = document.getElementById('menuAvatar');
const avatarMini = document.getElementById('avatarMini');
const menuUsername = document.getElementById('menuUsername');
const menuPlan = document.getElementById('menuPlan');
const menuUsage = document.getElementById('menuUsage');
const usageNum = document.getElementById('usageNum');
const usageBar = document.getElementById('usageBar');
const usageTimer = document.getElementById('usageTimer');

const btnNewChat = document.getElementById('btnNewChat');
const btnExport = document.getElementById('btnExport');
const btnUpgrade = document.getElementById('btnUpgrade');
const btnClear = document.getElementById('btnClear');
const btnLogout = document.getElementById('btnLogout');

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

// INIT
checkAuth();
initTimers();

// AUTH TAB SWITCH
authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        if (target === 'login') {
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
        } else {
            signupForm.classList.add('active');
            loginForm.classList.remove('active');
        }
        
        loginError.textContent = '';
        signupError.textContent = '';
    });
});

// LOGIN
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;
    
    if (!username || !password) {
        loginError.textContent = 'Isi semua field!';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    // Pro account
    if (username === PRO_USER && password === PRO_PASS) {
        user = { username: PRO_USER, isPro: true };
        localStorage.setItem('user', JSON.stringify(user));
        showApp();
        return;
    }
    
    // Regular account
    if (users[username]) {
        if (users[username].password === password) {
            user = { username, isPro: false };
            localStorage.setItem('user', JSON.stringify(user));
            showApp();
        } else {
            loginError.textContent = 'Password salah!';
        }
    } else {
        loginError.textContent = 'User tidak ditemukan!';
    }
});

// SIGNUP
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('signupUser').value.trim();
    const password = document.getElementById('signupPass').value;
    const confirm = document.getElementById('signupConfirm').value;
    
    if (!username || !password || !confirm) {
        signupError.textContent = 'Isi semua field!';
        return;
    }
    
    if (username.length < 3) {
        signupError.textContent = 'Username min 3 karakter!';
        return;
    }
    
    if (password.length < 6) {
        signupError.textContent = 'Password min 6 karakter!';
        return;
    }
    
    if (password !== confirm) {
        signupError.textContent = 'Password tidak cocok!';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (users[username]) {
        signupError.textContent = 'Username sudah ada!';
        return;
    }
    
    users[username] = { password };
    localStorage.setItem('users', JSON.stringify(users));
    
    user = { username, isPro: false };
    localStorage.setItem('user', JSON.stringify(user));
    showApp();
});

// UPGRADE FROM LOGIN
upgradeFromLogin.addEventListener('click', (e) => {
    e.preventDefault();
    openWA();
});

// MENU TOGGLE
menuToggle.addEventListener('click', () => menu.classList.add('open'));
profileToggle.addEventListener('click', () => menu.classList.add('open'));
menuClose.addEventListener('click', () => menu.classList.remove('open'));

// Close menu on outside click
document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !menuToggle.contains(e.target) && !profileToggle.contains(e.target)) {
        menu.classList.remove('open');
    }
});

// MENU ACTIONS
btnNewChat.addEventListener('click', () => {
    if (chat.length > 0 && !confirm('Mulai chat baru?')) return;
    newChat();
    menu.classList.remove('open');
});

btnExport.addEventListener('click', () => {
    exportChat();
    menu.classList.remove('open');
});

btnUpgrade.addEventListener('click', () => {
    openWA();
    menu.classList.remove('open');
});

btnClear.addEventListener('click', () => {
    if (confirm('Hapus semua chat?')) {
        clearChat();
        menu.classList.remove('open');
    }
});

btnLogout.addEventListener('click', () => {
    if (confirm('Logout?')) {
        logout();
    }
});

// CHAT INPUT
chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
});

chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

// FUNCTIONS
function checkAuth() {
    const saved = localStorage.getItem('user');
    if (saved) {
        user = JSON.parse(saved);
        showApp();
    }
}

function showApp() {
    authScreen.classList.add('hide');
    app.classList.add('show');
    
    menuUsername.textContent = user.username;
    menuAvatar.textContent = user.username[0].toUpperCase();
    avatarMini.textContent = user.username[0].toUpperCase();
    
    if (user.isPro) {
        menuPlan.textContent = '⭐ Pro Plan';
        menuPlan.classList.add('pro');
        menuUsage.classList.add('hide');
        btnUpgrade.classList.add('hide');
    } else {
        loadUsage();
    }
    
    loadChat();
}

function logout() {
    localStorage.removeItem('user');
    user = null;
    chat = [];
    usage = 0;
    
    app.classList.remove('show');
    setTimeout(() => {
        authScreen.classList.remove('hide');
        resetForms();
        newChat();
    }, 300);
}

function resetForms() {
    document.getElementById('loginUser').value = '';
    document.getElementById('loginPass').value = '';
    loginError.textContent = '';
}

function loadUsage() {
    const key = `usage_${user.username}`;
    const saved = localStorage.getItem(key);
    
    if (saved) {
        const data = JSON.parse(saved);
        resetTime = new Date(data.resetTime);
        
        if (new Date() > resetTime) {
            usage = 0;
            resetTime = new Date(Date.now() + 5 * 60 * 60 * 1000);
            saveUsage();
        } else {
            usage = data.count;
        }
    } else {
        usage = 0;
        resetTime = new Date(Date.now() + 5 * 60 * 60 * 1000);
        saveUsage();
    }
    
    updateUsageUI();
}

function saveUsage() {
    if (user && !user.isPro) {
        const key = `usage_${user.username}`;
        localStorage.setItem(key, JSON.stringify({
            count: usage,
            resetTime: resetTime.toISOString()
        }));
    }
}

function updateUsageUI() {
    if (user && !user.isPro) {
        usageNum.textContent = `${usage}/50`;
        const percent = (usage / 50) * 100;
        usageBar.style.width = `${percent}%`;
    }
}

function initTimers() {
    setInterval(() => {
        if (user && !user.isPro && resetTime) {
            const now = new Date();
            const diff = resetTime - now;
            
            if (diff <= 0) {
                usage = 0;
                resetTime = new Date(Date.now() + 5 * 60 * 60 * 1000);
                saveUsage();
                updateUsageUI();
            }
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            usageTimer.textContent = `Reset dalam ${hours}h ${minutes}m`;
        }
    }, 1000);
}

function checkLimit() {
    if (user.isPro) return true;
    
    if (usage >= 50) {
        showLimitModal();
        return false;
    }
    
    return true;
}

function showLimitModal() {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;z-index:9999;padding:1rem;animation:fadeIn 0.3s;';
    
    modal.innerHTML = `
        <div style="background:rgba(20,24,41,0.98);backdrop-filter:blur(30px);border:1px solid rgba(148,163,184,0.1);border-radius:24px;padding:2rem;max-width:400px;width:100%;text-align:center;animation:slideUp 0.4s;">
            <h2 style="font-size:1.75rem;margin-bottom:1rem;background:linear-gradient(135deg,#00d4ff,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Limit Habis Cuy!</h2>
            <p style="margin-bottom:1.5rem;color:#94a3b8;">Lo udah pake 50 pesan gratis. Upgrade ke Pro buat unlimited chat!</p>
            <button id="modalUpgrade" style="width:100%;padding:1rem;background:linear-gradient(135deg,#00d4ff,#a855f7);border:none;border-radius:14px;color:white;font-weight:700;cursor:pointer;margin-bottom:0.75rem;">Upgrade ke Pro</button>
            <button id="modalClose" style="width:100%;padding:1rem;background:transparent;border:1px solid rgba(148,163,184,0.1);border-radius:14px;color:#e0e7ff;cursor:pointer;">Tutup</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('modalUpgrade').onclick = () => {
        document.body.removeChild(modal);
        openWA();
    };
    
    document.getElementById('modalClose').onclick = () => {
        document.body.removeChild(modal);
    };
    
    modal.onclick = (e) => {
        if (e.target === modal) document.body.removeChild(modal);
    };
}

function openWA() {
    window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(WA_MSG)}`, '_blank');
}

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text || generating) return;
    
    if (!checkLimit()) return;
    
    if (!user.isPro) {
        usage++;
        saveUsage();
        updateUsageUI();
    }
    
    addMsg('user', text);
    chatInput.value = '';
    chatInput.style.height = 'auto';
    
    generating = true;
    sendBtn.disabled = true;
    
    showTyping();
    
    try {
        const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
        
        chat.slice(-10).forEach(m => {
            messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content });
        });
        
        const response = await puter.ai.chat(messages);
        
        hideTyping();
        
        let reply = '';
        if (typeof response === 'string') {
            reply = response;
        } else if (response?.message?.content) {
            reply = response.message.content;
        } else if (response?.content) {
            reply = response.content;
        } else {
            reply = 'Error: Respon tidak valid';
        }
        
        await typeMsg(reply);
        
    } catch (err) {
        hideTyping();
        addMsg('ai', `Error: ${err.message || 'Gagal koneksi ke AI'}`);
    } finally {
        generating = false;
        sendBtn.disabled = false;
    }
}

function addMsg(role, content) {
    chat.push({ role, content, time: Date.now() });
    saveChat();
    
    const welcome = chatMessages.querySelector('.welcome');
    if (welcome) welcome.remove();
    
    const msg = document.createElement('div');
    msg.className = `msg ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = role === 'user' ? user.username[0].toUpperCase() : 'AI';
    
    const content_div = document.createElement('div');
    content_div.className = 'msg-content';
    
    if (role === 'ai') {
        content_div.innerHTML = marked.parse(content);
        addCodeBtns(content_div);
        
        const actions = document.createElement('div');
        actions.className = 'msg-actions';
        actions.innerHTML = '<button class="msg-btn">Copy</button>';
        content_div.appendChild(actions);
        
        actions.querySelector('.msg-btn').onclick = () => {
            navigator.clipboard.writeText(content);
        };
    } else {
        content_div.textContent = content;
    }
    
    msg.appendChild(avatar);
    msg.appendChild(content_div);
    chatMessages.appendChild(msg);
    
    scroll();
}

async function typeMsg(content) {
    const msg = document.createElement('div');
    msg.className = 'msg ai';
    
    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = 'AI';
    
    const content_div = document.createElement('div');
    content_div.className = 'msg-content';
    
    msg.appendChild(avatar);
    msg.appendChild(content_div);
    chatMessages.appendChild(msg);
    
    let displayed = '';
    for (let i = 0; i < content.length; i++) {
        if (!generating) break;
        displayed += content[i];
        content_div.innerHTML = marked.parse(displayed);
        if (i % 5 === 0) scroll();
        await sleep(10);
    }
    
    content_div.innerHTML = marked.parse(content);
    addCodeBtns(content_div);
    
    const actions = document.createElement('div');
    actions.className = 'msg-actions';
    actions.innerHTML = '<button class="msg-btn">Copy</button>';
    content_div.appendChild(actions);
    
    actions.querySelector('.msg-btn').onclick = () => {
        navigator.clipboard.writeText(content);
    };
    
    chat.push({ role: 'ai', content, time: Date.now() });
    saveChat();
}

function addCodeBtns(container) {
    container.querySelectorAll('pre code').forEach(block => {
        const btn = document.createElement('button');
        btn.className = 'msg-btn';
        btn.textContent = 'Copy';
        btn.style.cssText = 'position:absolute;top:0.5rem;right:0.5rem;';
        btn.onclick = () => {
            navigator.clipboard.writeText(block.textContent);
            btn.textContent = 'Copied!';
            setTimeout(() => btn.textContent = 'Copy', 2000);
        };
        block.parentElement.style.position = 'relative';
        block.parentElement.appendChild(btn);
    });
}

function showTyping() {
    const typing = document.createElement('div');
    typing.id = 'typing';
    typing.className = 'msg ai';
    typing.innerHTML = `
        <div class="msg-avatar">AI</div>
        <div class="msg-content">
            <div class="typing">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    chatMessages.appendChild(typing);
    scroll();
}

function hideTyping() {
    const typing = document.getElementById('typing');
    if (typing) typing.remove();
}

function scroll() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function newChat() {
    chat = [];
    saveChat();
    chatMessages.innerHTML = `
        <div class="welcome">
            <div class="welcome-icon">
                <svg viewBox="0 0 100 100">
                    <polygon points="50,15 85,75 15,75" fill="url(#logoGrad)" class="pulse-anim"/>
                </svg>
            </div>
            <h2>Yo! Gue Apex GPT</h2>
            <p>AI buatan Rafi yang pinter. Mau nanya apa?<br>Gue blak-blakan tapi helpful kok! 🎬</p>
        </div>
    `;
}

function clearChat() {
    newChat();
}

function exportChat() {
    if (chat.length === 0) {
        alert('Belum ada chat!');
        return;
    }
    
    const text = chat.map(m => `${m.role.toUpperCase()}: ${m.content}\n`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-gpt-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

function saveChat() {
    if (user) {
        localStorage.setItem(`chat_${user.username}`, JSON.stringify(chat));
    }
}

function loadChat() {
    if (user) {
        const saved = localStorage.getItem(`chat_${user.username}`);
        if (saved) {
            chat = JSON.parse(saved);
            renderChat();
        }
    }
}

function renderChat() {
    chatMessages.innerHTML = '';
    
    if (chat.length === 0) {
        newChat();
        return;
    }
    
    chat.forEach(m => {
        const msg = document.createElement('div');
        msg.className = `msg ${m.role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'msg-avatar';
        avatar.textContent = m.role === 'user' ? user.username[0].toUpperCase() : 'AI';
        
        const content_div = document.createElement('div');
        content_div.className = 'msg-content';
        
        if (m.role === 'ai') {
            content_div.innerHTML = marked.parse(m.content);
            addCodeBtns(content_div);
            
            const actions = document.createElement('div');
            actions.className = 'msg-actions';
            actions.innerHTML = '<button class="msg-btn">Copy</button>';
            content_div.appendChild(actions);
            
            actions.querySelector('.msg-btn').onclick = () => {
                navigator.clipboard.writeText(m.content);
            };
        } else {
            content_div.textContent = m.content;
        }
        
        msg.appendChild(avatar);
        msg.appendChild(content_div);
        chatMessages.appendChild(msg);
    });
    
    scroll();
}
