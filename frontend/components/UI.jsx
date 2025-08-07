import { useState } from "react";
import { BackgroundSelector } from "./BackgroundSelector";
import { useChat } from "../hooks/useChat";
import PersonalityModeSelector from "./PersonalityModeSelector";
import { chatService } from "../services/chatService";

export function UI({ selectedAvatar, onBackToMenu }) {
  const { sendMessage, loading } = useChat();
  const [inputValue, setInputValue] = useState("");
  const [showBackgroundSelector, setShowBackgroundSelector] = useState(false);
  const [currentBackground, setCurrentBackground] = useState('classroom');
  const [currentPersonality, setCurrentPersonality] = useState(chatService.getPersonality());

  const handleBackgroundChange = (backgroundId, backgroundData) => {
    setCurrentBackground(backgroundId);
    // Apply background directly to the canvas container
    const canvasContainer = document.querySelector('canvas')?.parentElement;
    if (canvasContainer) {
      canvasContainer.style.backgroundImage = `url(${backgroundData})`;
      canvasContainer.style.backgroundSize = 'cover';
      canvasContainer.style.backgroundPosition = 'center';
      canvasContainer.style.backgroundRepeat = 'no-repeat';
    }
    // Also apply to body as fallback
    document.body.style.backgroundImage = `url(${backgroundData})`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundRepeat = 'no-repeat';
  };

  const handlePersonalityChange = (personalityId) => {
    setCurrentPersonality(personalityId);
    chatService.setPersonality(personalityId);
    console.log(`🎭 Personality changed to: ${personalityId}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inputValue.trim() && !loading) {
      console.log('Sending message:', inputValue);
      try {
        sendMessage(inputValue);
        setInputValue("");
      } catch (error) {
        console.error('Error sending message:', error);
      }
    }
    
    return false;
  };

  return (
    <>
      {/* Avatar Info Panel */}
      <div className="absolute top-4 left-4 bg-pink-500 text-white p-4 rounded-lg shadow-lg z-10">
        <h2 className="text-xl font-bold mb-2">{selectedAvatar?.name || "Luna"} - {selectedAvatar?.personality || "Sweet & Caring"}</h2>
        <p className="text-sm mb-1">{selectedAvatar?.description || "A gentle soul who loves to listen and support you through anything."}</p>
        <p className="text-xs opacity-75">{selectedAvatar?.role || "Your AI Companion"} 🍌</p>
        
        {/* Enhanced Lip Sync Indicator */}
        <div className="mt-2 p-2 bg-green-500 rounded text-xs">
          🎤 Enhanced Real-time Lip Sync Active
        </div>
        
        {/* Response Status */}
        {loading && (
          <div className="mt-2 p-2 bg-blue-500 rounded text-xs animate-pulse">
            🤖 {selectedAvatar?.name || "Luna"} is thinking with OpenAI...
          </div>
        )}
      </div>

      {/* Personality Selector */}
      <PersonalityModeSelector 
        currentPersonality={currentPersonality}
        onPersonalityChange={handlePersonalityChange}
        className="absolute top-4 left-80 z-10"
      />

      {/* Menu Button */}
      <button
        onClick={onBackToMenu}
        className="absolute top-4 right-4 bg-pink-500 text-white px-4 py-2 rounded-lg shadow-lg z-10 hover:bg-pink-600 transition-colors"
      >
        Menu
      </button>

      {/* Action Buttons */}
      <div className="absolute top-16 right-4 flex flex-col gap-2 z-10">
        <button 
          onClick={() => setShowBackgroundSelector(!showBackgroundSelector)}
          className="bg-pink-500 text-white p-3 rounded-lg shadow-lg hover:bg-pink-600 transition-colors"
          title="Change Background"
        >
          🌍
        </button>
        <button className="bg-pink-500 text-white p-3 rounded-lg shadow-lg hover:bg-pink-600 transition-colors">
          📹
        </button>
      </div>

      {/* Background Selector */}
      {showBackgroundSelector && (
        <BackgroundSelector 
          onBackgroundChange={handleBackgroundChange}
          currentBackground={currentBackground}
        />
      )}



      {/* Chat Input - Positioned to not interfere with camera controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-80 z-10">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Message ${selectedAvatar?.name || "Luna"}...`}
            className="flex-1 bg-white/90 backdrop-blur-sm text-gray-800 px-4 py-3 rounded-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            disabled={loading}
            style={{ pointerEvents: 'auto' }}
          />
          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            className="bg-pink-500 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ pointerEvents: 'auto' }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (inputValue.trim() && !loading) {
                console.log('Button clicked, sending message:', inputValue);
                sendMessage(inputValue);
                setInputValue("");
              }
            }}
          >
            SEND
          </button>
        </form>
      </div>
    </>
  );
} 