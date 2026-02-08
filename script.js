Here is the complete code separated into three distinct files: `index.html`, `style.css`, and `script.js`.

### 1. `index.html`
Save this file as `index.html`. It contains the structure and links to the other files.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Secure AI Attendance System - Live Geo & Voice</title>
    <!-- Load face-api.js from CDN -->
    <script defer src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <!-- Link to custom CSS -->
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <!-- SECURITY LAYER -->
    <div id="login-overlay">
        <div class="login-card">
            <div class="login-icon">🔒</div>
            <h2 style="margin-bottom: 0.5rem;">System Access</h2>
            <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Authorized Personnel Only</p>
            
            <div class="input-group">
                <input type="text" id="login-user" placeholder="Username" autocomplete="off">
            </div>
            <div class="input-group">
                <input type="password" id="login-pass" placeholder="PIN Code">
            </div>
            
            <button class="btn btn-primary" onclick="attemptLogin()">Access Dashboard</button>

            <div class="login-hints">
                <strong>Access Credentials:</strong>
                <code>User 1: "user1" | PIN: "1234"</code>
                <code>User 2: "user2" | PIN: "5678"</code>
            </div>
        </div>
    </div>

    <!-- MAIN APP INTERFACE -->
    <header>
        <div class="brand">
            <h1>CV Attendance</h1>
            <span class="badge">LIVE GEO TRACKING</span>
        </div>
        <div class="user-status">
            <span id="current-user-display" style="display:none;">
                Logged in as: <strong id="username-display" style="color: var(--primary)">--</strong>
            </span>
            <button class="logout-btn" id="logout-btn" style="display:none;" onclick="logoutSystem()">Lock System</button>
        </div>
    </header>

    <main id="app-content">
        <!-- Video Section -->
        <div class="viewport-container">
            <div id="loading" class="overlay-msg">
                <div class="spinner"></div>
                <p>Initializing AI Models...</p>
            </div>
            <video id="video" muted autoplay playsinline></video>
            <canvas id="canvas"></canvas>
        </div>

        <!-- Sidebar Controls -->
        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            
            <!-- Mode Switcher -->
            <div class="panel" style="flex-direction: row; align-items: center; justify-content: space-between;">
                <span style="font-weight: 600;">Operation Mode</span>
                <div class="mode-switch">
                    <button class="mode-btn active" id="mode-enroll" onclick="switchMode('enroll')">Save Face</button>
                    <button class="mode-btn" id="mode-recognize" onclick="switchMode('recognize')">Scan</button>
                </div>
            </div>

            <!-- Location System Panel -->
            <div class="panel">
                <h2 style="font-size: 1.1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">📍 Live Location</h2>
                
                <!-- City and State Display -->
                <div class="stat-item" style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); margin-bottom: 1rem;">
                    <span class="stat-label" style="color: var(--primary);">Current Location</span>
                    <span class="stat-value" id="geo-city" style="font-size: 1.1rem; color: white;">Detecting...</span>
                </div>

                <div class="status-grid">
                    <div class="stat-item">
                        <span class="stat-label">Lat / Long</span>
                        <span class="stat-value" id="geo-latlong">--</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Accuracy</span>
                        <span class="stat-value" id="geo-accuracy">--</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Distance from Office</span>
                        <span class="stat-value" id="geo-distance" style="color: var(--success)">--</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Status</span>
                        <span class="stat-value" id="geo-status" style="color: var(--warning)">Initializing...</span>
                    </div>
                </div>
                <button class="btn-sm" onclick="setOfficeToCurrent()">📍 Set Current as Office</button>
            </div>

            <!-- Voice Assistant Panel -->
            <div class="panel">
                <h2 style="font-size: 1.1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">🎙️ Voice Assistant</h2>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">
                    Try saying: <strong>"Start Scan"</strong>, <strong>"Enroll"</strong>, <strong>"Reset Database"</strong>, or <strong>"Status"</strong>
                </p>
                <button class="voice-btn" id="voice-btn" onclick="toggleVoiceAssistant()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
                    <span id="voice-btn-text">Tap to Activate Mic</span>
                </button>
            </div>

            <!-- Enrollment Panel -->
            <div id="panel-enroll" class="panel">
                <h2 style="font-size: 1.1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">Enroll User</h2>
                <div id="capture-controls" style="display: none;">
                    <div class="input-group">
                        <input type="text" id="username-input" placeholder="Full Name" autocomplete="off">
                    </div>
                    <button class="btn btn-primary" id="btn-capture">Capture & Save Face</button>
                </div>
                <div id="no-face-msg" style="text-align: center; color: var(--text-muted); padding: 1rem;">
                    Position face in center
                </div>
            </div>

            <!-- Recognition Panel -->
            <div id="panel-recognize" class="panel" style="display: none;">
                <h2 style="font-size: 1.1rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem;">Live Scan</h2>
                <div style="text-align: center; margin: 1rem 0;">
                    <div id="current-match" style="font-size: 2rem; font-weight: 700; color: var(--text-main);">--</div>
                    <div id="match-confidence" style="color: var(--success);">Waiting for face...</div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted);">
                    <span>Status: <span style="color:var(--success)">Active</span></span>
                    <span>Threshold: 0.6</span>
                </div>
            </div>

            <!-- Database Panel -->
            <div class="panel" style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <h2 style="font-size: 1.1rem;">Database</h2>
                    <span class="badge" id="user-count">0</span>
                </div>
                <div class="list-container" id="user-list">
                    <!-- Populated via JS -->
                </div>
                <button class="btn btn-danger" onclick="clearAllUsers()" style="margin-top: 1rem; font-size: 0.85rem;">Reset Database</button>
            </div>

            <!-- Logs Panel -->
            <div class="panel" style="max-height: 300px;">
                <h2 style="font-size: 1.1rem; margin-bottom: 0.5rem;">Recent Activity</h2>
                <div class="list-container" id="log-list">
                    <!-- Populated via JS -->
                </div>
            </div>
        </div>
    </main>

    <div id="toast-container"></div>

    <!-- Link to custom JS -->
    <script src="script.js"></script>
