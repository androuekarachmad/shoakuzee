/* ============================================
   NPC SUPPORT SYSTEM - JAVASCRIPT
   Features: Clock, Quotes, Animations, Radio, WhatsApp,
             Progress Ring, Sound FX, Greeting, Shortcuts, Stats
============================================ */

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // WhatsApp number (GANTI DENGAN NOMOR KAMU)
    whatsappNumber: '6282299827792',

    // Pomodoro defaults (in minutes)
    defaultFocusTime: 25,

    // NPC Quotes - Pesan penyemangat ala Tsundere/Gamer
    quotes: [
        "Jangan lupa minum air. HP (Health Points) kamu itu aset paling mahal.",
        "Bug itu cuma 'Mini Boss'. Skill kamu lebih dari cukup buat ngalahin itu.",
        "Istirahat dulu. Bahkan pro player pun butuh waktu buat pause game.",
        "Aku mungkin gak paham semua kodemu, tapi aku bangga liat kerja kerasmu.",
        "Error 404: Alasan menyerah tidak ditemukan. Lanjut terus, Player 1.",
        "Setiap baris kode yang kamu tulis itu progress menuju kemenanganmu sendiri.",
        "Sabar ya prosesnya. Hal-hal hebat emang butuh waktu 'compiling' yang lama.",
        "Kamu itu tangguh. Main solo atau party, kamu tetap player yang hebat.",
        "Deadline itu cuma timer quest, bukan penentu harga diri kamu.",
        "Cuma mau bilang: ada satu orang di sini yang diem-diem bangga sama kamu.",
        "Nemu error itu bukan gagal, itu tandanya kamu lagi belajar jurus baru.",
        "Selesaikan ini buat diri kamu sendiri. You deserve that victory.",
    ],

    // Dynamic Greetings based on time
    greetings: {
        morning: "Selamat Pagi, Player! ☀️",
        afternoon: "Afternoon Grind Mode 💪",
        evening: "Evening Focus Time 🌆",
        night: "Night Owl Mode 🌙",
        lateNight: "Late Night Hustle 🔥"
    },

    // Animation delays (ms)
    typewriterSpeed: 40,
    glitchInterval: 5000,

    // Sound URLs (using Web Audio API tones as fallback)
    sounds: {
        timerDone: null, // Will use generated tone
        click: null,
        start: null
    }
};

// ============================================
// STATE
// ============================================
let timerInterval = null;
let timerSeconds = CONFIG.defaultFocusTime * 60;
let totalTimerSeconds = CONFIG.defaultFocusTime * 60; // For progress ring
let isTimerRunning = false;
let isRadioPlaying = false;
let audioContext = null;

// ============================================
// LOCAL STORAGE - Session Stats
// ============================================
const STORAGE_KEY = 'npc_support_stats';

function loadStats() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        return JSON.parse(saved);
    }
    return {
        totalSessions: 0,
        todaySessions: 0,
        lastDate: new Date().toDateString(),
        streak: 0
    };
}

function saveStats(stats) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

function incrementSession() {
    const stats = loadStats();
    const today = new Date().toDateString();

    // Reset daily counter if new day
    if (stats.lastDate !== today) {
        // Check streak
        const lastDate = new Date(stats.lastDate);
        const todayDate = new Date(today);
        const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            stats.streak++;
        } else if (diffDays > 1) {
            stats.streak = 1;
        }

        stats.todaySessions = 0;
        stats.lastDate = today;
    }

    stats.totalSessions++;
    stats.todaySessions++;
    saveStats(stats);
    updateSessionDisplay();
}

function updateSessionDisplay() {
    const stats = loadStats();
    if (DOM.sessionCount) {
        DOM.sessionCount.textContent = `Sesi: ${stats.todaySessions} | Total: ${stats.totalSessions}`;
    }
}

