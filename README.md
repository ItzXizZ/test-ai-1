# AI Chat Avatar Feature

A complete AI-powered virtual companion system with 3D avatar, real-time voice interaction, personality modes, and advanced conversation management.

## ✨ Features

### 🎭 **Multi-Personality System**
- **4 Distinct Personalities**: Lover, Happy, Sad, Angry modes
- **Unique AI Behaviors**: Each personality has distinct system prompts and responses
- **Separate Conversation Threads**: Individual chat history per personality
- **Visual Personality Indicators**: Emojis and color-coded UI

### 🎤 **Advanced Voice Interaction**
- **Speech Recognition**: Real-time voice input with silence detection
- **Proper Microphone Control**: Click to start/stop (no always-on behavior)
- **Text-to-Speech**: ElevenLabs integration with fallback to browser TTS
- **Real-time Lip Sync**: wawa-lipsync integration for natural avatar animation

### 🎨 **3D Avatar System**
- **Realistic 3D Model**: High-quality avatar with facial expressions
- **Dynamic Animations**: Personality-aware animations and expressions
- **Facial Expression Mapping**: Multiple expressions (smile, sad, angry, surprised, etc.)
- **Camera Controls**: Multiple viewing angles and zoom levels

### 💬 **Intelligent Chat Management**
- **Conversation History**: Persistent chat threads per personality
- **Context Awareness**: AI remembers previous conversations
- **Emotion Detection**: Basic emotion recognition from voice input
- **Response Optimization**: Prevents duplicate audio playback

## 🏗️ Architecture

### Frontend Components
```
frontend/
├── components/
│   ├── EnhancedAvatar.jsx      # Main 3D avatar with lip sync
│   ├── PersonalitySelector.jsx # Personality mode switcher
│   ├── UI.jsx                  # Chat interface components
│   └── CameraControls.jsx      # 3D camera management
├── hooks/
│   └── useChat.jsx             # Chat state management & API integration
├── pages/
│   ├── AIShuraMain.jsx         # Main chat interface
│   └── VirtualCompanion.jsx    # Alternative interface
└── services/
    └── chatService.js          # Backend API communication
```

### Backend Services
```
backend/
├── index.js                    # Express server with OpenAI & ElevenLabs
├── audios/                     # Generated audio files
├── package.json                # Dependencies
└── README.md                   # Backend setup guide
```

### Assets & Models
```
assets/
├── 64f1a714fe61576b46f27ca2.glb  # Main avatar model
├── animations.glb                 # Avatar animations
└── rpm.fbx                       # Alternative model format
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- OpenAI API Key
- ElevenLabs API Key (optional, has fallback)
- Modern web browser with microphone access

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install

# Create .env file
echo "OPENAI_API_KEY=your_key_here" > .env
echo "ELEVENLABS_API_KEY=your_key_here" >> .env

npm start
```

### Environment Variables
```env
# Backend (.env)
OPENAI_API_KEY=sk-your-openai-key
ELEVENLABS_API_KEY=your-elevenlabs-key
ELEVENLABS_VOICE_ID=voice-id-here

# Frontend (.env)
VITE_API_URL=http://localhost:3000
```

## 🎯 Usage

### Basic Chat Flow
1. **Start Application**: Launch frontend and backend
2. **Grant Microphone Permission**: Allow browser microphone access
3. **Select Personality**: Choose from 4 available personality modes
4. **Start Chatting**: Click microphone to start voice interaction
5. **Switch Personalities**: Each maintains separate conversation history

### Personality Modes
- **💕 Lover Mode**: Passionate, romantic, affectionate responses
- **😊 Happy Mode**: Joyful, energetic, optimistic personality  
- **😢 Sad Mode**: Melancholic, vulnerable, seeking comfort
- **😠 Angry Mode**: Frustrated, direct, expressing strong emotions

### Voice Controls
- **Microphone Button**: Click to start/stop listening
- **Auto-Response**: AI responds after 1 second of silence
- **Clear Button**: Reset current personality's conversation
- **Personality Button**: Switch between different AI personalities

## 🔧 Technical Details

### Key Technologies
- **Frontend**: React, Three.js, React Three Fiber, Framer Motion
- **Backend**: Express.js, OpenAI GPT-3.5, ElevenLabs TTS
- **3D Graphics**: Three.js with GLTF models
- **Audio**: Web Audio API, wawa-lipsync for lip sync
- **Voice**: Web Speech API, ElevenLabs TTS

### API Endpoints
```javascript
POST /chat
{
  "message": "user message",
  "conversationHistory": [...],
  "personalityId": "lover",
  "systemPrompt": "custom prompt"
}
```

### Real-time Features
- **Speech Recognition**: Continuous listening with silence detection
- **Lip Sync**: Real-time viseme generation from audio
- **Animation System**: Personality-aware facial expressions
- **State Management**: Separate conversation threads per personality

## 📁 File Structure

### Core Files
- **`EnhancedAvatar.jsx`**: 3D avatar with advanced lip sync and expressions
- **`useChat.jsx`**: Central chat management with personality support
- **`AIShuraMain.jsx`**: Main interface with voice controls
- **`PersonalitySelector.jsx`**: UI for switching AI personalities
- **`backend/index.js`**: Server with OpenAI and ElevenLabs integration

### Configuration Files
- **`package.json`**: Dependencies for frontend and backend
- **`.env`**: Environment variables for API keys
- **`README.md`**: This documentation file

## 🐛 Troubleshooting

### Common Issues
1. **Microphone Not Working**: Check browser permissions
2. **Avatar Not Loading**: Verify model files in `/assets`
3. **No Voice Response**: Check ElevenLabs API key and quota
4. **Personality Not Switching**: Clear browser cache

### Debug Mode
Enable console logging to see:
- Speech recognition events
- API request/response data
- Avatar animation states
- Lip sync processing

## 🔄 Recent Updates

### v2.0.0 - Personality System Overhaul
- ✅ Fixed microphone always-on issue
- ✅ Implemented 4 distinct AI personalities
- ✅ Added separate conversation threads
- ✅ Enhanced UI with personality indicators
- ✅ Improved backend system prompt handling

### v1.0.0 - Initial Release
- Basic 3D avatar with lip sync
- Voice recognition and TTS
- Single personality mode
- Real-time conversation

## 📄 License

This AI Chat Avatar feature is part of the AIShura project. See main project for licensing details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

For issues and questions:
- Check the troubleshooting section
- Review console logs for errors
- Ensure all API keys are properly configured
- Verify microphone permissions in browser

---

**Built with ❤️ for the AIShura Virtual Companion Platform**
