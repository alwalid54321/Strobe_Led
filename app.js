// ═══════════════════════════════════════════════════════
// STROBE LED WALL — Advanced Audio Visualizer Engine
// ═══════════════════════════════════════════════════════
const isElectron = typeof window.electronAPI !== 'undefined';

// ─── DOM Elements ───
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');
const audioUpload = document.getElementById('audio-upload');
const micBtn = document.getElementById('mic-btn');
const sysAudioBtn = document.getElementById('sys-audio-btn');
const audioPlayer = document.getElementById('audio-player');
const vizModeSelect = document.getElementById('viz-mode');
const themeSelect = document.getElementById('theme');
const sensitivityInput = document.getElementById('sensitivity');
const smoothingInput = document.getElementById('smoothing');
const glowInput = document.getElementById('glow');
const mirrorToggle = document.getElementById('mirror-toggle');
const strobeToggle = document.getElementById('strobe-toggle');
const togglePanel = document.getElementById('toggle-panel');
const panelBody = document.getElementById('panel-body');
const uiContainer = document.getElementById('ui-container');
const dropOverlay = document.getElementById('drop-overlay');
const bpmDisplay = document.getElementById('bpm-display');
const fpsDisplay = document.getElementById('fps-display');
const sensVal = document.getElementById('sens-val');
const smoothVal = document.getElementById('smooth-val');
const glowVal = document.getElementById('glow-val');
const uploadLabel = document.getElementById('upload-label');

// ─── Audio State ───
let audioContext, analyser, source;
let freqData, timeData;
let isMicActive = false;
let animationId;

// ─── Beat Detection ───
let beatHistory = [];
let lastBeatTime = 0;
let bpmValue = 0;
let strobeFlash = 0;

// ─── Particles ───
let particles = [];
const MAX_PARTICLES = 600;

// ─── FPS ───
let frameCount = 0, lastFpsTime = performance.now();

// ═══════════════════════════════════════════════════════
// CANVAS RESIZE
// ═══════════════════════════════════════════════════════
function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ═══════════════════════════════════════════════════════
// AUDIO INITIALIZATION
// ═══════════════════════════════════════════════════════
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = smoothingInput.value / 100;
        analyser.minDecibels = -90;
        analyser.maxDecibels = -10;
        freqData = new Uint8Array(analyser.frequencyBinCount);
        timeData = new Uint8Array(analyser.frequencyBinCount);
    }
}

// ═══════════════════════════════════════════════════════
// AUDIO INPUT HANDLERS
// ═══════════════════════════════════════════════════════

// File Upload
audioUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (isMicActive) stopMic();
    initAudio();
    const url = URL.createObjectURL(file);
    audioPlayer.src = url;
    audioPlayer.style.display = 'block';
    if (!audioPlayer._sourceNode) {
        audioPlayer._sourceNode = audioContext.createMediaElementSource(audioPlayer);
    }
    source = audioPlayer._sourceNode;
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    audioPlayer.play();
    if (audioContext.state === 'suspended') audioContext.resume();
    startLoop();
    uploadLabel.textContent = file.name.substring(0, 18);
});

// Drag and Drop
document.addEventListener('dragover', (e) => { e.preventDefault(); dropOverlay.classList.add('active'); });
document.addEventListener('dragleave', (e) => { if (e.relatedTarget === null) dropOverlay.classList.remove('active'); });
document.addEventListener('drop', (e) => {
    e.preventDefault();
    dropOverlay.classList.remove('active');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('audio')) {
        const dt = new DataTransfer(); dt.items.add(file);
        audioUpload.files = dt.files;
        audioUpload.dispatchEvent(new Event('change'));
    }
});

// Microphone
micBtn.addEventListener('click', async () => {
    if (isMicActive) { stopMic(); return; }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        initAudio();
        if (source) { try { source.disconnect(); } catch(e){} }
        audioPlayer.pause(); audioPlayer.style.display = 'none';
        source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        isMicActive = true;
        if (audioContext.state === 'suspended') audioContext.resume();
        startLoop();
        micBtn.classList.add('active');
        micBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="12" height="16" rx="1"/></svg> Stop';
    } catch (err) {
        alert('Microphone access denied. Grant permission and try again.');
    }
});

