# AI Smart Surveillance System

A comprehensive Python-based surveillance system featuring:
- **Facial Recognition**: Identifies known individuals; interacts with unknown ones.
- **Multilingual Interaction**: Automatically detects language and speaks using Whisper & gTTS.
- **Hazard Detection**: Visual detection of Fire and Smoke.
- **Violence Detection**: Detects weapons (knives, bats) and distress keywords ("Help", "Bachao").
- **Object/Animal Detection**: Tracks and counts people, cats, dogs, etc.
- **Mobile Responsive Dashboard**: Access live stream and stats from any device.

## Prerequisites

1. **Python 3.9+**
2. **FFmpeg**: Required for Whisper audio processing.
   - *Windows*: `choco install ffmpeg` or download from [ffmpeg.org](https://ffmpeg.org).
3. **C++ Build Tools**: Required for `dlib` (Face Recognition).
   - [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/).

## Installation

```bash
pip install -r requirements.txt
```

## How to Use

1. **Enroll Yourself**:
   Run the enrollment script to add your face to the authorized list.
   ```bash
   python enroll_face.py
   ```

2. **Start the System**:
   ```bash
   python src/surveillance_node.py
   ```

3. **Access the Dashboard**:
   - On your PC: Open `http://localhost:5000`
   - On your Smartphone: Open `http://<your-pc-ip>:5000` (Ensure both are on the same WiFi).

## Project Structure
- `src/`: Core logic (Detection, Audio, Face Rec, Server).
- `faces/`: Database of known face images.
- `templates/`: Dashboard UI.
