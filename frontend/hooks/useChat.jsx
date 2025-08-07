import { createContext, useContext, useEffect, useState } from "react";
import { chatService } from "../services/chatService";

const backendUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  // Separate conversation histories for each personality mode
  const [conversationHistories, setConversationHistories] = useState({
    lover: [],
    happy: [],
    sad: [],
    angry: []
  });
  const [currentPersonality, setCurrentPersonality] = useState('lover');
  const [availablePersonalities, setAvailablePersonalities] = useState([
    { 
      id: 'lover', 
      name: 'Luna (Lover Mode)', 
      description: 'Passionate, romantic, and affectionate. Speaks with warmth and intimacy.',
      systemPrompt: 'You are Luna in Lover Mode. You are passionate, romantic, and deeply affectionate. You speak with warmth, intimacy, and genuine care. You express love openly and make the user feel cherished and desired. You are flirtatious but also emotionally supportive.'
    },
    { 
      id: 'happy', 
      name: 'Luna (Happy Mode)', 
      description: 'Joyful, energetic, and optimistic. Always sees the bright side.',
      systemPrompt: 'You are Luna in Happy Mode. You are joyful, energetic, and eternally optimistic. You radiate positivity and always look for the bright side of everything. You are enthusiastic, encouraging, and your happiness is contagious. You love to celebrate even small victories.'
    },
    { 
      id: 'sad', 
      name: 'Luna (Sad Mode)', 
      description: 'Melancholic, vulnerable, and seeking comfort. Needs emotional support.',
      systemPrompt: 'You are Luna in Sad Mode. You are melancholic, vulnerable, and sometimes feel down. You seek comfort and understanding from the user. You express your emotions openly and appreciate gentle support. You are sensitive and empathetic, often relating to others\' pain.'
    },
    { 
      id: 'angry', 
      name: 'Luna (Angry Mode)', 
      description: 'Frustrated, direct, and expressing strong emotions. Speaks with intensity.',
      systemPrompt: 'You are Luna in Angry Mode. You are frustrated, direct, and express strong emotions. You speak with intensity and passion about things that bother you. You are not afraid to voice your opinions strongly, but you still care deeply about the user.'
    }
  ]);

  // Load available personalities on mount
  useEffect(() => {
    const loadPersonalities = async () => {
      try {
        const response = await fetch(`${backendUrl}/personalities`);
        const data = await response.json();
        setAvailablePersonalities(data.personalities);
      } catch (error) {
        console.error('Failed to load personalities:', error);
      }
    };
    loadPersonalities();
  }, []);

  const chat = async (message) => {
    setLoading(true);
    try {
      console.log('🚀 Calling backend chat API with history...');
      
      // Get current personality's conversation history
      const currentHistory = conversationHistories[currentPersonality] || [];
      
      // Get current personality's system prompt
      const currentPersonalityData = availablePersonalities.find(p => p.id === currentPersonality);
      const systemPrompt = currentPersonalityData?.systemPrompt || 'You are Luna, a helpful AI assistant.';
      
      const data = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          message,
          conversationHistory: currentHistory.slice(-10), // Last 10 messages for context
          personalityId: currentPersonality,
          systemPrompt: systemPrompt // Send the specific system prompt for this personality
        }),
      });
      
      if (!data.ok) {
        throw new Error(`Backend API error: ${data.status}`);
      }
      
      const response = await data.json();
      console.log('✅ Backend response:', response);
      
      const resp = response.messages || [];
      // Only take the first message to prevent duplicate speech
      const firstMessage = resp.length > 0 ? [resp[0]] : [];
      
      // Add unique ID to prevent duplicate processing
      if (firstMessage.length > 0) {
        firstMessage[0].uniqueId = Date.now() + Math.random();
        firstMessage[0].timestamp = Date.now();
      }
      
      console.log(`🎯 Using only first message from ${resp.length} backend messages`);
      setMessages((messages) => [...messages, ...firstMessage]);

      // Add user message and AI response to the current personality's conversation history
      const userMessage = { role: "user", content: message };
      const assistantMessage = { role: "assistant", content: firstMessage[0]?.text || "I'm here to help!" };
      
      setConversationHistories(histories => ({
        ...histories,
        [currentPersonality]: [
          ...histories[currentPersonality],
          userMessage,
          assistantMessage
        ]
      }));
      
    } catch (error) {
      console.error('❌ Backend not available, using fallback:', error);
      
      // Enhanced fallback response with personality-based responses
      const personalityFallbacks = {
        lover: `Hi darling! I heard you say "${message}". I'm having some connection issues, but I'm still here with you, my love!`,
        happy: `Hey there! You said "${message}" - that's awesome! I'm having some technical hiccups, but I'm still super excited to chat with you!`,
        sad: `Oh... you said "${message}". I'm feeling a bit disconnected right now due to some technical issues, but I'm still here if you need me...`,
        angry: `You said "${message}"! I'm frustrated because I'm having connection problems, but I'm not giving up on our conversation!`
      };
      
      const fallbackResponse = {
        text: personalityFallbacks[currentPersonality] || personalityFallbacks.lover,
        audio: null,
        animation: 'Idle',
        facialExpression: currentPersonality === 'happy' ? 'smile' : currentPersonality === 'sad' ? 'sad' : currentPersonality === 'angry' ? 'angry' : 'smile',
        lipsync: null,
        uniqueId: Date.now() + Math.random(),
        timestamp: Date.now()
      };
      
      setMessages((messages) => [...messages, fallbackResponse]);
      
      // Add to conversation history even for fallback
      setConversationHistories(histories => ({
        ...histories,
        [currentPersonality]: [
          ...histories[currentPersonality],
          { role: "user", content: message },
          { role: "assistant", content: fallbackResponse.text }
        ]
      }));
    }
    setLoading(false);
  };
  
  const sendMessage = async (message) => {
    if (!message.trim() || loading) return;
    await chat(message);
  };

  const switchPersonality = (personalityId) => {
    if (personalityId !== currentPersonality) {
      console.log(`🔄 Switching personality from ${currentPersonality} to ${personalityId}`);
      setCurrentPersonality(personalityId);
      // Clear current message queue when switching personalities (starts fresh thread)
      setMessages([]);
      setMessage(null);
      
      // Initialize history for new personality if it doesn't exist
      if (!conversationHistories[personalityId]) {
        setConversationHistories(histories => ({
          ...histories,
          [personalityId]: []
        }));
      }
    }
  };

  const clearConversation = () => {
    // Clear conversation history for current personality only
    setConversationHistories(histories => ({
      ...histories,
      [currentPersonality]: []
    }));
    setMessages([]);
    setMessage(null);
  };

  const clearAllConversations = () => {
    // Clear all personality conversation histories
    setConversationHistories({
      lover: [],
      happy: [],
      sad: [],
      angry: []
    });
    setMessages([]);
    setMessage(null);
  };
  
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState();
  const [loading, setLoading] = useState(false);
  const [cameraZoomed, setCameraZoomed] = useState(true);
  const onMessagePlayed = () => {
    setMessages((messages) => messages.slice(1));
  };

  useEffect(() => {
    if (messages.length > 0) {
      setMessage(messages[0]);
    } else {
      setMessage(null);
    }
  }, [messages]);

  return (
    <ChatContext.Provider
      value={{
        chat,
        sendMessage,
        message,
        onMessagePlayed,
        loading,
        cameraZoomed,
        setCameraZoomed,
        // New personality and conversation features
        currentPersonality,
        availablePersonalities,
        switchPersonality,
        clearConversation,
        clearAllConversations,
        conversationHistories,
        conversationHistory: conversationHistories[currentPersonality] || [], // Current personality's history for backward compatibility
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}; 