function stopMic() {
    if (source && source.mediaStream) source.mediaStream.getTracks().forEach(t => t.stop());
    if (source) { try { source.disconnect(); } catch(e){} }
    isMicActive = false;
    micBtn.classList.remove('active');
    sysAudioBtn.classList.remove('active');
    micBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg> Mic';
    sysAudioBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> System';
}

// System Audio — uses Electron desktopCapturer (no dialog!) or falls back to getDisplayMedia
sysAudioBtn.addEventListener('click', async () => {
    if (isMicActive) { stopMic(); return; }
    try {
        let stream;
        if (isElectron) {
            // Electron path: capture system audio with ZERO dialogs
            const sourceId = await window.electronAPI.getSystemAudioSource();
            if (!sourceId) { alert('Could not find a screen source for audio capture.'); return; }
            stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    mandatory: {
                        chromeMediaSource: 'desktop'
                    }
                },
                video: {
                    mandatory: {
                        chromeMediaSource: 'desktop',
                        maxWidth: 1,
                        maxHeight: 1,
                        maxFrameRate: 1
                    }
                }
            });
            // Drop the video track — we only need audio
            stream.getVideoTracks().forEach(t => t.stop());
        } else {
            // Browser fallback: getDisplayMedia (requires dialog)
            stream = await navigator.mediaDevices.getDisplayMedia({
                video: { width: 1, height: 1, frameRate: 1 },
                audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
                preferCurrentTab: true,
                selfBrowserSurface: 'include',
                systemAudio: 'include'
            });
            if (stream.getAudioTracks().length === 0) {
                stream.getTracks().forEach(t => t.stop());
                alert('No audio captured. Make sure you check "Share audio" in the dialog.');
                return;
            }
            stream.getVideoTracks().forEach(t => t.stop());
        }
        initAudio();
        if (source) { try { source.disconnect(); } catch(e){} }
        audioPlayer.pause(); audioPlayer.style.display = 'none';
        source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        isMicActive = true;
        if (audioContext.state === 'suspended') audioContext.resume();
        startLoop();
        sysAudioBtn.classList.add('active');
        sysAudioBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="12" height="16" rx="1"/></svg> Stop';
    } catch (err) {
        console.error('System audio error:', err);
        if (!isElectron) alert('Could not capture system audio. Ensure you select "Share audio" in the dialog.');
    }
});

// ═══════════════════════════════════════════════════════
// COLOR THEMES
// ═══════════════════════════════════════════════════════
const THEMES = {
    rainbow:  (t, i) => `hsl(${(t * 360 + i * 4) % 360}, 100%, ${50 + t * 20}%)`,
    neon:     (t, i) => `hsl(${170 + t * 40}, 100%, ${40 + t * 30}%)`,
    cyberpunk:(t, i) => t > 0.7 ? `hsl(300, 100%, ${t*60}%)` : `hsl(${180 + i*2}, 100%, ${t*50}%)`,
    fire:     (t, i) => `hsl(${t * 50}, 100%, ${30 + t * 40}%)`,
    aurora:   (t, i) => `hsl(${120 + t * 80 + Math.sin(i*0.1)*30}, 85%, ${30 + t * 35}%)`,
    ocean:    (t, i) => `hsl(${200 + t * 40 + Math.sin(i*0.15)*20}, 90%, ${20 + t * 40}%)`
};

function getColor(t, i) { return (THEMES[themeSelect.value] || THEMES.neon)(t, i); }

// ═══════════════════════════════════════════════════════
// BEAT DETECTION
// ═══════════════════════════════════════════════════════
function detectBeat() {
    const sensitivity = sensitivityInput.value / 100;
    const threshold = 255 * (1 - sensitivity * 0.8);
    // Average the first 8 bins (bass)
    let bass = 0;
    for (let i = 0; i < 8; i++) bass += freqData[i];
    bass /= 8;

    const now = performance.now();
    if (bass > threshold && now - lastBeatTime > 200) {
        // Record beat
        if (lastBeatTime > 0) {
            beatHistory.push(now - lastBeatTime);
            if (beatHistory.length > 20) beatHistory.shift();
            const avg = beatHistory.reduce((a, b) => a + b, 0) / beatHistory.length;
            bpmValue = Math.round(60000 / avg);
            if (bpmValue > 300 || bpmValue < 30) bpmValue = 0;
        }
        lastBeatTime = now;
        if (strobeToggle.checked) strobeFlash = 1;
        return true;
    }
    return false;
}

