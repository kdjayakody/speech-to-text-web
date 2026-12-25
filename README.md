# Speech to Text Web (Gemini Sinhala/English Transcriber)

A web app for transcribing and talking with Google Gemini in Sinhala and English. It has two modes: a live voice conversation with real-time transcription, and transcription of uploaded audio or video files.

## Features

### Live Conversation

- Starts a Gemini Live API session (`gemini-2.5-flash-native-audio-preview-09-2025`) and streams microphone audio to it.
- The assistant replies with audio and is instructed to answer in Sinhala when you speak Sinhala and in English when you speak English.
- Input and output audio transcriptions are enabled, and each turn is added to a chat-style transcript with timestamps.
- Microphone audio is captured with echo cancellation and noise suppression and downsampled to 16 kHz before sending.
- Handles interruptions by stopping playback of the model's audio.
- **Start Live Conversation** / **End Session** controls, plus microphone permission error messages.

### Upload File

- Upload an audio or video file (for example MP3, WAV, MP4, WEBM), up to 20 MB.
- Gemini (`gemini-2.5-flash`) transcribes the file, detects English or Sinhala, writes Sinhala in Sinhala script, and labels multiple speakers as "Speaker 1", "Speaker 2", etc. when possible.
- Shows the transcription result or an error message.

## Tech stack

- React 19 + TypeScript
- Vite 6
- [`@google/genai`](https://www.npmjs.com/package/@google/genai) (Gemini API and Gemini Live API)
- Web Audio API and `getUserMedia` for microphone capture and playback
- [`lucide-react`](https://lucide.dev/) icons
- Tailwind CSS (CDN)

## Getting started

**Prerequisites:** Node.js

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set your Gemini API key. The repository includes a `.env` file with a `GEMINI_API_KEY` entry; put your key there, or create `.env.local`:

   ```bash
   GEMINI_API_KEY=your_gemini_api_key
   ```

   `vite.config.ts` exposes `GEMINI_API_KEY` to the app as `process.env.API_KEY`.

3. Start the development server (runs on port 3000):

   ```bash
   npm run dev
   ```

Other scripts:

```bash
npm run build    # production build
npm run preview  # preview the production build
```

> This project was generated with Google AI Studio. The original AI Studio project link from the previous README: https://ai.studio/apps/drive/1CRHWohzjQwvjbtIdGRyHyz12xp04OSsm

## Project structure

```
App.tsx                   Header and tabs for switching between modes
components/LiveMode.tsx   Live voice conversation with Gemini Live API
components/FileMode.tsx   Audio/video file upload and transcription
components/Visualizer.tsx Audio visualizer component
utils/audio.ts            Audio helpers: PCM encoding, base64, downsampling
types.ts                  Message and mode types
```

## License

This project is licensed under the [MIT License](LICENSE).