// ============================================
// DOM ELEMENTS
// ============================================
const DOM = {
    clock: document.getElementById('digital-clock'),
    quote: document.getElementById('npc-quote'),
    newQuoteBtn: document.getElementById('new-quote'),
    timerDisplay: document.getElementById('pomodoro-timer'),
    timerStart: document.getElementById('timer-start'),
    timerPause: document.getElementById('timer-pause'),
    timerReset: document.getElementById('timer-reset'),
    timeButtons: document.querySelectorAll('.action-row .pill-btn'),
    waInput: document.getElementById('wa-message'),
    waSend: document.getElementById('wa-send'),
    radioToggle: document.getElementById('radio-toggle'),
    radioStatus: document.getElementById('radio-status'),
    radioAudio: document.getElementById('radio-audio'),
    animTargets: document.querySelectorAll('.anim-target'),
    glitchTexts: document.querySelectorAll('.glitch-text'),
    interactiveBtns: document.querySelectorAll('.interactive-btn'),
    progressCircle: document.getElementById('progress-circle'),
    sessionCount: document.getElementById('session-count'),
    greeting: document.getElementById('dynamic-greeting'),
    volumeSlider: document.getElementById('volume-slider'),
    // Tier 2 elements
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    tagStatus: document.getElementById('tag-status'),
    tagHp: document.getElementById('tag-hp'),
    tagBuff: document.getElementById('tag-buff'),
    todoList: document.getElementById('todo-list'),
    todoInput: document.getElementById('todo-input'),
    todoAddBtn: document.getElementById('todo-add')
};

// ============================================
// INITIALIZATION
// ============================================
function init() {
    console.log('%c NPC SUPPORT SYSTEM v2.0 ', 'background: #ff3b7f; color: white; font-size: 14px; padding: 5px; border-radius: 10px;');
    console.log('%c Made with 💖 for your Valentine ', 'color: #ff99cc;');
    console.log('%c [Shortcuts] Space: Play/Pause | R: Reset | M: Music ', 'color: #888;');

    // Initialize Audio Context
    initAudioContext();

    // Start all features
    initSplashScreen();
    initEntranceAnimation();
    initDigitalClock();
    initDynamicGreeting();
    initRandomQuotes();
    initPomodoroTimer();
    initProgressRing();
    initWhatsAppShortcut();
    initRadioPlayer();
    initMicroInteractions();
    initGlitchEffect();
    initKeyboardShortcuts();
    updateSessionDisplay();
    // Tier 2 features
    initThemeToggle();
    initDynamicTags();
    initTodoWidget();
}

// ============================================
// SPLASH SCREEN
// ============================================
function initSplashScreen() {
    const splash = document.getElementById('splash-screen');
    const status = document.getElementById('splash-status');

    if (!splash) return;

    const messages = [
        'Initializing...',
        'Loading assets...',
        'Connecting to NPC...',
        'Preparing dashboard...',
        'Almost ready...',
        'Welcome, Player!'
    ];

    let i = 0;
    const statusInterval = setInterval(() => {
        if (status && i < messages.length) {
            status.textContent = messages[i];
            i++;
        }
    }, 350);

    // Hide splash after loading animation completes
    setTimeout(() => {
        clearInterval(statusInterval);
        if (status) status.textContent = 'Welcome, Player!';

        setTimeout(() => {
            splash.classList.add('hidden');
        }, 300);
    }, 2200);
}

// ============================================
// AUDIO CONTEXT & SOUND FX
// ============================================
function initAudioContext() {
    // Create audio context on first user interaction
    document.addEventListener('click', () => {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }, { once: true });
}

function playSound(type) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    switch (type) {
        case 'click':
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.1;
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.05);
            break;
        case 'start':
            oscillator.frequency.value = 520;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.15;
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
        case 'timerDone':
            // Play a pleasant chime sequence
            playChime();
            break;
    }
}

function playChime() {
    if (!audioContext) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const duration = 0.2;

    notes.forEach((freq, i) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.value = 0.15;
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + (i * duration) + duration);

        osc.start(audioContext.currentTime + (i * duration));
        osc.stop(audioContext.currentTime + (i * duration) + duration);
    });
}

