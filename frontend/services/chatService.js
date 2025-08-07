// Chat service with backend integration
const BACKEND_URL = 'http://localhost:3000';

export class ChatService {
  constructor() {
    this.conversationHistory = [];
    this.currentPersonality = 'lover'; // Default to lover mode
  }

  setPersonality(personalityId) {
    this.currentPersonality = personalityId;
    console.log(`🎭 Personality changed to: ${personalityId}`);
  }

  getPersonality() {
    return this.currentPersonality;
  }

  clearHistory() {
    this.conversationHistory = [];
    console.log('🧹 Conversation history cleared');
  }

  async sendMessage(message) {
    try {
      console.log('🤖 Sending message to backend:', message);
      
      // Add user message to history
      this.conversationHistory.push({
        role: "user",
        content: message
      });

      // Call backend chat endpoint with conversation history and personality
      const backendResponse = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: message,
          conversationHistory: this.conversationHistory.slice(-10), // Send last 10 messages for context
          personalityId: this.currentPersonality
        })
      });

      if (!backendResponse.ok) {
        throw new Error(`Backend API error: ${backendResponse.status}`);
      }

      const backendData = await backendResponse.json();
      console.log('🤖 Backend response:', backendData);

      // Get the first message from the backend response
      const firstMessage = backendData.messages && backendData.messages[0];
      
      if (firstMessage) {
        const aiResponse = firstMessage.text;
        
        // Add AI response to history
        this.conversationHistory.push({
          role: "assistant",
          content: aiResponse
        });

        // Return formatted response
        const response = {
          id: Date.now(),
          text: aiResponse,
          sender: 'avatar',
          timestamp: new Date(),
          audio: firstMessage.audio ? `data:audio/mpeg;base64,${firstMessage.audio}` : null,
          animation: firstMessage.animation || this.getAnimationForMessage(aiResponse),
          facialExpression: firstMessage.facialExpression || this.getFacialExpressionForMessage(aiResponse),
          lipsync: firstMessage.lipsync || null
        };

        console.log('✅ Complete response generated:', response);
        return response;
      } else {
        throw new Error('No messages received from backend');
      }

    } catch (error) {
      console.error('❌ Chat service error:', error);
      
      // Enhanced fallback response with better animations
      const responses = [
        {
          text: `Hi there! I'm Luna. Thanks for saying "${message}". I'm having some connection issues, but I'm still here to chat with you!`,
          animation: 'Talking_1',
          facialExpression: 'smile'
        },
        {
          text: `I heard you say "${message}" - that's interesting! I'm experiencing some technical difficulties, but I'd love to keep talking.`,
          animation: 'Idle',
          facialExpression: 'default'
        },
        {
          text: `"${message}" - I like that! While I work through some connection issues, tell me more about what's on your mind.`,
          animation: 'Talking_0',
          facialExpression: 'smile'
        }
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      return {
        id: Date.now(),
        text: randomResponse.text,
        sender: 'avatar',
        timestamp: new Date(),
        audio: null,
        animation: randomResponse.animation,
        facialExpression: randomResponse.facialExpression,
        lipsync: null
      };
    }
  }

  // This method is no longer used since we're using the backend for TTS
  async generateSpeech(text) {
    console.log('🎵 Speech generation is now handled by the backend');
    return null;
  }

  getAnimationForMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('happy') || lowerMessage.includes('great') || lowerMessage.includes('wonderful')) {
      return 'Laughing';
    }
    if (lowerMessage.includes('sad') || lowerMessage.includes('sorry')) {
      return 'Crying';
    }
    if (lowerMessage.includes('excited') || lowerMessage.includes('amazing')) {
      return 'Rumba';
    }
    if (lowerMessage.includes('angry') || lowerMessage.includes('mad')) {
      return 'Angry';
    }
    
    return Math.random() > 0.5 ? 'Talking_0' : 'Talking_1';
  }

  getFacialExpressionForMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('happy') || lowerMessage.includes('smile') || lowerMessage.includes('great')) {
      return 'smile';
    }
    if (lowerMessage.includes('sad') || lowerMessage.includes('sorry')) {
      return 'sad';
    }
    if (lowerMessage.includes('surprised') || lowerMessage.includes('wow')) {
      return 'surprised';
    }
    if (lowerMessage.includes('angry') || lowerMessage.includes('mad')) {
      return 'angry';
    }
    if (lowerMessage.includes('funny') || lowerMessage.includes('laugh')) {
      return 'funnyFace';
    }
    
    return 'default';
  }
}

// Create singleton instance
export const chatService = new ChatService();