</body>
</html>
```

### 2. `style.css`
Save this file as `style.css` in the same folder.

```css
:root {
    --primary: #3b82f6;
    --primary-hover: #2563eb;
    --secondary: #64748b;
    --success: #10b981;
    --danger: #ef4444;
    --warning: #f59e0b;
    --bg-dark: #0f172a;
    --panel-bg: rgba(30, 41, 59, 0.7);
    --border: rgba(255, 255, 255, 0.1);
    --glass: blur(12px);
    --text-main: #f1f5f9;
    --text-muted: #94a3b8;
}

* { box-sizing: border-box; margin: 0; padding: 0; outline: none; }

body {
    background-color: var(--bg-dark);
    background-image: 
        radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), 
        radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), 
        radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%);
    color: var(--text-main);
    font-family: 'Inter', sans-serif;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
}

/* --- Scrollbar --- */
::-webkit-scrollbar { width: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--secondary); border-radius: 4px; }

/* --- Header --- */
header {
    background: var(--panel-bg);
    backdrop-filter: var(--glass);
    -webkit-backdrop-filter: var(--glass);
    padding: 1rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 50;
}

.brand {
    display: flex;
    align-items: center;
    gap: 10px;
}

.brand h1 { font-size: 1.25rem; font-weight: 700; letter-spacing: -0.5px; }
.badge {
    background: rgba(16, 185, 129, 0.2);
    color: var(--success);
    font-size: 0.75rem;
    padding: 2px 8px;
    border-radius: 12px;
    border: 1px solid rgba(16, 185, 129, 0.3);
}

.user-status {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.9rem;
}

.logout-btn {
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
    border: 1px solid rgba(239, 68, 68, 0.3);
    padding: 0.4rem 1rem;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
}
.logout-btn:hover { background: rgba(239, 68, 68, 0.2); }

/* --- Layout --- */
main {
    flex: 1;
    padding: 2rem;
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 2rem;
    max-width: 1600px;
    margin: 0 auto;
    width: 100%;
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.5s ease, transform 0.5s ease;
    pointer-events: none; /* Locked until login */
}

main.active {
    opacity: 1;
    transform: translateY(0);
    pointer-events: all;
}

/* --- Panels --- */
.panel {
    background: var(--panel-bg);
    backdrop-filter: var(--glass);
    border: 1px solid var(--border);
    padding: 1.5rem;
    border-radius: 1rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

/* --- Video Viewport --- */
.viewport-container {
    position: relative;
    width: 100%;
    border-radius: 1rem;
    overflow: hidden;
    background: #000;
    aspect-ratio: 16/9;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
    border: 1px solid var(--border);
}

video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scaleX(-1); /* Mirror effect */
}