// ============================================
// DYNAMIC GREETING (Time-based)
// ============================================
function initDynamicGreeting() {
    updateGreeting();
    // Update greeting every minute
    setInterval(updateGreeting, 60000);
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = '';

    if (hour >= 5 && hour < 12) {
        greeting = CONFIG.greetings.morning;
    } else if (hour >= 12 && hour < 17) {
        greeting = CONFIG.greetings.afternoon;
    } else if (hour >= 17 && hour < 20) {
        greeting = CONFIG.greetings.evening;
    } else if (hour >= 20 && hour < 24) {
        greeting = CONFIG.greetings.night;
    } else {
        greeting = CONFIG.greetings.lateNight;
    }

    if (DOM.greeting) {
        DOM.greeting.textContent = greeting;
        DOM.greeting.setAttribute('data-text', greeting);
    }
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ignore if typing in input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                if (isTimerRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
                break;
            case 'KeyR':
                resetTimer();
                break;
            case 'KeyM':
                toggleRadio();
                break;
            case 'KeyQ':
                typewriterEffect(getRandomQuote());
                break;
        }
    });
}

// ============================================
// PROGRESS RING
// ============================================
function initProgressRing() {
    updateProgressRing();
}

function updateProgressRing() {
    if (!DOM.progressCircle) return;

    const circumference = 2 * Math.PI * 100; // r = 100
    const progress = timerSeconds / totalTimerSeconds;
    const offset = circumference * (1 - progress);

    DOM.progressCircle.style.strokeDasharray = circumference;
    DOM.progressCircle.style.strokeDashoffset = offset;
}

// ============================================
// 1. STAGGERED ENTRANCE ANIMATION
// ============================================
function initEntranceAnimation() {
    DOM.animTargets.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
    });

    DOM.animTargets.forEach(el => {
        const delay = parseInt(el.dataset.animDelay) || 0;
        setTimeout(() => {
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, delay);
    });
}

