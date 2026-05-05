# Dynamic Strobe LED Wall — Advanced Audio Visualizer

A high-performance, canvas-based audio visualizer with **6 stunning visualization modes**, real-time beat/BPM detection, particle physics, and a premium glassmorphism control panel. Built with vanilla HTML, CSS, and JavaScript — zero dependencies.

![Strobe LED Wall](https://img.shields.io/badge/Visualizer-Audio_Reactive-00ffcc?style=for-the-badge)

## ✨ Features

### 🎨 6 Visualization Modes
| Mode | Description |
|------|-------------|
| **LED Grid** | Classic strobe LED wall with frequency-mapped cells |
| **Spectrum Bars** | Vertical bars with mirror mode support |
| **Radial Circle** | Circular spectrum with pulsing core |
| **Waveform** | Real-time audio waveform with glow trails |
| **Particles** | Physics-based particle system that bursts on beats |
| **DNA Helix** | Double-helix strand animated by frequency data |

### 🎵 Audio Input
- **File Upload** — drag & drop or click to upload any audio file
- **Microphone** — captures ambient audio (echo/noise cancellation disabled for raw input)
- **System Audio** — captures audio from any browser tab or system app (e.g. YouTube, Spotify). Uses `getDisplayMedia` with `preferCurrentTab` for a streamlined one-click experience. Just pick a tab and make sure "Share audio" is checked.

### 🎛️ Controls
- **Sensitivity** — how intensely the visualizer reacts to audio peaks
- **Smoothing** — fluid motion vs. snappy/sharp response (default 50% for crisp visuals)
- **Glow Intensity** — neon glow and bloom strength
- **Mirror Mode** — symmetric visualization (bars, waveform)
- **Bass Strobe Flash** — white flash overlay on bass hits

### 🎹 6 Color Themes
Rainbow · Neon Cyan · Cyberpunk · Fire · Aurora Borealis · Deep Ocean

### 📊 Real-time Stats
- **BPM Detection** — estimates tempo from beat intervals
- **FPS Counter** — monitors rendering performance

### ⌨️ Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `F` | Toggle fullscreen |
| `H` | Hide/show control panel |
| `M` | Toggle microphone |
| `S` | Toggle system audio |
| `1-6` | Switch visualization mode |

## 🚀 How to Run

```bash
npx serve -p 3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 Tips
- For **YouTube / Spotify reactivity**: click **System** and select the tab playing audio. Make sure to check "Share audio" in the dialog.
- Alternatively, click **Mic** and play audio through your speakers — the mic picks it up naturally.
- Use **low smoothing** for EDM/electronic music and **high smoothing** for ambient/chill tracks.
- **Drag and drop** an audio file directly onto the page to load it instantly.

## 🛠️ Tech Stack
- HTML5 Canvas API (2D rendering at 60fps)
- Web Audio API (AnalyserNode, 1024 FFT, frequency + time-domain analysis)
- `getDisplayMedia` with `preferCurrentTab` for system audio capture
- Vanilla CSS3 (glassmorphism, custom range sliders, toggle switches)
- Zero external dependencies