canvas {
    position: absolute;
    top: 0;
    left: 0;
    transform: scaleX(-1); /* Mirror canvas to match video */
}

/* --- Location & Voice Styles --- */
.status-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    margin-bottom: 1rem;
}
.stat-item {
    background: rgba(255,255,255,0.03);
    padding: 0.5rem;
    border-radius: 4px;
    font-size: 0.8rem;
}
.stat-label { color: var(--text-muted); display: block; font-size: 0.7rem; margin-bottom: 2px; }
.stat-value { font-family: monospace; font-weight: 600; }

.voice-btn {
    background: linear-gradient(135deg, #6366f1, #a855f7);
    color: white;
    border: none;
    padding: 0.8rem;
    border-radius: 0.5rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 600;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
}
.voice-btn:hover { filter: brightness(1.1); }
.voice-btn.listening { animation: pulse-purple 1.5s infinite; }

@keyframes pulse-purple {
    0% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.7); }
    70% { box-shadow: 0 0 0 10px rgba(168, 85, 247, 0); }
    100% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0); }
}

.btn-sm {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
    background: rgba(59, 130, 246, 0.2);
    color: var(--primary);
    border: 1px solid rgba(59, 130, 246, 0.3);
    border-radius: 4px;
    cursor: pointer;
    margin-top: 0.5rem;
}
.btn-sm:hover { background: rgba(59, 130, 246, 0.3); }

/* --- Controls --- */
.mode-switch {
    display: flex;
    background: rgba(0,0,0,0.3);
    padding: 4px;
    border-radius: 8px;
    width: fit-content;
}

.mode-btn {
    background: transparent;
    border: none;
    color: var(--text-muted);
    padding: 0.5rem 1.5rem;
    cursor: pointer;
    border-radius: 6px;
    transition: all 0.2s;
    font-weight: 500;
    font-size: 0.9rem;
}

.mode-btn.active {
    background: var(--primary);
    color: white;
    box-shadow: 0 2px 10px rgba(59, 130, 246, 0.3);
}

.input-group { position: relative; margin-bottom: 1rem; }

input[type="text"], input[type="password"] {
    width: 100%;
    padding: 0.75rem 1rem;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    color: white;
    font-family: inherit;
    transition: border-color 0.2s;
}

input:focus { border-color: var(--primary); }

.btn {
    width: 100%;
    padding: 0.75rem;
    border: none;
    border-radius: 0.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.btn-primary { background: var(--primary); color: white; }
.btn-primary:hover { background: var(--primary-hover); }
.btn-danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid var(--border); }
.btn-danger:hover { background: rgba(239, 68, 68, 0.2); }

/* --- Lists --- */
.list-container {
    max-height: 250px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.list-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem;
    background: rgba(255,255,255,0.03);
    border-radius: 6px;
    border: 1px solid transparent;
    transition: all 0.2s;
}
.list-item:hover { background: rgba(255,255,255,0.05); border-color: var(--border); }

.item-info small { display: block; color: var(--text-muted); font-size: 0.75rem; }
.delete-btn { color: var(--danger); background: none; border: none; cursor: pointer; font-size: 1.1rem; }

/* --- Login Overlay (Security System) --- */
#login-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: var(--bg-dark);
    z-index: 1000;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: opacity 0.5s ease, visibility 0.5s;
}

#login-overlay.hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
}

.login-card {
    background: var(--panel-bg);
    backdrop-filter: blur(20px);
    border: 1px solid var(--border);
    padding: 2.5rem;
    border-radius: 1.5rem;
    width: 100%;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.login-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    color: var(--primary);
}

.login-hints {
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border);
    font-size: 0.8rem;
    color: var(--text-muted);
    text-align: left;
}

.login-hints code {
    display: block;
    background: rgba(0,0,0,0.3);
    padding: 4px 8px;
    border-radius: 4px;
    margin-top: 4px;
    font-family: monospace;
    color: var(--primary);
}

