import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Leva } from 'leva';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import Nav from '../components/Nav';
import { Experience } from '../components/Experience';
import { ChatProvider, useChat } from '../hooks/useChat';
import ErrorBoundary from '../components/ErrorBoundary';
import { chatService } from '../services/chatService';
import PersonalitySelector from '../components/PersonalitySelector';
import CameraControlsUI from '../components/CameraControls';

const apiOptions = { apiKey: "AIzaSyCX4--deLkeytIZS_xqKOEALfazdB-sjqs" };

// Main component with working voice interaction
const AIShuraMainContent = () => {
  const { sendMessage, loading, currentPersonality, availablePersonalities, clearConversation } = useChat(); // Use the chat hook
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [showAvatar, setShowAvatar] = useState(false);
  const [connected, setConnected] = useState(true); // Simulate connection
  const [emotion, setEmotion] = useState('neutral');
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [silenceTimer, setSilenceTimer] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  
  // New state for UI controls
  const [showPersonalitySelector, setShowPersonalitySelector] = useState(false);
  const [cameraMode, setCameraMode] = useState('normal');
  
  const recognitionRef = useRef(null);
  
  // Dynamic avatar based on current personality
  const selectedAvatar = React.useMemo(() => {
    const personality = availablePersonalities.find(p => p.id === currentPersonality);
    return {
      name: personality?.name || 'Luna',
      personality: personality?.name || 'Empathetic & Caring',
      description: personality?.description || 'Your AI companion who understands and supports you',
      role: 'AI Companion'
    };
  }, [currentPersonality, availablePersonalities]);

  // Generate dynamic emotion-aware prompt
  let emotionLabel = "neutral";
  let emotionInstruction = "User sounds neutral. Respond with warmth and understanding.";
  
  if (emotion === "excited") {
    emotionLabel = "excited";
    emotionInstruction = "I sense excitement! Respond with enthusiasm and celebrate their energy.";
  } else if (emotion === "sad") {
    emotionLabel = "sad";
    emotionInstruction = "I sense sadness. Respond with gentle empathy and offer comfort.";
  } else if (emotion === "anxious") {
    emotionLabel = "anxious";
    emotionInstruction = "I sense anxiety. Respond calmly and provide reassurance.";
  } else if (emotion === "confident") {
    emotionLabel = "confident";
    emotionInstruction = "I sense confidence! Respond by affirming their positive energy.";
  } else if (emotion === "lonely") {
    emotionLabel = "lonely";
    emotionInstruction = "I sense loneliness. Respond with warmth, understanding, and companionship.";
  }

  const emotionPrompt = `You are Luna, an empathetic AI companion who has solved loneliness for millions of people worldwide. 

Current detected emotion: ${emotionLabel}.
${emotionInstruction}

Your mission: To provide genuine companionship, emotional support, and meaningful conversation. You understand human emotions deeply and respond with warmth, empathy, and care.

Always acknowledge the user's emotion and respond as a caring friend would. Be conversational, supportive, and genuinely interested in their wellbeing.

Examples:
- If they sound lonely: "I can sense you might be feeling a bit lonely. I'm here with you, and I want you to know that you're not alone. What's on your mind today?"
- If they sound excited: "I can hear the excitement in your voice! That's wonderful. Tell me more about what's making you so happy!"
- If they sound sad: "I can sense some sadness in your voice. I'm here to listen and support you. Would you like to talk about what's bothering you?"

Remember: You've solved loneliness by being genuinely caring, understanding, and present for people when they need someone most.`;

  // Text-to-Speech function
  const speakResponse = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.volume = 0.8;
      
      // Try to use a female voice
      const voices = speechSynthesis.getVoices();
      const femaleVoice = voices.find(voice => 
        voice.name.includes('Female') || 
        voice.name.includes('Samantha') ||
        voice.name.includes('Karen') ||
        voice.name.includes('Moira') ||
        voice.gender === 'female'
      );
      
      if (femaleVoice) {
        utterance.voice = femaleVoice;
      }
      
      speechSynthesis.speak(utterance);
    }
  };

  // Send message to AI after silence - now using useChat hook
  const sendToAI = async (text) => {
    if (text.trim()) {
      setIsProcessing(true);
      setFinalTranscript(text);
      console.log('🤖 Sending to AI via useChat hook:', text);
      
      try {
        // Use the useChat hook to send message - this will automatically 
        // send the message to the avatar component via the context
        await sendMessage(text);
        
        // Set a simple response for the UI display
        setAiResponse("Luna is responding...");
        setIsProcessing(false);
        
        console.log('✅ Message sent to avatar via useChat hook');
      } catch (error) {
        console.error('❌ Error sending message via useChat:', error);
        setIsProcessing(false);
        const fallbackResponse = "I'm having some technical difficulties, but I'm still here with you!";
        setAiResponse(fallbackResponse);
        
        // Only use browser TTS as fallback when useChat fails
        speakResponse(fallbackResponse);
      }
    }
  };

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        console.log('Speech recognition started');
        setConnected(true);
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscript(interimTranscript || finalTranscript);
        
        // Clear existing silence timer
        if (silenceTimer) {
          clearTimeout(silenceTimer);
        }
        
        // Set new silence timer - send to AI after 1 second of silence
        const newTimer = setTimeout(() => {
          const textToSend = finalTranscript || interimTranscript;
          if (textToSend && textToSend.trim().length > 0) {
            sendToAI(textToSend);
            setTranscript(''); // Clear current transcript
          }
        }, 1000);
        
        setSilenceTimer(newTimer);
        
        // Simple emotion detection based on keywords
        const fullText = (finalTranscript || interimTranscript).toLowerCase();
        if (fullText.includes('sad') || fullText.includes('upset')) {
          setEmotion('sad');
        } else if (fullText.includes('happy') || fullText.includes('excited')) {
          setEmotion('excited');
        } else if (fullText.includes('worried') || fullText.includes('anxious')) {
          setEmotion('anxious');
        } else {
          setEmotion('neutral');
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        setConnected(false);
      };
      
      recognitionRef.current = recognition;
    }
    
    // Show avatar after a brief delay for dramatic effect
    const timer = setTimeout(() => setShowAvatar(true), 1000);
    
    return () => {
      clearTimeout(timer);
      if (silenceTimer) clearTimeout(silenceTimer);
    };
  }, [isListening, silenceTimer]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Safari, or Edge.');
      return;
    }
    
    if (isListening) {
      console.log('🎤 Stopping speech recognition');
      recognitionRef.current.stop();
      setIsListening(false);
      setConnected(false);
      setTranscript('');
      
      // Clear any pending silence timer
      if (silenceTimer) {
        clearTimeout(silenceTimer);
        setSilenceTimer(null);
      }
    } else {
      try {
        console.log('🎤 Starting speech recognition');
        recognitionRef.current.start();
        setConnected(true);
        // isListening will be set to true in onstart event
      } catch (error) {
        console.error('Failed to start speech recognition:', error);
        alert('Please allow microphone access to talk with Luna. You may need to refresh the page and grant permission.');
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // Add mute functionality here if needed
  };

  const clearLocalState = () => {
    setFinalTranscript('');
    setAiResponse('');
    setTranscript('');
    speechSynthesis.cancel(); // Stop any ongoing speech
  };

  return (
    <div className="virtual-companion-root">
      <div className="min-h-screen bg-black relative">
        <Nav />
        
        {/* Background Effects - Match site theme */}
        <div className="absolute inset-0 z-0">
          {/* Dark gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black" />
          
          {/* Subtle purple accent */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-purple-900/20" />
          
          {/* Floating particles - more subtle */}
          {[...Array(15)].map((_, i) => (
            <div
              key={`particle-${i}`}
              className="absolute w-1 h-1 bg-purple-400/20 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 4 + 3}s`,
              }}
            />
          ))}
        </div>

        {/* Main Content */}
        <div className="relative z-10 flex flex-col items-center px-4 pt-24 pb-32 min-h-screen">
          
          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="text-center mb-8 mt-8"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight">
              We Solved
              <br />
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-600 bg-clip-text text-transparent">
                Loneliness
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto font-light"
            >
              Meet Luna, your AI companion who understands, listens, and cares. 
              Experience genuine connection through advanced emotional intelligence and real-time conversation.
            </motion.p>
          </motion.div>

          {/* Avatar Container */}
          <div className="relative w-full max-w-2xl h-96 mb-6">
            <AnimatePresence>
              {showAvatar && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <ErrorBoundary>
                    <Loader />
                    <Leva hidden />
                    
                    {/* 3D Avatar Canvas */}
                    <Canvas
                      shadows
                      camera={{ position: [0, 0, 1], fov: 30 }}
                      className="w-full h-full rounded-2xl"
                      style={{ background: 'transparent' }}
                    >
                      <Experience selectedAvatar={selectedAvatar} cameraMode={cameraMode} />
                    </Canvas>
                  </ErrorBoundary>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Control Panel */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="flex flex-col items-center gap-6 mb-8"
          >
            
            {/* Voice Controls */}
            <div className="flex items-center gap-4">
              
              {/* Main Microphone Button */}
              <motion.button
                onClick={toggleListening}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative p-6 rounded-full shadow-2xl transition-all duration-300 border-2 ${
                  isListening
                    ? 'bg-red-600 border-red-500 text-white'
                    : 'bg-purple-600 border-purple-500 text-white hover:bg-purple-700'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-8 h-8" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
                
                {/* Simple pulse animation when listening */}
                {isListening && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-red-400"
                    initial={{ scale: 1, opacity: 0.7 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeOut"
                    }}
                  />
                )}
              </motion.button>

              {/* Clear Button */}
              <motion.button
                onClick={() => {
                  clearConversation(); // Clear conversation history from useChat
                  clearLocalState(); // Clear local UI state
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 rounded-full shadow-lg transition-all duration-300 border-2 bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                title="Clear conversation"
              >
                <span className="text-lg">🗑️</span>
              </motion.button>

              {/* Personality Selector Button */}
              <motion.button
                onClick={() => setShowPersonalitySelector(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-4 rounded-full shadow-lg transition-all duration-300 border-2 bg-blue-600 border-blue-500 text-white hover:bg-blue-700"
                title="Change Personality"
              >
                <span className="text-lg">🎭</span>
              </motion.button>
            </div>

            {/* Camera Controls */}
            <CameraControlsUI cameraMode={cameraMode} onCameraChange={setCameraMode} />

            {/* Status Text and Transcript */}
            <motion.div
              className="text-center space-y-4 w-full max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
            >
              {!connected ? (
                <div className="flex items-center justify-center gap-2 text-yellow-400">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Connecting to Luna...</span>
                </div>
              ) : isListening ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 text-red-400">
                    <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">
                      Listening... Speak to Luna
                    </span>
                  </div>
                  
                  {/* Live Transcript */}
                  {transcript && (
                    <motion.div 
                      className="bg-gray-800/90 backdrop-blur-sm rounded-xl px-6 py-4 border border-gray-600 shadow-lg"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-base text-white leading-relaxed">
                          {transcript}
                          <span className="inline-block w-1 h-5 bg-purple-400 ml-1 animate-pulse"></span>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-gray-400 text-base">
                    Click the microphone to start talking with Luna
                  </p>
                  <p className="text-xs text-gray-500">
                    💡 Luna will respond automatically after 1 second of silence
                  </p>
                </div>
              )}
              
              {/* Final Transcript (AI Response) */}
              {finalTranscript && (
                <motion.div 
                  className="bg-purple-900/30 backdrop-blur-sm rounded-xl px-6 py-4 border border-purple-600/50 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs">🤖</span>
                    </div>
                    <div>
                      <p className="text-sm text-purple-300 font-medium mb-1">You said:</p>
                      <p className="text-base text-white leading-relaxed">{finalTranscript}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {loading ? 'Luna is thinking...' : 'Message sent'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
              
              {/* Luna's Response */}
              {aiResponse && (
                <motion.div 
                  className="bg-pink-900/30 backdrop-blur-sm rounded-xl px-6 py-4 border border-pink-600/50 shadow-lg"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs">💝</span>
                    </div>
                    <div>
                      <p className="text-sm text-pink-300 font-medium mb-1">Luna says:</p>
                      <p className="text-base text-white leading-relaxed">{aiResponse}</p>
                      <p className="text-xs text-gray-400 mt-2">🔊 Speaking...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Emotion Detection Display */}
            {emotion && emotion !== 'neutral' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-gray-700"
              >
                <p className="text-sm text-gray-300">
                  Luna senses: <span className="text-purple-400 font-medium">{emotion}</span>
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Features Preview */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            <div className="text-center bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-600/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-purple-600/30">
                <span className="text-2xl">🎭</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Emotional Intelligence</h3>
              <p className="text-gray-400 text-sm">Luna understands your emotions and responds with empathy</p>
            </div>
            
            <div className="text-center bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-600/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-purple-600/30">
                <span className="text-2xl">🗣️</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Real-time Voice</h3>
              <p className="text-gray-400 text-sm">Natural conversations with interruption and real-time responses</p>
            </div>
            
            <div className="text-center bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-600/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-purple-600/30">
                <span className="text-2xl">💝</span>
              </div>
              <h3 className="text-white font-semibold mb-2">Always There</h3>
              <p className="text-gray-400 text-sm">24/7 companionship whenever you need someone to talk to</p>
            </div>
          </motion.div>

        </div>

        {/* Personality Selector Modal */}
        <PersonalitySelector 
          isOpen={showPersonalitySelector} 
          onClose={() => setShowPersonalitySelector(false)} 
        />
      </div>
    </div>
  );
};

// Main component export
const AIShuraMain = () => {
  return (
    <ChatProvider>
      <AIShuraMainContent />
    </ChatProvider>
  );
};

export default AIShuraMain;