// ============================================
// 2. DIGITAL CLOCK (Server Time)
// ============================================
function initDigitalClock() {
    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        DOM.clock.textContent = `${hours}:${minutes}:${seconds}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

// ============================================
// 3. RANDOM QUOTES WITH TYPEWRITER EFFECT
// ============================================
let typewriterInterval = null; // Track active interval

function initRandomQuotes() {
    if (!DOM.quote) return;

    setTimeout(() => {
        typewriterEffect(getRandomQuote());
    }, 800);

    if (DOM.newQuoteBtn) {
        DOM.newQuoteBtn.addEventListener('click', () => {
            playSound('click');
            typewriterEffect(getRandomQuote());
        });
    }
}

function getRandomQuote() {
    const randomIndex = Math.floor(Math.random() * CONFIG.quotes.length);
    return CONFIG.quotes[randomIndex];
}

function typewriterEffect(text) {
    if (!DOM.quote) return;

    // Clear any existing typewriter first!
    if (typewriterInterval) {
        clearInterval(typewriterInterval);
        typewriterInterval = null;
    }

    DOM.quote.textContent = '';
    DOM.quote.classList.add('typing');

    let i = 0;
    typewriterInterval = setInterval(() => {
        if (i < text.length) {
            DOM.quote.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(typewriterInterval);
            typewriterInterval = null;
            DOM.quote.classList.remove('typing');
        }
    }, CONFIG.typewriterSpeed);
}

// ============================================
// 4. POMODORO TIMER (Quest Timer)
// ============================================
function initPomodoroTimer() {
    updateTimerDisplay();

    DOM.timerStart.addEventListener('click', () => {
        playSound('start');
        startTimer();
    });

    DOM.timerPause.addEventListener('click', () => {
        playSound('click');
        pauseTimer();
    });

    DOM.timerReset.addEventListener('click', () => {
        playSound('click');
        resetTimer();
    });

    DOM.timeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound('click');
            const minutes = parseInt(btn.dataset.time);
            timerSeconds = minutes * 60;
            totalTimerSeconds = minutes * 60;
            updateTimerDisplay();
            updateProgressRing();

            DOM.timeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

function startTimer() {
    if (isTimerRunning) return;
    isTimerRunning = true;
    DOM.timerStart.classList.add('active');
    DOM.timerPause.classList.remove('active');

    timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
            timerSeconds--;
            updateTimerDisplay();
            updateProgressRing();
        } else {
            pauseTimer();
            showTimerNotification();
            incrementSession();
        }
    }, 1000);
}

function pauseTimer() {
    isTimerRunning = false;
    clearInterval(timerInterval);
    DOM.timerStart.classList.remove('active');
    DOM.timerPause.classList.add('active');
}

function resetTimer() {
    pauseTimer();
    const activeBtn = document.querySelector('.action-row .pill-btn.active');
    const minutes = activeBtn ? parseInt(activeBtn.dataset.time) : CONFIG.defaultFocusTime;
    timerSeconds = minutes * 60;
    totalTimerSeconds = minutes * 60;
    updateTimerDisplay();
    updateProgressRing();
}

function updateTimerDisplay() {
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    DOM.timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function showTimerNotification() {
    playSound('timerDone');
    typewriterEffect("⚠️ Mana Depleted. Istirahat dulu, Player.");

    DOM.timerDisplay.classList.add('pulse-alert');
    setTimeout(() => DOM.timerDisplay.classList.remove('pulse-alert'), 3000);

    // Browser notification if permitted
    if (Notification.permission === 'granted') {
        new Notification('NPC Support System', {
            body: '⚠️ Focus session selesai! Istirahat dulu, Player.',
            icon: '💖'
        });
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// ============================================
// 5. WHATSAPP SHORTCUT
// ============================================
function initWhatsAppShortcut() {
    function sendWhatsApp() {
        const message = DOM.waInput.value.trim();
        if (!message) {
            DOM.waInput.placeholder = "Ketik sesuatu dulu...";
            DOM.waInput.classList.add('shake');
            setTimeout(() => DOM.waInput.classList.remove('shake'), 500);
            return;
        }

        playSound('click');
        const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
        DOM.waInput.value = '';
        DOM.waInput.placeholder = "Pesan terkirim! ✓";
        setTimeout(() => {
            DOM.waInput.placeholder = "Summon Support... (ketik pesan SOS)";
        }, 2000);
    }

    DOM.waSend.addEventListener('click', sendWhatsApp);
    DOM.waInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendWhatsApp();
    });
}

// ============================================
// 6. LO-FI RADIO PLAYER
// ============================================
function initRadioPlayer() {
    // Set initial volume
    if (DOM.radioAudio && DOM.volumeSlider) {
        DOM.radioAudio.volume = DOM.volumeSlider.value / 100;
    }

    DOM.radioToggle.addEventListener('click', () => {
        playSound('click');
        toggleRadio();
    });

    // Volume slider control
    if (DOM.volumeSlider) {
        DOM.volumeSlider.addEventListener('input', (e) => {
            const volume = e.target.value / 100;
            DOM.radioAudio.volume = volume;
        });
    }
}

function toggleRadio() {
    if (isRadioPlaying) {
        DOM.radioAudio.pause();
        DOM.radioStatus.textContent = 'Paused';
        DOM.radioToggle.innerHTML = '<i class="ri-play-circle-fill"></i>';
        isRadioPlaying = false;
    } else {
        DOM.radioAudio.play().then(() => {
            DOM.radioStatus.textContent = 'Playing ♪';
            DOM.radioToggle.innerHTML = '<i class="ri-pause-circle-fill"></i>';
            isRadioPlaying = true;
        }).catch(err => {
            console.log('Radio autoplay blocked:', err);
            DOM.radioStatus.textContent = 'Click to play';
        });
    }
}

// ============================================
// 7. MICRO-INTERACTIONS (Hover/Click)
// ============================================
function initMicroInteractions() {
    DOM.interactiveBtns.forEach(btn => {
        btn.addEventListener('mousedown', () => {
            btn.style.transform = 'scale(0.92)';
        });
        btn.addEventListener('mouseup', () => {
            btn.style.transform = 'scale(1)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'scale(1)';
        });
    });
}

// ============================================
// 8. GLITCH TEXT EFFECT
// ============================================
function initGlitchEffect() {
    setInterval(() => {
        DOM.glitchTexts.forEach(el => {
            el.classList.add('glitching');
            setTimeout(() => el.classList.remove('glitching'), 200);
        });
    }, CONFIG.glitchInterval);
}

// ============================================
// TIER 2: THEME TOGGLE (Dark/Light Mode)
// ============================================
const THEME_KEY = 'npc_theme';

function initThemeToggle() {
    // Load saved theme
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        if (DOM.themeIcon) DOM.themeIcon.className = 'ri-sun-line';
    }

    if (DOM.themeToggle) {
        DOM.themeToggle.addEventListener('click', () => {
            playSound('click');
            document.body.classList.toggle('light-mode');

            const isLight = document.body.classList.contains('light-mode');
            localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark');

            if (DOM.themeIcon) {
                DOM.themeIcon.className = isLight ? 'ri-sun-line' : 'ri-moon-line';
            }
        });
    }
}

// ============================================
// TIER 2: DYNAMIC FLOATING TAGS
// ============================================
const STATUS_MESSAGES = {
    morning: ['Status: Fresh Start ☀️', 'Status: Morning Grind', 'Status: Caffeine Loading...'],
    afternoon: ['Status: Deep Focus 🎯', 'Status: In The Zone', 'Status: Productive Mode'],
    evening: ['Status: Evening Push 🌆', 'Status: Wrapping Up', 'Status: Final Stretch'],
    night: ['Status: Night Owl 🌙', 'Status: Late Night Coding', 'Status: Stealth Mode'],
    lateNight: ['Status: Hardcore Mode 🔥', 'Status: Coffee IV Drip', 'Status: No Sleep Gang']
};

const BUFF_MESSAGES = [
    '☕ Caffeine Active',
    '🎵 Lo-fi Buff +10%',
    '💪 Focus Mode ON',
    '🔥 Productivity Boost',
    '✨ Inspiration Spark',
    '🛡️ Anti-Distraction',
    '⚡ Hyper Focus'
];

function initDynamicTags() {
    updateTags();
    // Update tags every 5 minutes
    setInterval(updateTags, 5 * 60 * 1000);
}

function updateTags() {
    const hour = new Date().getHours();
    const stats = loadStats();

    // Determine time period
    let period = 'night';
    if (hour >= 5 && hour < 12) period = 'morning';
    else if (hour >= 12 && hour < 17) period = 'afternoon';
    else if (hour >= 17 && hour < 20) period = 'evening';
    else if (hour >= 20 && hour < 24) period = 'night';
    else period = 'lateNight';

    // Update status tag
    if (DOM.tagStatus) {
        const messages = STATUS_MESSAGES[period];
        DOM.tagStatus.textContent = messages[Math.floor(Math.random() * messages.length)];
    }

    // Update HP tag based on time (late = lower HP)
    if (DOM.tagHp) {
        let hp = 100;
        if (hour >= 0 && hour < 5) hp = 30;
        else if (hour >= 22) hp = 50;
        else if (hour >= 20) hp = 70;
        DOM.tagHp.textContent = `HP: ${hp}%`;
        DOM.tagHp.style.color = hp < 50 ? 'var(--accent-pink)' : '';
    }

    // Update buff tag randomly
    if (DOM.tagBuff) {
        DOM.tagBuff.textContent = BUFF_MESSAGES[Math.floor(Math.random() * BUFF_MESSAGES.length)];
    }
}

// ============================================
// TIER 2: MINI TODO WIDGET (LocalStorage)
// ============================================
const TODO_KEY = 'npc_todos';

function initTodoWidget() {
    loadTodos();

    // Add button click
    if (DOM.todoAddBtn) {
        DOM.todoAddBtn.addEventListener('click', addTodo);
    }

    // Enter key to add
    if (DOM.todoInput) {
        DOM.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });
    }
}

function loadTodos() {
    const todos = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
    renderTodos(todos);
}

function saveTodos(todos) {
    localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}

function renderTodos(todos) {
    if (!DOM.todoList) return;

    DOM.todoList.innerHTML = '';

    if (todos.length === 0) {
        DOM.todoList.innerHTML = '<li class="todo-empty" style="color: var(--text-dim); font-size: 0.7rem; padding: 10px 0;">No tasks yet. Add one!</li>';
        return;
    }

    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" data-index="${index}"></div>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <i class="ri-close-line todo-delete" data-index="${index}"></i>
        `;
        DOM.todoList.appendChild(li);
    });

    // Add event listeners
    DOM.todoList.querySelectorAll('.todo-checkbox').forEach(cb => {
        cb.addEventListener('click', toggleTodo);
    });

    DOM.todoList.querySelectorAll('.todo-delete').forEach(del => {
        del.addEventListener('click', deleteTodo);
    });
}