/* --- Toast Notification --- */
#toast-container {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.toast {
    background: var(--panel-bg);
    backdrop-filter: blur(10px);
    border-left: 4px solid var(--primary);
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 6px;
    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3);
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateX(120%);
    transition: transform 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
}

.toast.show { transform: translateX(0); }
.toast.error { border-left-color: var(--danger); }
.toast.success { border-left-color: var(--success); }

/* --- Loading Spinner --- */
.overlay-msg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    z-index: 10;
    width: 100%;
}
.spinner {
    width: 48px;
    height: 48px;
    border: 4px solid rgba(255,255,255,0.1);
    border-left-color: var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 1rem;
}
@keyframes spin { 100% { transform: rotate(360deg); } }

/* Responsive */
@media (max-width: 900px) {
    main { grid-template-columns: 1fr; }
    .viewport-container { aspect-ratio: 4/3; }
}
```

### 3. `script.js`
Save this file as `script.js` in the same folder.

```javascript
// --- SECURITY CONFIGURATION ---
const USERS = {
    'user1': '1234',
    'user2': '5678'
};
let currentUser = null;

// --- LOCATION SYSTEM CONFIGURATION ---
// This will be set to the User's actual location upon initialization to ensure accuracy
let OFFICE_LOCATION = null; 
let userLocation = null;
let locationWatchId = null;

// --- VOICE ASSISTANT STATE ---
let recognition = null;
let isListening = false;
let synthesis = window.speechSynthesis;

// --- APP STATE ---
const CONFIG = {
    MODEL_URL: 'https://justadudewhohacks.github.io/face-api.js/models',
    THRESHOLD: 0.6,
    COOLDOWN: 30000 // 30 sec debounce
};

let state = {
    labeledFaceDescriptors: [],
    mode: 'enroll',
    isVideoPlaying: false,
    modelsLoaded: false,
    stream: null
};

// --- DOM ELEMENTS ---
const els = {
    video: document.getElementById('video'),
    canvas: document.getElementById('canvas'),
    loading: document.getElementById('loading'),
    loginOverlay: document.getElementById('login-overlay'),
    loginUser: document.getElementById('login-user'),
    loginPass: document.getElementById('login-pass'),
    appContent: document.getElementById('app-content'),
    usernameDisplay: document.getElementById('username-display'),
    currentUserDisplay: document.getElementById('current-user-display'),
    logoutBtn: document.getElementById('logout-btn'),
    
    // Panels
    panelEnroll: document.getElementById('panel-enroll'),
    panelRecognize: document.getElementById('panel-recognize'),
    captureControls: document.getElementById('capture-controls'),
    noFaceMsg: document.getElementById('no-face-msg'),
    usernameInput: document.getElementById('username-input'),
    btnCapture: document.getElementById('btn-capture'),
    
    // Lists
    userList: document.getElementById('user-list'),
    logList: document.getElementById('log-list'),
    userCount: document.getElementById('user-count'),
    
    // Results
    currentMatch: document.getElementById('current-match'),
    matchConfidence: document.getElementById('match-confidence'),

    // Location Elements
    geoCity: document.getElementById('geo-city'),
    geoLatLong: document.getElementById('geo-latlong'),
    geoAccuracy: document.getElementById('geo-accuracy'),
    geoDistance: document.getElementById('geo-distance'),
    geoStatus: document.getElementById('geo-status'),

    // Voice Elements
    voiceBtn: document.getElementById('voice-btn'),
    voiceBtnText: document.getElementById('voice-btn-text')
};

// --- SECURITY SYSTEM LOGIC ---

function attemptLogin() {
    const user = els.loginUser.value.trim().toLowerCase();
    const pass = els.loginPass.value.trim();

    if (USERS[user] && USERS[user] === pass) {
        // Success
        currentUser = user;
        els.usernameDisplay.innerText = user.toUpperCase();
        els.currentUserDisplay.style.display = 'block';
        els.logoutBtn.style.display = 'block';
        
        // Animate out
        els.loginOverlay.classList.add('hidden');
        els.appContent.classList.add('active');
        
        showToast(`Welcome back, ${user.toUpperCase()}`, 'success');
        
        // Initialize App Systems
        initApp();
        initLocationSystem();
        initVoiceAssistant();
    } else {
        showToast('Invalid credentials', 'error');
        els.loginPass.value = '';
        els.loginPass.focus();
    }
}

