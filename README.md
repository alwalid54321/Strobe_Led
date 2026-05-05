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
- **Microphone** — captures ambient audio with echo/noise cancellation disabled for raw input

### 🎛️ Controls
- **Sensitivity** — how intensely the visualizer reacts
- **Smoothing** — fluid motion vs. snappy response
- **Glow Intensity** — neon glow and bloom strength
- **Mirror Mode** — symmetric visualization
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
| `1-6` | Switch visualization mode |

## 🚀 How to Run

```bash
npx serve -p 3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 Tips
- For **YouTube / Spotify reactivity**: click Microphone and play audio through your speakers — the mic will pick it up naturally
- Use **low smoothing** for EDM/electronic music and **high smoothing** for ambient/chill tracks
- **Drag and drop** an audio file directly onto the page to load it instantly

## 🛠️ Tech Stack
- HTML5 Canvas API (2D rendering)
- Web Audio API (AnalyserNode, frequency/time-domain analysis)
- Vanilla CSS3 (glassmorphism, custom range sliders, toggle switches)
- Zero dependencies
