# Speech to Text Web (Gemini Sinhala/English Transcriber)

A web app for transcribing and talking with Google Gemini in Sinhala and English. It has two modes: a live voice conversation with real-time transcription, and transcription of uploaded audio or video files.

**Live demo:** [https://kdjayakody.github.io/speech-to-text-web/](https://kdjayakody.github.io/speech-to-text-web/)

The GitHub Pages demo is a static client-side app. It does **not** ship with a Gemini API key. Paste your own key in the page; it is stored only in your browser (`localStorage`).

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

## Use the live demo

1. Open [https://kdjayakody.github.io/speech-to-text-web/](https://kdjayakody.github.io/speech-to-text-web/).
2. Create a Gemini API key at [Google AI Studio](https://aistudio.google.com/apikey).
3. Paste the key into **Gemini API key** and click **Save key**.
4. Use **Live Conversation** (microphone required) or **Upload File**.

The key stays in this browser only. Use **Clear** to remove it.

## Local setup

**Prerequisites:** Node.js 20+ and a Gemini API key.

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/kdjayakody/speech-to-text-web.git
   cd speech-to-text-web
   npm install
   ```

2. Copy the example env file and add your key (or paste the key in the UI after starting the app):

   ```bash
   cp .env.example .env.local
   ```

   ```bash
   GEMINI_API_KEY=your_gemini_api_key
   ```

   Do not commit `.env` or `.env.local`. `vite.config.ts` exposes `GEMINI_API_KEY` to the app as `process.env.API_KEY` for local development.

3. Start the development server (runs on port 3000):

   ```bash
   npm run dev
   ```

Other scripts:

```bash
npm run build    # production build
npm run preview  # preview the production build
```

## GitHub Pages

Pushes to `main` run [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which builds `dist/` and deploys it with GitHub Pages.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The published site is:

[https://kdjayakody.github.io/speech-to-text-web/](https://kdjayakody.github.io/speech-to-text-web/)

Vite is configured with `base: './'` so asset URLs work on that project path.

## Project structure

```
App.tsx                      Header, API key panel, and mode tabs
components/ApiKeyPanel.tsx   Browser-only Gemini API key entry
components/LiveMode.tsx      Live voice conversation with Gemini Live API
components/FileMode.tsx      Audio/video file upload and transcription
components/Visualizer.tsx    Audio visualizer component
utils/apiKey.ts              Env + localStorage API key helpers
utils/audio.ts               Audio helpers: PCM encoding, base64, downsampling
types.ts                     Message and mode types
```

> This project was generated with Google AI Studio. The original AI Studio project link from the previous README: https://ai.studio/apps/drive/1CRHWohzjQwvjbtIdGRyHyz12xp04OSsm

## License

This project is licensed under the [MIT License](LICENSE).