function logoutSystem() {
    // Stop Camera
    stopCamera();
    // Stop Location
    if (locationWatchId) navigator.geolocation.clearWatch(locationWatchId);
    // Stop Voice
    if(recognition) recognition.stop();
    
    // Reset State
    currentUser = null;
    OFFICE_LOCATION = null; // Reset office location
    els.appContent.classList.remove('active');
    els.loginOverlay.classList.remove('hidden');
    
    showToast('System locked', 'success');
}

// --- LOCATION TRACKING LOGIC ---

function initLocationSystem() {
    if (!navigator.geolocation) {
        els.geoStatus.innerText = "Not Supported";
        els.geoStatus.style.color = "var(--danger)";
        return;
    }

    els.geoStatus.innerText = "Acquiring Signal...";
    els.geoStatus.style.color = "var(--warning)";

    locationWatchId = navigator.geolocation.watchPosition(
        (position) => {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            // AUTO-CALIBRATION: If this is the first successful location reading,
            // set this as the OFFICE_LOCATION. This ensures the distance starts at 0.0m.
            if (!OFFICE_LOCATION) {
                OFFICE_LOCATION = { ...userLocation };
                console.log("Office Location Set:", OFFICE_LOCATION);
                showToast("Office location auto-calibrated to current position", "success");
            }
            
            const dist = calculateDistance(
                OFFICE_LOCATION.lat, OFFICE_LOCATION.lng,
                userLocation.lat, userLocation.lng
            );

            // Update Coordinates UI
            els.geoLatLong.innerText = `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`;
            els.geoAccuracy.innerText = `±${Math.round(position.coords.accuracy)}m`;
            els.geoDistance.innerText = `${dist.toFixed(1)} m`;
            els.geoStatus.innerText = "Tracking Active";
            els.geoStatus.style.color = "var(--success)";

            if (dist > 50) {
                els.geoDistance.style.color = "var(--danger)";
                // showToast("Warning: You are far from the office", "error");
            } else {
                els.geoDistance.style.color = "var(--success)";
            }

            // Fetch City and State via Reverse Geocoding
            fetchCityState(userLocation.lat, userLocation.lng);
        },
        (error) => {
            els.geoStatus.innerText = "Access Denied / Error";
            els.geoStatus.style.color = "var(--danger)";
            console.error(error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        }
    );
}

window.setOfficeToCurrent = function() {
    if(userLocation) {
        OFFICE_LOCATION = { ...userLocation };
        showToast("Office location updated manually", "success");
        // Trigger UI update immediately
        els.geoDistance.innerText = "0.0 m";
        els.geoDistance.style.color = "var(--success)";
    } else {
        showToast("Waiting for GPS signal...", "error");
    }
}

// Fetch City/State from OpenStreetMap API
async function fetchCityState(lat, lng) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
        const data = await response.json();
        
        if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.county;
            const state = data.address.state || data.address.region || "";
            
            if(city) {
                els.geoCity.innerText = `${city}, ${state}`;
            } else {
                els.geoCity.innerText = "Unknown Location";
            }
        } else {
            els.geoCity.innerText = "Location Name Not Found";
        }
    } catch (error) {
        console.error("Geocoding error:", error);
        els.geoCity.innerText = "Geo-Error";
    }
}

// Haversine Formula to calculate distance in meters
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
}

// --- VOICE ASSISTANT LOGIC ---

function initVoiceAssistant() {
    // Check browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        els.voiceBtnText.innerText = "Voice Not Supported";
        els.voiceBtn.disabled = true;
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false; // Stop after one command
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isListening = true;
        els.voiceBtn.classList.add('listening');
        els.voiceBtnText.innerText = "Listening...";
    };

    recognition.onend = () => {
        isListening = false;
        els.voiceBtn.classList.remove('listening');
        els.voiceBtnText.innerText = "Tap to Activate Mic";
    };

    recognition.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        console.log("Voice Command:", command);
        handleVoiceCommand(command);
    };

    recognition.onerror = (event) => {
        console.error("Speech Error", event.error);
        isListening = false;
        els.voiceBtn.classList.remove('listening');
        els.voiceBtnText.innerText = "Error. Tap to Retry";
    };
}

function toggleVoiceAssistant() {
    if (!recognition) return;

    if (isListening) {
        recognition.stop();
    } else {
        recognition.start();
    }
}

