# Dynamic Strobe LED Wall

A high-performance, dynamic LED wall visualizer built with vanilla HTML, CSS, and JavaScript. The app uses the **Web Audio API** to analyze audio frequencies in real-time and map them to a responsive, neon-styled CSS Grid.

## Features

- **Real-time Audio Visualization**: Watch your music come alive on a digital LED wall.
- **Multiple Audio Sources**:
  - **Upload Audio File**: Select any local audio file (MP3, WAV) to play and visualize.
  - **Microphone Input**: Reacts to your voice or ambient music playing nearby.
  - **System/Tab Audio**: Capture audio directly from your browser tabs (e.g., a YouTube video) or system audio (via screen share dialog).
- **Customizable UI**:
  - **Sensitivity**: Adjust how intensely the LEDs react, especially for strobe effects on bass hits.
  - **Grid Size**: Dynamically change the resolution of the LED wall to fit your aesthetic.
  - **Themes**: Multiple glowing color palettes to choose from (Rainbow, Neon Blue, Cyberpunk, Fire).
- **Glassmorphism Aesthetic**: Sleek, modern control panel floating over a deep, dark background.

## How to Run Locally

You can serve this project using any local web server. For example, using Node.js:

1. Install `serve` globally (if you haven't):
   ```bash
   npm install -g serve
   ```
2. Run the server in this directory:
   ```bash
   npx serve -p 3000
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide

1. **System Audio (YouTube, Spotify, etc.)**: 
   - Click "System Audio".
   - In the browser dialog that appears, select the Chrome Tab or Window you are playing audio from.
   - **Crucial step**: Make sure you toggle the "Share audio" switch ON in the dialog prompt.
2. **Microphone**: Click the microphone button and grant the browser permission to access your mic.
3. **Audio File**: Click the file upload button to pick a local music file.

## Technologies Used

- Vanilla HTML5
- CSS3 (Variables, Grid, Flexbox, Animations, Drop-shadows)
- JavaScript (Web Audio API, `requestAnimationFrame`, `getUserMedia`, `getDisplayMedia`)