// ═══════════════════════════════════════════════════════
// PARTICLE SYSTEM
// ═══════════════════════════════════════════════════════
class Particle {
    constructor(x, y, angle, speed, size, hue) {
        this.x = x; this.y = y;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = size;
        this.hue = hue;
        this.life = 1;
        this.decay = 0.008 + Math.random() * 0.015;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.99;
        this.vy *= 0.99;
        this.life -= this.decay;
    }
    draw(ctx) {
        if (this.life <= 0) return;
        const alpha = this.life * 0.8;
        const glow = glowInput.value / 100;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${alpha})`;
        ctx.fill();
        if (glow > 0.2) {
            ctx.shadowColor = `hsla(${this.hue}, 100%, 60%, ${alpha * glow})`;
            ctx.shadowBlur = this.size * 3 * glow;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}

// ═══════════════════════════════════════════════════════
// RENDER FUNCTIONS
// ═══════════════════════════════════════════════════════
const W = () => window.innerWidth;
const H = () => window.innerHeight;

function renderBars() {
    const len = freqData.length;
    const mirror = mirrorToggle.checked;
    const barCount = mirror ? Math.floor(len / 2) : len;
    const barW = W() / (mirror ? barCount * 2 : barCount);
    const glow = glowInput.value / 100;

    for (let i = 0; i < barCount; i++) {
        const t = freqData[i] / 255;
        const barH = t * H() * 0.85;
        const color = getColor(t, i);
        const x = mirror ? W() / 2 + i * barW : i * barW;
        const y = H() - barH;

        ctx.fillStyle = color;
        if (glow > 0.1) { ctx.shadowColor = color; ctx.shadowBlur = 15 * glow * t; }
        ctx.fillRect(x, y, barW - 1, barH);

        if (mirror) {
            const mx = W() / 2 - (i + 1) * barW;
            ctx.fillRect(mx, y, barW - 1, barH);
        }
    }
    ctx.shadowBlur = 0;
}

function renderRadial() {
    const cx = W() / 2, cy = H() / 2;
    const len = freqData.length;
    const baseR = Math.min(W(), H()) * 0.15;
    const maxR = Math.min(W(), H()) * 0.4;
    const glow = glowInput.value / 100;

    // Pulsing core
    let bass = 0;
    for (let i = 0; i < 8; i++) bass += freqData[i];
    bass = bass / (8 * 255);
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * (0.3 + bass * 0.7), 0, Math.PI * 2);
    const coreColor = getColor(bass, 0);
    ctx.fillStyle = coreColor;
    if (glow > 0.1) { ctx.shadowColor = coreColor; ctx.shadowBlur = 40 * glow * bass; }
    ctx.fill();
    ctx.shadowBlur = 0;

    // Radial bars
    const step = (Math.PI * 2) / len;
    for (let i = 0; i < len; i++) {
        const t = freqData[i] / 255;
        const angle = i * step - Math.PI / 2;
        const r1 = baseR;
        const r2 = baseR + t * (maxR - baseR);
        const x1 = cx + Math.cos(angle) * r1;
        const y1 = cy + Math.sin(angle) * r1;
        const x2 = cx + Math.cos(angle) * r2;
        const y2 = cy + Math.sin(angle) * r2;
        const color = getColor(t, i);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        if (glow > 0.2 && t > 0.3) { ctx.shadowColor = color; ctx.shadowBlur = 8 * glow * t; }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    ctx.shadowBlur = 0;
}

function renderWaveform() {
    const glow = glowInput.value / 100;
    const mirror = mirrorToggle.checked;
    const sliceW = W() / timeData.length;

    function drawWave(offset, flip) {
        ctx.beginPath();
        for (let i = 0; i < timeData.length; i++) {
            const v = timeData[i] / 128.0;
            const y = (v * H() / 2) * (flip ? -1 : 1) + H() / 2 + offset;
            if (i === 0) ctx.moveTo(0, y); else ctx.lineTo(i * sliceW, y);
        }
        const color = getColor(0.6, 0);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        if (glow > 0.1) { ctx.shadowColor = color; ctx.shadowBlur = 12 * glow; }
        ctx.stroke();
    }
    drawWave(0, false);
    if (mirror) drawWave(0, true);
    ctx.shadowBlur = 0;
}

function renderGrid() {
    const cols = 40, gap = 2;
    const cellW = W() / cols;
    const rows = Math.ceil(H() / cellW);
    const glow = glowInput.value / 100;
    const sensitivity = sensitivityInput.value / 100;

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const binIdx = Math.floor((x / cols) * freqData.length * 0.6);
            const yFactor = 1 - (y / rows);
            let val = (freqData[binIdx] / 255) * yFactor;
            // Bass strobe
            if (freqData[0] / 255 > (1 - sensitivity * 0.8)) val = Math.max(val, freqData[0] / 255 * 0.8);
            if (val < 0.08) { continue; }
            const color = getColor(val, x + y);
            const px = x * cellW + gap / 2;
            const py = y * cellW + gap / 2;
            const size = cellW - gap;
            ctx.fillStyle = color;
            if (glow > 0.2 && val > 0.4) { ctx.shadowColor = color; ctx.shadowBlur = 10 * glow * val; }
            ctx.fillRect(px, py, size, size);
        }
    }
    ctx.shadowBlur = 0;
}

function renderParticles(isBeat) {
    const cx = W() / 2, cy = H() / 2;
    // Spawn on beat or from high frequencies
    if (isBeat) {
        const count = 30 + Math.floor(Math.random() * 30);
        for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6;
            const size = 2 + Math.random() * 5;
            const hueBase = themeSelect.value === 'fire' ? Math.random() * 50 : themeSelect.value === 'ocean' ? 200 + Math.random() * 40 : Math.random() * 360;
            particles.push(new Particle(cx, cy, angle, speed, size, hueBase));
        }
    }
    // Ambient spawn from frequency
    for (let i = 0; i < freqData.length; i += 16) {
        const t = freqData[i] / 255;
        if (t > 0.5 && particles.length < MAX_PARTICLES && Math.random() < 0.3) {
            const angle = (i / freqData.length) * Math.PI * 2;
            particles.push(new Particle(cx, cy, angle, t * 4, t * 4, (i / freqData.length) * 360));
        }
    }
    // Update and draw
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].life <= 0) { particles.splice(i, 1); continue; }
        particles[i].draw(ctx);
    }
}

function renderDNA() {
    const glow = glowInput.value / 100;
    const time = performance.now() * 0.001;
    const cx = W() / 2;
    const amplitude = Math.min(W(), H()) * 0.2;
    const points = freqData.length;
    const stepY = H() / points;

    for (let i = 0; i < points; i++) {
        const t = freqData[i] / 255;
        const phase = (i / points) * Math.PI * 8 + time * 2;
        const x1 = cx + Math.sin(phase) * amplitude * (0.5 + t * 0.5);
        const x2 = cx - Math.sin(phase) * amplitude * (0.5 + t * 0.5);
        const y = i * stepY;
        const color1 = getColor(t, i);
        const color2 = getColor(t, i + points);
        const size = 2 + t * 4;

        // Strand 1
        ctx.beginPath(); ctx.arc(x1, y, size, 0, Math.PI * 2);
        ctx.fillStyle = color1;
        if (glow > 0.2 && t > 0.3) { ctx.shadowColor = color1; ctx.shadowBlur = 10 * glow * t; }
        ctx.fill();
        // Strand 2
        ctx.beginPath(); ctx.arc(x2, y, size, 0, Math.PI * 2);
        ctx.fillStyle = color2;
        ctx.fill();
        // Connecting rungs
        if (i % 4 === 0 && t > 0.15) {
            ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y);
            ctx.strokeStyle = `hsla(0, 0%, 100%, ${t * 0.3})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
    ctx.shadowBlur = 0;
}