function handleVoiceCommand(cmd) {
    speak("Processing " + cmd);

    // Mode Switching
    if (cmd.includes("scan") || cmd.includes("start")) {
        switchMode('recognize');
        speak("Switched to scanning mode.");
    } 
    else if (cmd.includes("save") || cmd.includes("enroll") || cmd.includes("add")) {
        switchMode('enroll');
        speak("Switched to enrollment mode.");
    }
    // Database Actions
    else if (cmd.includes("clear") || cmd.includes("reset") || cmd.includes("delete")) {
        if(confirm("Voice Command: Clear Database?")) {
            clearAllUsers();
            speak("Database cleared.");
        }
    }
    // Status
    else if (cmd.includes("status") || cmd.includes("where am i")) {
        const dist = els.geoDistance.innerText;
        const count = state.labeledFaceDescriptors.length;
        const loc = els.geoCity.innerText;
        speak(`System online. You are in ${loc}. ${dist} from office. Database contains ${count} users.`);
    }
    else if (cmd.includes("logout") || cmd.includes("lock")) {
        speak("Locking system.");
        setTimeout(() => logoutSystem(), 1000);
    }
    else {
        speak("I didn't understand that command.");
    }
}

function speak(text) {
    if (synthesis.speaking) {
        synthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    synthesis.speak(utterance);
}

// --- CAMERA & MODELS ---

async function initApp() {
    if (state.modelsLoaded) {
        startCamera();
        return;
    }
    loadModels();
}

async function loadModels() {
    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(CONFIG.MODEL_URL),
            faceapi.nets.faceLandmark68TinyNet.loadFromUri(CONFIG.MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(CONFIG.MODEL_URL)
        ]);
        
        state.modelsLoaded = true;
        els.loading.style.display = 'none';
        startCamera();
        loadFromStorage();
        renderLists();
    } catch (err) {
        console.error(err);
        showToast('Failed to load AI Models. Check internet.', 'error');
    }
}

function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: {} })
        .then(stream => {
            state.stream = stream;
            els.video.srcObject = stream;
        })
        .catch(err => {
            showToast('Camera access denied', 'error');
        });
}

function stopCamera() {
    if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
        els.video.srcObject = null;
        state.isVideoPlaying = false;
    }
}

els.video.addEventListener('play', () => {
    state.isVideoPlaying = true;
    const displaySize = { width: els.video.videoWidth, height: els.video.videoHeight };
    faceapi.matchDimensions(els.canvas, displaySize);
    detectionLoop();
});

// --- DETECTION LOOP ---

async function detectionLoop() {
    if (!state.isVideoPlaying) return;

    const displaySize = { width: els.video.videoWidth, height: els.video.videoHeight };
    const detections = await faceapi.detectAllFaces(els.video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks(true)
        .withFaceDescriptors();

    const resizedDetections = faceapi.resizeResults(detections, displaySize);
    const ctx = els.canvas.getContext('2d');
    ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);

    if (state.mode === 'enroll') {
        processEnrollment(resizedDetections, ctx);
    } else {
        processRecognition(resizedDetections, ctx);
    }

    requestAnimationFrame(detectionLoop);
}

// --- ENROLLMENT LOGIC ---

function processEnrollment(detections, ctx) {
    if (detections.length > 0) {
        const detection = detections[0];
        const drawBox = new faceapi.draw.DrawBox(detection.detection.box, { 
            label: 'Target', 
            boxColor: '#3b82f6' 
        });
        drawBox.draw(els.canvas);
        els.captureControls.style.display = 'block';
        els.noFaceMsg.style.display = 'none';
        
        // Store reference temporarily for saving
        state.currentDetection = detection;
    } else {
        els.captureControls.style.display = 'none';
        els.noFaceMsg.style.display = 'block';
        state.currentDetection = null;
    }
}

els.btnCapture.addEventListener('click', () => {
    const name = els.usernameInput.value.trim();
    if (!name) return showToast('Please enter a name', 'error');
    if (!state.currentDetection) return showToast('No face detected', 'error');

    const newDescriptor = new faceapi.LabeledFaceDescriptors(name, [state.currentDetection.descriptor]);
    state.labeledFaceDescriptors.push(newDescriptor);
    
    saveToStorage();
    renderLists();
    
    els.usernameInput.value = '';
    showToast(`Face enrolled for ${name}`, 'success');
    speak(`Face enrolled for ${name}`);
    
    // Switch to scan mode automatically for verification
    setTimeout(() => switchMode('recognize'), 1000);
});

