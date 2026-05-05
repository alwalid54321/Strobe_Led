# Dynamic Strobe LED Wall — Advanced Audio Visualizer

A high-performance, canvas-based audio visualizer with **6 stunning visualization modes**, real-time beat/BPM detection, particle physics, and a premium glassmorphism control panel. Runs as an **Electron desktop app** with native system audio capture — no screen sharing dialogs.

![Strobe LED Wall](https://img.shields.io/badge/Visualizer-Audio_Reactive-00ffcc?style=for-the-badge)
![Electron](https://img.shields.io/badge/Platform-Electron-47848f?style=for-the-badge)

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
- **Microphone** — captures ambient audio (raw, unprocessed)
- **System Audio** — **zero-dialog** capture of all system/device audio (YouTube, Spotify, games, etc.) via Electron's native `desktopCapturer` API

### 🎛️ Controls
- **Sensitivity** — how intensely the visualizer reacts
- **Smoothing** — fluid motion vs. snappy/sharp response
- **Glow Intensity** — neon glow and bloom strength
- **Mirror Mode** — symmetric visualization
- **Bass Strobe Flash** — white flash overlay on bass hits

### 🎹 6 Color Themes
Rainbow · Neon Cyan · Cyberpunk · Fire · Aurora Borealis · Deep Ocean

### 📊 Real-time Stats
- **BPM Detection** — estimates tempo from beat intervals
- **FPS Counter** — monitors rendering performance

### 🖥️ Desktop App Features
- **Frameless window** with custom title bar
- **Always on Top** — pin the visualizer above all windows
- **System Tray** — minimize to tray with quick controls
- **Global Hotkeys** — `Ctrl+Shift+V` to show/hide, `Ctrl+Shift+T` to pin on top

### ⌨️ Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `H` | Hide/show control panel |
| `M` | Toggle microphone |
| `S` | Toggle system audio |
| `1-6` | Switch visualization mode |
| `Ctrl+Shift+V` | Show/Hide window (global) |
| `Ctrl+Shift+T` | Toggle always-on-top (global) |

## 🚀 How to Run

```bash
npm install
npm start
```

### Browser Mode (fallback)
The app also works in a regular browser (system audio will use the screen-share dialog):
```bash
npx serve -p 3000
```

## 🛠️ Tech Stack
- **Electron** (desktop shell, system tray, global hotkeys)
- HTML5 Canvas API (2D rendering at 60fps)
- Web Audio API (AnalyserNode, 1024 FFT)
- `desktopCapturer` for native system audio loopback
- Vanilla CSS3 (glassmorphism, custom controls)
- Zero external runtime dependencies