function addTodo() {
    if (!DOM.todoInput) return;

    const text = DOM.todoInput.value.trim();
    if (!text) return;

    playSound('click');

    const todos = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');
    todos.push({ text, completed: false });
    saveTodos(todos);
    renderTodos(todos);

    DOM.todoInput.value = '';
}

function toggleTodo(e) {
    const index = parseInt(e.target.dataset.index);
    const todos = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');

    if (todos[index]) {
        todos[index].completed = !todos[index].completed;
        playSound('click');
        saveTodos(todos);
        renderTodos(todos);
    }
}

function deleteTodo(e) {
    const index = parseInt(e.target.dataset.index);
    const todos = JSON.parse(localStorage.getItem(TODO_KEY) || '[]');

    todos.splice(index, 1);
    playSound('click');
    saveTodos(todos);
    renderTodos(todos);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// EASTER EGG: KONAMI CODE
// ============================================
const KONAMI_CODE = [
    'ArrowUp', 'ArrowUp',
    'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight',
    'ArrowLeft', 'ArrowRight',
    'b', 'a'
];
let konamiIndex = 0;
let secretUnlocked = false;

function initKonamiCode() {
    document.addEventListener('keydown', handleKonamiInput);

    // Close modal handlers
    const modal = document.getElementById('secret-modal');
    const closeBtn = document.getElementById('secret-close');

    if (closeBtn) {
        closeBtn.addEventListener('click', closeSecretModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeSecretModal();
        });
    }
}

