# Virtual Girlfriend Backend

A backend server for the virtual girlfriend app that uses OpenAI's ChatGPT, Whisper, and TTS services.

## Features

- **Text-to-Speech**: Uses OpenAI TTS instead of ElevenLabs
- **Speech-to-Text**: Ready for OpenAI Whisper integration
- **Chat Responses**: Powered by ChatGPT
- **Lip Sync**: Uses Rhubarb for facial animation
- **Existing Audio Support**: Works with pre-recorded audio files

## Prerequisites

1. **FFmpeg**: Required for audio processing
   ```powershell
   winget install Gyan.FFmpeg
   ```

2. **Node.js**: Version 16 or higher

3. **OpenAI API Key**: Get one from [OpenAI Platform](https://platform.openai.com/api-keys)

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   Create a `.env` file in the backend directory with:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   TTS_VOICE=alloy
   ```

3. **Install Rhubarb** (for lip sync):
   - Download from: https://github.com/DanielSWolf/rhubarb/releases
   - Extract to `bin/rhubarb.exe` in the backend directory

## Running the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### POST `/chat`
Send text messages and get AI responses with audio.

**Request**:
```json
{
  "message": "Hello, how are you?"
}
```

**Response**:
```json
{
  "messages": [
    {
      "text": "Hello! I'm doing great, thank you for asking!",
      "audio": "base64_encoded_audio",
      "lipsync": { "mouthCues": [...] },
      "facialExpression": "smile",
      "animation": "Talking_1"
    }
  ]
}
```

### POST `/chat-audio`
Send audio input and get AI responses (for future Whisper integration).

**Request**:
```json
{
  "audioData": "base64_encoded_audio"
}
```

**Response**:
```json
{
  "transcribedText": "Hello, how are you?",
  "messages": [...]
}
```

## Audio Files

The backend includes pre-recorded audio files for:
- **Intro messages**: Welcome messages when no input is provided
- **API warning messages**: When OpenAI API key is not configured

## Available Animations

- `Talking_0`, `Talking_1`, `Talking_2`
- `Crying`, `Laughing`, `Rumba`
- `Idle`, `Terrified`, `Angry`

## Available Facial Expressions

- `smile`, `sad`, `angry`
- `surprised`, `funnyFace`, `default`

## TTS Voices

Available OpenAI TTS voices:
- `alloy` (default)
- `echo`, `fable`, `onyx`
- `nova`, `shimmer`

## Notes

- The backend will use existing audio files when no API key is provided
- FFmpeg is used for audio format conversion
- Rhubarb is used for lip sync generation
- All generated audio files are saved in the `audios/` directory