// ═══════════════════════════════════════════════════════
// MAIN RENDER LOOP
// ═══════════════════════════════════════════════════════
function startLoop() {
    cancelAnimationFrame(animationId);

    function frame() {
        animationId = requestAnimationFrame(frame);
        if (!analyser) return;

        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        const w = W(), h = H();

        // Trail / fade effect — sharper with faster clear
        ctx.fillStyle = `rgba(6, 6, 10, ${vizModeSelect.value === 'particles' ? 0.12 : 0.4})`;
        ctx.fillRect(0, 0, w, h);

        // Beat detection
        const isBeat = detectBeat();

        // Strobe flash overlay
        if (strobeFlash > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${strobeFlash * 0.15})`;
            ctx.fillRect(0, 0, w, h);
            strobeFlash *= 0.85;
            if (strobeFlash < 0.01) strobeFlash = 0;
        }

        // Render based on mode
        switch (vizModeSelect.value) {
            case 'bars': renderBars(); break;
            case 'radial': renderRadial(); break;
            case 'waveform': renderWaveform(); break;
            case 'grid': renderGrid(); break;
            case 'particles': renderParticles(isBeat); break;
            case 'dna': renderDNA(); break;
        }

        // FPS & BPM
        frameCount++;
        const now = performance.now();
        if (now - lastFpsTime >= 1000) {
            fpsDisplay.textContent = frameCount + ' FPS';
            frameCount = 0;
            lastFpsTime = now;
        }
        bpmDisplay.textContent = bpmValue > 0 ? bpmValue + ' BPM' : '— BPM';
    }
    frame();
}

// ═══════════════════════════════════════════════════════
// UI EVENT LISTENERS
// ═══════════════════════════════════════════════════════
sensitivityInput.addEventListener('input', () => sensVal.textContent = sensitivityInput.value + '%');
smoothingInput.addEventListener('input', () => {
    smoothVal.textContent = smoothingInput.value + '%';
    if (analyser) analyser.smoothingTimeConstant = smoothingInput.value / 100;
});
glowInput.addEventListener('input', () => glowVal.textContent = glowInput.value + '%');

togglePanel.addEventListener('click', () => {
    uiContainer.classList.toggle('collapsed');
    togglePanel.textContent = uiContainer.classList.contains('collapsed') ? '▶' : '▼';
});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    switch (e.key.toLowerCase()) {
        case 'h': uiContainer.classList.toggle('collapsed'); break;
        case 'm': micBtn.click(); break;
        case 's': sysAudioBtn.click(); break;
        case '1': vizModeSelect.value = 'grid'; break;
        case '2': vizModeSelect.value = 'bars'; break;
        case '3': vizModeSelect.value = 'radial'; break;
        case '4': vizModeSelect.value = 'waveform'; break;
        case '5': vizModeSelect.value = 'particles'; break;
        case '6': vizModeSelect.value = 'dna'; break;
    }
});

// ═══════════════════════════════════════════════════════
// ELECTRON WINDOW CONTROLS
// ═══════════════════════════════════════════════════════
if (isElectron) {
    const pinBtn = document.getElementById('pin-btn');
    const minBtn = document.getElementById('min-btn');
    const maxBtn = document.getElementById('max-btn');
    const closeBtn = document.getElementById('close-btn');

    minBtn.addEventListener('click', () => window.electronAPI.minimizeWindow());
    maxBtn.addEventListener('click', async () => {
        const isMax = await window.electronAPI.maximizeWindow();
        maxBtn.textContent = isMax ? '❐' : '□';
    });
    closeBtn.addEventListener('click', () => window.electronAPI.closeWindow());
    pinBtn.addEventListener('click', async () => {
        const isOnTop = await window.electronAPI.toggleAlwaysOnTop();
        pinBtn.classList.toggle('pinned', isOnTop);
    });

    // Listen for global hotkey always-on-top changes
    window.electronAPI.onAlwaysOnTopChanged((isOnTop) => {
        pinBtn.classList.toggle('pinned', isOnTop);
    });
} else {
    // Hide title bar in browser mode
    const titleBar = document.getElementById('title-bar');
    if (titleBar) titleBar.style.display = 'none';
}