function handleKonamiInput(e) {
    if (secretUnlocked) return;

    const key = e.key;
    const expectedKey = KONAMI_CODE[konamiIndex];

    if (key === expectedKey || key.toLowerCase() === expectedKey) {
        konamiIndex++;

        // Visual feedback
        if (konamiIndex > 0) {
            playSound('click');
        }

        // Check if complete
        if (konamiIndex === KONAMI_CODE.length) {
            secretUnlocked = true;
            unlockSecretMessage();
        }
    } else {
        // Reset if wrong key
        konamiIndex = 0;
    }
}

function unlockSecretMessage() {
    const modal = document.getElementById('secret-modal');

    if (modal) {
        // Play achievement sound
        playAchievementSound();

        // Show modal
        modal.classList.add('active');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        console.log('%c 🏆 ACHIEVEMENT UNLOCKED: The Hidden Heart Protocol ',
            'background: linear-gradient(90deg, #ff6b9d, #b794f6); color: white; font-size: 16px; padding: 10px; border-radius: 10px;');
    }
}

function closeSecretModal() {
    const modal = document.getElementById('secret-modal');

    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';

        // Allow re-triggering (optional - remove this line to make it one-time only)
        // secretUnlocked = false;
        // konamiIndex = 0;
    }
}

function playAchievementSound() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    // Achievement fanfare sound
    const notes = [
        { freq: 523.25, start: 0, duration: 0.15 },     // C5
        { freq: 659.25, start: 0.15, duration: 0.15 },  // E5
        { freq: 783.99, start: 0.3, duration: 0.15 },   // G5
        { freq: 1046.50, start: 0.45, duration: 0.4 },  // C6 (long)
    ];

    notes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = note.freq;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + note.start);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + note.start + note.duration);

        oscillator.start(audioContext.currentTime + note.start);
        oscillator.stop(audioContext.currentTime + note.start + note.duration);
    });
}

