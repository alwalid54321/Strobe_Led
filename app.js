const ledWall = document.getElementById('led-wall');
const audioUpload = document.getElementById('audio-upload');
const micBtn = document.getElementById('mic-btn');
const sysAudioBtn = document.getElementById('sys-audio-btn');
const audioPlayer = document.getElementById('audio-player');
const sensitivityInput = document.getElementById('sensitivity');
const gridSizeInput = document.getElementById('grid-size');
const themeSelect = document.getElementById('theme');

let audioContext;
let analyser;
let source;
let dataArray;
let leds = [];
let isMicActive = false;
let animationId;

// Initialize Web Audio API
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
    }
}

// Setup Grid
function createGrid(size) {
    ledWall.innerHTML = '';
    leds = [];
    
    // Calculate columns and rows based on aspect ratio
    const aspect = window.innerWidth / window.innerHeight;
    const cols = size;
    const rows = Math.floor(size / aspect);
    
    ledWall.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    ledWall.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    
    const totalLeds = cols * rows;
    for (let i = 0; i < totalLeds; i++) {
        const led = document.createElement('div');
        led.className = 'led';
        ledWall.appendChild(led);
        leds.push({
            element: led,
            x: i % cols,
            y: Math.floor(i / cols),
            cols: cols,
            rows: rows
        });
    }
}

// File Upload Handler
audioUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        if (isMicActive) {
            source.disconnect();
            isMicActive = false;
        }
        initAudio();
        
        const url = URL.createObjectURL(file);
        audioPlayer.src = url;
        audioPlayer.style.display = 'block';
        
        if (source && source.mediaElement !== audioPlayer) {
            source.disconnect();
        }
        
        // Ensure we only create the media element source once per element
        if (!audioPlayer.sourceNode) {
            audioPlayer.sourceNode = audioContext.createMediaElementSource(audioPlayer);
        }
        source = audioPlayer.sourceNode;
        source.connect(analyser);
        analyser.connect(audioContext.destination);
        
        audioPlayer.play();
        if(audioContext.state === 'suspended') {
            audioContext.resume();
        }
        startAnimation();
    }
});

// Microphone Handler
micBtn.addEventListener('click', async () => {
    if (isMicActive) {
        stopAudioCapture();
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        startAudioCapture(stream, micBtn, 'Mic Active');
    } catch (err) {
        console.error('Error accessing microphone:', err);
        alert('Could not access microphone. Please ensure permissions are granted.');
    }
});

// System Audio Handler
sysAudioBtn.addEventListener('click', async () => {
    if (isMicActive) {
        stopAudioCapture();
        return;
    }
    try {
        // Request display media to capture system/tab audio
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true, // Video is required to prompt the screen share dialog
            audio: true
        });
        
        // We only care about the audio track. We don't display the video.
        startAudioCapture(stream, sysAudioBtn, 'System Audio Active');
        
        // Listen for user stopping sharing via the browser UI
        stream.getVideoTracks()[0].addEventListener('ended', stopAudioCapture);
        
    } catch (err) {
        console.error('Error accessing system audio:', err);
        alert('Could not capture system audio. Ensure you select "Share Audio" in the dialog.');
    }
});

function startAudioCapture(stream, activeBtn, btnText) {
    initAudio();
    
    if (source) source.disconnect();
    audioPlayer.pause();
    audioPlayer.style.display = 'none';
    
    source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    // Do NOT connect to destination to avoid echo/feedback loop
    
    isMicActive = true;
    if(audioContext.state === 'suspended') {
        audioContext.resume();
    }
    startAnimation();
    
    // Reset buttons
    micBtn.textContent = 'Microphone';
    micBtn.style.background = 'linear-gradient(135deg, #00ffcc, #00b3ff)';
    sysAudioBtn.textContent = 'System Audio';
    sysAudioBtn.style.background = 'linear-gradient(135deg, #00ffcc, #00b3ff)';
    
    // Highlight active button
    activeBtn.textContent = btnText + ' (Stop)';
    activeBtn.style.background = 'linear-gradient(135deg, #ff0055, #ff0000)';
}