// --- RECOGNITION LOGIC ---

let lastLogTime = {};

function processRecognition(detections, ctx) {
    if (state.labeledFaceDescriptors.length === 0) {
        els.currentMatch.innerText = "No DB";
        els.matchConfidence.innerText = "Enroll users first";
        return;
    }

    if (detections.length === 0) {
        els.currentMatch.innerText = "--";
        els.matchConfidence.innerText = "Scanning...";
        return;
    }

    const faceMatcher = new faceapi.FaceMatcher(state.labeledFaceDescriptors, CONFIG.THRESHOLD);

    detections.forEach(detection => {
        const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
        const box = detection.detection.box;
        
        let label = bestMatch.label;
        let color = '#ef4444'; // Red default
        
        if (label !== 'unknown') {
            color = '#10b981'; // Green
            const confidence = Math.round((1 - bestMatch.distance) * 100);
            
            els.currentMatch.innerText = label;
            els.currentMatch.style.color = color;
            els.matchConfidence.innerText = `Match: ${confidence}%`;
            
            logAttendance(label, confidence);
        } else {
            els.currentMatch.innerText = "Unknown";
            els.currentMatch.style.color = color;
            els.matchConfidence.innerText = "No Match";
        }

        const drawBox = new faceapi.draw.DrawBox(box, { label: label, boxColor: color });
        drawBox.draw(els.canvas);
    });
}

function logAttendance(name, confidence) {
    const now = Date.now();
    if (!lastLogTime[name] || (now - lastLogTime[name] > CONFIG.COOLDOWN)) {
        lastLogTime[name] = now;
        
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <div class="item-info">
                <strong>${name}</strong>
                <small>${new Date().toLocaleTimeString()} • ${confidence}%</small>
            </div>
            <div style="color: var(--success)">✔</div>
        `;
        els.logList.prepend(item);
    }
}

// --- DATA MANAGEMENT ---

function saveToStorage() {
    const data = state.labeledFaceDescriptors.map(lfd => ({
        name: lfd.label,
        descriptor: Array.from(lfd.descriptors[0])
    }));
    localStorage.setItem('face_db_v1', JSON.stringify(data));
    els.userCount.innerText = state.labeledFaceDescriptors.length;
}

function loadFromStorage() {
    const stored = localStorage.getItem('face_db_v1');
    if (stored) {
        const data = JSON.parse(stored);
        state.labeledFaceDescriptors = data.map(item => {
            return new faceapi.LabeledFaceDescriptors(item.name, [new Float32Array(item.descriptor)]);
        });
        els.userCount.innerText = state.labeledFaceDescriptors.length;
    }
}

function renderLists() {
    els.userList.innerHTML = '';
    state.labeledFaceDescriptors.forEach((lfd, index) => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <span>${lfd.label}</span>
            <button class="delete-btn" onclick="deleteUser(${index})">×</button>
        `;
        els.userList.appendChild(item);
    });
}

window.deleteUser = function(index) {
    state.labeledFaceDescriptors.splice(index, 1);
    saveToStorage();
    renderLists();
};

window.clearAllUsers = function() {
    if(confirm('Delete all faces?')) {
        state.labeledFaceDescriptors = [];
        saveToStorage();
        renderLists();
        showToast('Database cleared', 'success');
    }
};

// --- UI HELPERS ---

window.switchMode = function(mode) {
    state.mode = mode;
    document.getElementById('mode-enroll').classList.toggle('active', mode === 'enroll');
    document.getElementById('mode-recognize').classList.toggle('active', mode === 'recognize');
    
    els.panelEnroll.style.display = mode === 'enroll' ? 'flex' : 'none';
    els.panelRecognize.style.display = mode === 'recognize' ? 'flex' : 'none';
    
    // Clear canvas
    const ctx = els.canvas.getContext('2d');
    ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);
};

function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = new DOMParser().parseFromString(
        `<div class="toast ${type}">
            <span>${type === 'success' ? '✔' : '⚠'}</span> ${msg}
        </div>`, 'text/html'
    ).body.firstChild;
    
    container.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
```