// Initialize Konami Code on load
document.addEventListener('DOMContentLoaded', initKonamiCode);

// ============================================
// MEMORY FRAGMENT: VIDEO MODAL (Enhanced)
// ============================================
let radioWasMutedBefore = false;

function initMemoryFragment() {
    const fab = document.getElementById('memory-fab');
    const overlay = document.getElementById('memory-overlay');
    const video = document.getElementById('memory-video');
    const closeBtn = document.getElementById('memory-close');
    const playBtn = document.getElementById('memory-play-btn');
    const muteBtn = document.getElementById('memory-mute-btn');
    const progress = document.getElementById('memory-progress');
    const filled = document.getElementById('memory-filled');
    const buffered = document.getElementById('memory-buffered');
    const timeCurrent = document.getElementById('memory-time-current');
    const timeDuration = document.getElementById('memory-time-duration');
    const volumeSlider = document.getElementById('memory-volume');
    const fullscreenBtn = document.getElementById('memory-fullscreen-btn');
    const loader = document.getElementById('memory-loader');
    const playOverlay = document.getElementById('memory-play-overlay');
    const toast = document.getElementById('memory-toast');
    const videoWrapper = document.getElementById('memory-video-wrapper');

    if (!fab || !overlay || !video) return;

    let isMemoryOpen = false;

    // --- Toast Notification ---
    function showToast() {
        if (!toast) return;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // --- Loading State ---
    video.addEventListener('waiting', () => {
        if (loader) loader.classList.remove('hidden');
    });
    video.addEventListener('canplay', () => {
        if (loader) loader.classList.add('hidden');
    });
    video.addEventListener('loadeddata', () => {
        if (loader) loader.classList.add('hidden');
        if (timeDuration) timeDuration.textContent = formatTime(video.duration);
    });

    // --- Open Modal ---
    fab.addEventListener('click', () => {
        playSound('click');
        overlay.classList.add('active');
        isMemoryOpen = true;
        document.body.style.overflow = 'hidden';

        // Auto-mute radio when video opens
        if (DOM.radioAudio && isRadioPlaying) {
            radioWasMutedBefore = DOM.radioAudio.muted;
            DOM.radioAudio.muted = true;
            showToast();
        }

        // Show play overlay initially, don't auto-play
        if (playOverlay) playOverlay.classList.add('visible');
    });

    // --- Close Modal ---
    function closeModal() {
        overlay.classList.remove('active');
        isMemoryOpen = false;
        document.body.style.overflow = '';
        video.pause();
        updatePlayIcon(false);
        if (playOverlay) playOverlay.classList.add('visible');

        // Restore radio mute state
        if (DOM.radioAudio) {
            DOM.radioAudio.muted = radioWasMutedBefore;
        }
    }

    closeBtn.addEventListener('click', closeModal);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    // --- Play / Pause ---
    function togglePlay() {
        if (video.paused) {
            video.play().catch(() => { });
            updatePlayIcon(true);
            if (playOverlay) playOverlay.classList.add('hidden');
        } else {
            video.pause();
            updatePlayIcon(false);
            if (playOverlay) {
                playOverlay.classList.remove('hidden');
                playOverlay.classList.add('visible');
            }
        }
    }

    playBtn.addEventListener('click', togglePlay);

    // Click video to toggle
    video.addEventListener('click', togglePlay);

    // Big play overlay click
    if (playOverlay) {
        playOverlay.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePlay();
        });
    }

    function updatePlayIcon(isPlaying) {
        const icon = playBtn.querySelector('i');
        icon.className = isPlaying ? 'ri-pause-fill' : 'ri-play-fill';
    }

    // When video ends
    video.addEventListener('ended', () => {
        updatePlayIcon(false);
        if (playOverlay) {
            playOverlay.classList.remove('hidden');
            playOverlay.classList.add('visible');
        }
    });

    // --- Mute / Unmute ---
    function toggleMute() {
        video.muted = !video.muted;
        updateVolumeIcon();
    }

    muteBtn.addEventListener('click', toggleMute);

    function updateVolumeIcon() {
        const icon = muteBtn.querySelector('i');
        if (video.muted || video.volume === 0) {
            icon.className = 'ri-volume-mute-line';
        } else if (video.volume < 0.5) {
            icon.className = 'ri-volume-down-line';
        } else {
            icon.className = 'ri-volume-up-line';
        }
    }

    // --- Volume Slider ---
    if (volumeSlider) {
        video.volume = volumeSlider.value / 100;

        volumeSlider.addEventListener('input', () => {
            video.volume = volumeSlider.value / 100;
            video.muted = (volumeSlider.value == 0);
            updateVolumeIcon();
        });
    }

    // --- Progress Bar ---
    video.addEventListener('timeupdate', () => {
        if (!video.duration) return;
        const pct = (video.currentTime / video.duration) * 100;
        if (progress) progress.value = pct;
        if (filled) filled.style.width = pct + '%';
        if (timeCurrent) timeCurrent.textContent = formatTime(video.currentTime);
        if (timeDuration) timeDuration.textContent = formatTime(video.duration);
    });

    // Buffered indicator
    video.addEventListener('progress', () => {
        if (!video.duration || !buffered) return;
        if (video.buffered.length > 0) {
            const buf = (video.buffered.end(video.buffered.length - 1) / video.duration) * 100;
            buffered.style.width = buf + '%';
        }
    });

    // Seek via progress bar
    if (progress) {
        progress.addEventListener('input', () => {
            if (video.duration) {
                video.currentTime = (progress.value / 100) * video.duration;
                if (filled) filled.style.width = progress.value + '%';
            }
        });
    }

    // --- Fullscreen ---
    if (fullscreenBtn && videoWrapper) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);

        // Double-click video for fullscreen
        video.addEventListener('dblclick', toggleFullscreen);
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            (videoWrapper || video).requestFullscreen().catch(() => { });
            if (fullscreenBtn) fullscreenBtn.querySelector('i').className = 'ri-fullscreen-exit-line';
        } else {
            document.exitFullscreen();
            if (fullscreenBtn) fullscreenBtn.querySelector('i').className = 'ri-fullscreen-line';
        }
    }

    document.addEventListener('fullscreenchange', () => {
        if (fullscreenBtn) {
            const icon = fullscreenBtn.querySelector('i');
            icon.className = document.fullscreenElement ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line';
        }
    });

    // --- Keyboard Shortcuts (when modal is open) ---
    document.addEventListener('keydown', (e) => {
        if (!isMemoryOpen) return;
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.key) {
            case ' ':
                e.preventDefault();
                togglePlay();
                break;
            case 'Escape':
                closeModal();
                break;
            case 'm':
            case 'M':
                toggleMute();
                break;
            case 'f':
            case 'F':
                toggleFullscreen();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                video.currentTime = Math.max(0, video.currentTime - 5);
                break;
            case 'ArrowRight':
                e.preventDefault();
                video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
                break;
            case 'ArrowUp':
                e.preventDefault();
                video.volume = Math.min(1, video.volume + 0.1);
                if (volumeSlider) volumeSlider.value = video.volume * 100;
                updateVolumeIcon();
                break;
            case 'ArrowDown':
                e.preventDefault();
                video.volume = Math.max(0, video.volume - 0.1);
                if (volumeSlider) volumeSlider.value = video.volume * 100;
                updateVolumeIcon();
                break;
        }
    });

    function formatTime(sec) {
        if (!sec || isNaN(sec)) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
}

document.addEventListener('DOMContentLoaded', initMemoryFragment);

// ============================================
// RUN ON DOM READY
// ============================================
document.addEventListener('DOMContentLoaded', init);