function stopAudioCapture() {
    if(isMicActive && source) {
        // Stop all tracks
        source.mediaStream.getTracks().forEach(track => track.stop());
        source.disconnect();
        isMicActive = false;
        
        micBtn.textContent = 'Microphone';
        micBtn.style.background = 'linear-gradient(135deg, #00ffcc, #00b3ff)';
        sysAudioBtn.textContent = 'System Audio';
        sysAudioBtn.style.background = 'linear-gradient(135deg, #00ffcc, #00b3ff)';
        
        cancelAnimationFrame(animationId);
        // Reset LEDs
        leds.forEach(led => {
            led.element.style.backgroundColor = 'var(--led-off)';
            led.element.style.boxShadow = 'none';
        });
    }
}

function getColor(val, led, theme) {
    // If value is too low, keep it off
    if (val < 20) return 'var(--led-off)';
    
    // Normalize val (0 to 1) based on sensitivity
    const sensitivity = parseInt(sensitivityInput.value);
    let intensity = Math.min(val / (255 - sensitivity + 50), 1);
    
    // Strobe effect: if intensity is very high, max it out
    if (val > parseInt(sensitivityInput.value)) {
        intensity = 1;
    } else {
        // Smooth out lower values
        intensity = intensity * 0.5;
    }

    if (intensity < 0.1) return 'var(--led-off)';

    const distFromCenter = Math.sqrt(Math.pow((led.x - led.cols/2)/(led.cols/2), 2) + Math.pow((led.y - led.rows/2)/(led.rows/2), 2));
    
    let hue, sat, light;

    switch(theme) {
        case 'rainbow':
            hue = (val + led.x * 5 + led.y * 5) % 360;
            sat = '100%';
            light = `${intensity * 60}%`;
            break;
        case 'neon-blue':
            hue = 180 + (val / 255) * 60; // 180 to 240 (cyan to blue)
            sat = '100%';
            light = `${intensity * 60}%`;
            break;
        case 'cyberpunk':
            // Magenta, Yellow, Cyan
            hue = val > 200 ? 300 : (val > 100 ? 60 : 180);
            sat = '100%';
            light = `${intensity * 50}%`;
            break;
        case 'fire':
            hue = (1 - distFromCenter) * 60 + (val/255)*20; // 0 to 60 (red to yellow)
            sat = '100%';
            light = `${intensity * 50}%`;
            break;
        default:
            hue = 0; sat = '0%'; light = `${intensity * 100}%`;
    }

    const color = `hsl(${hue}, ${sat}, ${light})`;
    const glow = `0 0 ${intensity * 20}px ${color}`;
    
    return { color, glow };
}

function startAnimation() {
    cancelAnimationFrame(animationId);
    
    function renderFrame() {
        animationId = requestAnimationFrame(renderFrame);
        analyser.getByteFrequencyData(dataArray);
        
        const theme = themeSelect.value;
        const sensitivity = parseInt(sensitivityInput.value);
        
        // Map frequency data to grid
        // dataArray has 128 bins. We map them to the grid.
        
        for (let i = 0; i < leds.length; i++) {
            const led = leds[i];
            
            // Map the LED's X position to a frequency bin
            // We focus more on the lower to mid frequencies for better visual impact
            const binIndex = Math.floor((led.x / led.cols) * (dataArray.length * 0.6));
            
            // Combine with Y position for a 2D effect (lower rows = higher intensity)
            const yFactor = 1 - (led.y / led.rows);
            
            let val = dataArray[binIndex] * yFactor;
            
            // Add global bass spike strobe effect to center
            if (dataArray[0] > sensitivity) { // Bass is typically in the first few bins
                val = Math.max(val, dataArray[0] * 0.8);
            }

            const style = getColor(val, led, theme);
            
            if (typeof style === 'string') {
                led.element.style.backgroundColor = style;
                led.element.style.boxShadow = 'none';
            } else {
                led.element.style.backgroundColor = style.color;
                if (val > sensitivity) {
                    led.element.style.boxShadow = style.glow;
                } else {
                    led.element.style.boxShadow = 'none';
                }
            }
        }
    }
    
    renderFrame();
}

// Event Listeners for UI
gridSizeInput.addEventListener('input', (e) => {
    createGrid(parseInt(e.target.value));
});

window.addEventListener('resize', () => {
    createGrid(parseInt(gridSizeInput.value));
});

// Initial Setup
createGrid(parseInt(gridSizeInput.value));
