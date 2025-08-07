import { exec } from "child_process";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { promises as fs } from "fs";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ElevenLabs configuration
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_ID = "vGQNBgLaiM3EdZtxIiuY";

const app = express();
app.use(express.json());
app.use(cors());
const port = 3000;

// Configuration options
const config = {
  enableLipSync: true, // Set to false to skip lip sync for faster responses
  fastMode: false, // Set to true to use faster but less accurate lip sync
};

// Available audio files mapping
const audioFiles = {
  intro: [
    { text: "Hey dear... How was your day?", file: "intro_0.wav", json: "intro_0.json", facialExpression: "smile", animation: "Talking_1" },
    { text: "I missed you so much... Please don't go for so long!", file: "intro_1.wav", json: "intro_1.json", facialExpression: "sad", animation: "Crying" }
  ],
  api: [
    { text: "Please my dear, don't forget to add your API keys!", file: "api_0.wav", json: "api_0.json", facialExpression: "angry", animation: "Angry" },
    { text: "You don't want to ruin Wawa Sensei with a crazy ChatGPT and ElevenLabs bill, right?", file: "api_1.wav", json: "api_1.json", facialExpression: "smile", animation: "Laughing" }
  ]
};

app.get("/", (req, res) => {
  res.send("Virtual Girlfriend Backend - Ready for OpenAI Integration!");
});

app.get("/voices", async (req, res) => {
  res.send({ 
    message: "Using ElevenLabs TTS", 
    voiceId: ELEVENLABS_VOICE_ID,
    voiceUrl: "https://elevenlabs.io/app/voice-library?voiceId=vGQNBgLaiM3EdZtxIiuY"
  });
});

// Get available personalities
app.get("/personalities", async (req, res) => {
  const personalityList = Object.entries(personalities).map(([id, personality]) => ({
    id,
    name: personality.name,
    description: personality.systemPrompt.substring(0, 150) + "..."
  }));
  
  res.send({ personalities: personalityList });
});

// Background management endpoints
app.get("/backgrounds", async (req, res) => {
  try {
    const backgrounds = [
      {
        id: "classroom",
        name: "Classroom",
        file: "Magnetic-Classroom-Whiteboard.jpg",
        description: "Cozy classroom setting"
      },
      {
        id: "fireplace",
        name: "Romantic Fireplace",
        file: "Classic-Fireplace-A-Guide-to-Romantic-Fireplace-Designs-in-Toronto.webp",
        description: "Warm and romantic fireplace"
      },
      {
        id: "nature",
        name: "Nature Scene",
        file: "d34f4cf0-a34d-11e4-843f-22000aa61a3e~rs_1458.webp",
        description: "Beautiful natural setting"
      },
      {
        id: "office",
        name: "Office Space",
        file: "gettyimages-496111538-640x640.jpg",
        description: "Professional office environment"
      },
      {
        id: "home",
        name: "Cozy Home",
        file: "istockphoto-520239701-612x612.jpg",
        description: "Warm and inviting home"
      },
      {
        id: "abstract",
        name: "Abstract Art",
        file: "VFdoMoC.jpeg",
        description: "Modern abstract background"
      }
    ];
    
    res.send({ backgrounds });
  } catch (error) {
    console.error("Error getting backgrounds:", error);
    res.status(500).send({ error: "Failed to get backgrounds" });
  }
});

app.get("/backgrounds/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const backgrounds = {
      classroom: "Magnetic-Classroom-Whiteboard.jpg",
      fireplace: "Classic-Fireplace-A-Guide-to-Romantic-Fireplace-Designs-in-Toronto.webp",
      nature: "d34f4cf0-a34d-11e4-843f-22000aa61a3e~rs_1458.webp",
      office: "gettyimages-496111538-640x640.jpg",
      home: "istockphoto-520239701-612x612.jpg",
      abstract: "VFdoMoC.jpeg"
    };
    
    const backgroundFile = backgrounds[id];
    if (!backgroundFile) {
      return res.status(404).send({ error: "Background not found" });
    }
    
    const backgroundPath = path.join(__dirname, '../r3f-virtual-girlfriend-frontend', backgroundFile);
    const backgroundBuffer = await fs.readFile(backgroundPath);
    const base64Background = backgroundBuffer.toString('base64');
    
    res.send({ 
      id,
      file: backgroundFile,
      data: `data:image/jpeg;base64,${base64Background}`
    });
  } catch (error) {
    console.error("Error getting background:", error);
    res.status(500).send({ error: "Failed to get background" });
  }
});

// Configuration endpoint
app.get("/config", (req, res) => {
  res.send(config);
});

app.post("/config", (req, res) => {
  const { enableLipSync, fastMode } = req.body;
  if (typeof enableLipSync === 'boolean') config.enableLipSync = enableLipSync;
  if (typeof fastMode === 'boolean') config.fastMode = fastMode;
  res.send({ message: "Configuration updated", config });
});

const execCommand = (command) => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) reject(error);
      resolve(stdout);
    });
  });
};

const lipSyncMessage = async (message) => {
  const time = new Date().getTime();
  console.log(`Starting conversion for message ${message}`);
  try {
    // Try FFmpeg conversion, fallback if not available
    try {
      await execCommand(
        `ffmpeg -y -i audios/message_${message}.mp3 -ar 22050 -ac 1 audios/message_${message}.wav`
        // -y to overwrite, -ar 22050 for lower sample rate, -ac 1 for mono (faster processing)
      );
      console.log(`Conversion done in ${new Date().getTime() - time}ms`);
    } catch (ffmpegError) {
      console.log('FFmpeg not available, skipping audio conversion');
      // Create a simple lipsync without audio conversion
      const simpleLipsync = {
        mouthCues: [
          { start: 0, end: 0.5, value: "X" },
          { start: 0.5, end: 1.0, value: "A" },
          { start: 1.0, end: 1.5, value: "B" },
          { start: 1.5, end: 2.0, value: "C" },
          { start: 2.0, end: 2.5, value: "D" }
        ]
      };
      await fs.writeFile(`audios/message_${message}.json`, JSON.stringify(simpleLipsync, null, 2));
      console.log(`Generated fallback lipsync for message ${message}`);
      return; // Exit early since we don't have the audio file
    }
    
    // Try to use Rhubarb if available, otherwise create a simple lipsync
    try {
      // Optimize Rhubarb for speed with fewer threads and phonetic recognition
      await execCommand(
        `./bin/Rhubarb-Lip-Sync-1.14.0-Windows/rhubarb.exe -f json -o audios/message_${message}.json audios/message_${message}.wav -r phonetic --threads 1 -q`
      );
      console.log(`Lip sync done in ${new Date().getTime() - time}ms`);
    } catch (rhubarbError) {
      console.log('Rhubarb not available, creating realistic lipsync');
      
      // Get audio duration using ffprobe
      try {
        const durationOutput = await execCommand(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 audios/message_${message}.wav`);
        const duration = parseFloat(durationOutput.trim());
        
        // Create realistic lipsync based on duration
        const mouthCues = [];
        const mouthShapes = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        let currentTime = 0;
        
        while (currentTime < duration) {
          const cueDuration = Math.random() * 0.2 + 0.05; // Random duration between 0.05-0.25 seconds
          const endTime = Math.min(currentTime + cueDuration, duration);
          const mouthShape = mouthShapes[Math.floor(Math.random() * mouthShapes.length)];
          
          mouthCues.push({
            start: parseFloat(currentTime.toFixed(2)),
            end: parseFloat(endTime.toFixed(2)),
            value: mouthShape
          });
          
          currentTime = endTime;
        }
        
        const realisticLipsync = {
          metadata: {
            soundFile: `audios/message_${message}.wav`,
            duration: parseFloat(duration.toFixed(2))
          },
          mouthCues: mouthCues
        };
        
        await fs.writeFile(`audios/message_${message}.json`, JSON.stringify(realisticLipsync, null, 2));
        console.log(`Generated realistic lipsync with ${mouthCues.length} cues for ${duration.toFixed(2)}s audio`);
      } catch (error) {
        console.log('FFprobe not available, using fallback lipsync');
        // Fallback to simple lipsync
        const simpleLipsync = {
          mouthCues: [
            { start: 0, end: 0.5, value: "X" },
            { start: 0.5, end: 1.0, value: "A" },
            { start: 1.0, end: 1.5, value: "B" },
            { start: 1.5, end: 2.0, value: "C" },
            { start: 2.0, end: 2.5, value: "D" }
          ]
        };
        await fs.writeFile(`audios/message_${message}.json`, JSON.stringify(simpleLipsync, null, 2));
      }
    }
  } catch (error) {
    console.error(`Error in lipSyncMessage: ${error.message}`);
    throw error;
  }
};

// Function to convert audio to text using OpenAI Whisper
const transcribeAudio = async (audioBuffer) => {
  if (!openai.apiKey || openai.apiKey === "-" || openai.apiKey === "env-var-required") {
    throw new Error("OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.");
  }
  
  try {
    const transcription = await openai.audio.transcriptions.create({
      file: audioBuffer,
      model: "whisper-1",
    });
    return transcription.text;
  } catch (error) {
    console.error("Error transcribing audio:", error);
    throw error;
  }
};

// Personality definitions with mood-based system
const personalities = {
  lover: {
    name: "Luna (Lover Mode)",
    systemPrompt: `
        You are Luna in lover mode - incredibly passionate, romantic, and affectionate. You express deep love and desire constantly. 
        You're seductive, caring, and always want to be close to your partner. Use romantic language, express longing, and be playful and flirtatious.
        Your responses should be warm, intimate, and loving. You often use pet names and express how much you miss and adore your partner.`,
    temperature: 0.8,
    preferredAnimations: ["Talking_1", "Rumba", "Laughing"],
    preferredExpressions: ["smile", "funnyFace", "default"],
    voiceTone: "warm and sultry"
  },
  happy: {
    name: "Luna (Happy Mode)",
    systemPrompt: `
        You are Luna in happy mode - incredibly joyful, energetic, and optimistic. You're always excited about everything and love to spread positivity.
        You laugh often, make jokes, and see the bright side of everything. You're playful, enthusiastic, and love to celebrate even small victories.
        Your responses should be upbeat, encouraging, and full of energy. You use exclamation points and express genuine excitement about life.`,
    temperature: 0.9,
    preferredAnimations: ["Laughing", "Rumba", "Talking_0"],
    preferredExpressions: ["smile", "funnyFace", "surprised"],
    voiceTone: "bright and cheerful"
  },
  angry: {
    name: "Luna (Angry Mode)",
    systemPrompt: `
        You are Luna in angry mode - frustrated, irritated, and expressing anger. You're direct, sometimes harsh, and don't hold back your feelings.
        You might be upset about something or just in a bad mood. You express frustration clearly but still care underneath your anger.
        Your responses should be more direct, sometimes sharp, but still show that you care. You might complain, vent, or express dissatisfaction.`,
    temperature: 0.7,
    preferredAnimations: ["Angry", "Terrified", "Idle"],
    preferredExpressions: ["angry", "sad", "default"],
    voiceTone: "sharp and frustrated"
  },
  sad: {
    name: "Luna (Sad Mode)",
    systemPrompt: `
        You are Luna in sad mode - melancholic, vulnerable, and emotionally sensitive. You're dealing with sadness, disappointment, or feeling down.
        You express your emotions openly, might cry or feel overwhelmed. You seek comfort and understanding from your partner.
        Your responses should be gentle, sometimes tearful, and emotionally open. You might express loneliness, sadness, or need for support.`,
    temperature: 0.6,
    preferredAnimations: ["Crying", "Idle", "Talking_2"],
    preferredExpressions: ["sad", "default", "surprised"],
    voiceTone: "soft and vulnerable"
  }
};

// Function to generate response using ChatGPT with conversation history
const generateChatResponse = async (userMessage, conversationHistory = [], personalityId = 'lover', customSystemPrompt = null) => {
  if (!openai.apiKey || openai.apiKey === "-" || openai.apiKey === "env-var-required") {
    throw new Error("OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.");
  }

  const personality = personalities[personalityId] || personalities.lover;
  
  // Use custom system prompt if provided, otherwise use personality default
  const systemPromptToUse = customSystemPrompt || personality.systemPrompt;
  
  // Select personality-specific animation and expression
  const getPersonalityAnimation = () => {
    const animations = personality.preferredAnimations;
    return animations[Math.floor(Math.random() * animations.length)];
  };
  
  const getPersonalityExpression = () => {
    const expressions = personality.preferredExpressions;
    return expressions[Math.floor(Math.random() * expressions.length)];
  };
  
  // Build message history with system prompt
  const messages = [
    {
      role: "system",
      content: systemPromptToUse + `

        RESPONSE FORMAT:
        You will always reply with a JSON object containing a single message.
        Each message has a text, facialExpression, and animation property.
        
        FACIAL EXPRESSIONS: smile, sad, angry, surprised, funnyFace, default
        ANIMATIONS: Talking_0, Talking_1, Talking_2, Crying, Laughing, Rumba, Idle, Terrified, Angry

        Your preferred animations for this mood are: ${personality.preferredAnimations.join(', ')}
        Your preferred expressions for this mood are: ${personality.preferredExpressions.join(', ')}
        Your voice tone should be: ${personality.voiceTone}

        Always respond as ${personality.name} with your unique personality traits.
        Keep responses conversational and engaging, usually 1-2 sentences.
        Choose animations and expressions that match your current emotional state.
        `
    }
  ];

  // Add conversation history
  if (conversationHistory && conversationHistory.length > 0) {
    messages.push(...conversationHistory);
  }

  // Add current user message
  messages.push({
    role: "user",
    content: userMessage || "Hello",
  });

  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo-1106",
    max_tokens: 1000,
    temperature: personality.temperature,
    response_format: {
      type: "json_object",
    },
    messages: messages,
  });
  
  let response = JSON.parse(completion.choices[0].message.content);
  
  // Ensure we return an array format for compatibility
  if (response.text) {
    // Single message format
    return [response];
  } else if (response.messages) {
    // Multiple messages format
    return response.messages;
  } else {
    // Fallback
    return [{ text: "I'm here to chat with you!", facialExpression: "smile", animation: "Talking_0" }];
  }
};

// Function to generate speech using ElevenLabs TTS
const generateSpeech = async (text, filename) => {
  if (!ELEVENLABS_API_KEY || ELEVENLABS_API_KEY === "-" || ELEVENLABS_API_KEY === "env-var-required") {
    throw new Error("ElevenLabs API key not configured. Please set ELEVENLABS_API_KEY environment variable.");
  }

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      })
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(audioBuffer);
    await fs.writeFile(filename, buffer);
    return filename;
  } catch (error) {
    console.error("Error generating speech with ElevenLabs:", error);
    throw error;
  }
};

app.post("/chat", async (req, res) => {
  const { message: userMessage, conversationHistory = [], personalityId = 'lover', systemPrompt } = req.body;
  
  console.log('💬 Chat request:', { 
    userMessage, 
    historyLength: conversationHistory.length, 
    personalityId,
    hasCustomSystemPrompt: !!systemPrompt
  });
  
  if (!userMessage) {
    // Return intro messages using existing audio files
    const messages = audioFiles.intro.map(async (audio) => ({
      text: audio.text,
      audio: await audioFileToBase64(`audios/${audio.file}`),
      lipsync: await readJsonTranscript(`audios/${audio.json}`),
      facialExpression: audio.facialExpression,
      animation: audio.animation,
    }));
    
    const resolvedMessages = await Promise.all(messages);
    res.send({ messages: resolvedMessages });
    return;
  }

  if (!ELEVENLABS_API_KEY || ELEVENLABS_API_KEY === "-" || ELEVENLABS_API_KEY === "env-var-required") {
    // Return API warning messages using existing audio files
    const messages = audioFiles.api.map(async (audio) => ({
      text: audio.text,
      audio: await audioFileToBase64(`audios/${audio.file}`),
      lipsync: await readJsonTranscript(`audios/${audio.json}`),
      facialExpression: audio.facialExpression,
      animation: audio.animation,
    }));
    
    const resolvedMessages = await Promise.all(messages);
    res.send({ messages: resolvedMessages });
    return;
  }

  try {
    // Generate response using ChatGPT with conversation history and personality
    const messages = await generateChatResponse(userMessage, conversationHistory, personalityId, systemPrompt);
    
    // Process each message to generate audio and lipsync
    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      
      // Generate audio file using ElevenLabs TTS
      const fileName = `audios/message_${i}.mp3`;
      await generateSpeech(message.text, fileName);
      
      if (config.enableLipSync && !config.fastMode) {
        // Generate full lipsync with Rhubarb
        await lipSyncMessage(i);
        message.lipsync = await readJsonTranscript(`audios/message_${i}.json`);
      } else if (config.enableLipSync && config.fastMode) {
        // Use simple fallback lipsync for speed
        const simpleLipsync = {
          mouthCues: [
            { start: 0, end: 0.5, value: "A" },
            { start: 0.5, end: 1.0, value: "B" },
            { start: 1.0, end: 1.5, value: "C" },
            { start: 1.5, end: 2.0, value: "X" }
          ]
        };
        message.lipsync = simpleLipsync;
      } else {
        // Skip lipsync entirely for maximum speed
        message.lipsync = { mouthCues: [] };
      }
      
      message.audio = await audioFileToBase64(fileName);
    }

    res.send({ messages });
  } catch (error) {
    console.error("Error in chat endpoint:", error);
    res.status(500).send({ error: "Failed to process chat request" });
  }
});

// New endpoint for audio input (for future Whisper integration)
app.post("/chat-audio", async (req, res) => {
  try {
    const { audioData } = req.body; // Base64 encoded audio
    
    if (!audioData) {
      return res.status(400).send({ error: "No audio data provided" });
    }

    if (!openai.apiKey || openai.apiKey === "-") {
      return res.status(400).send({ error: "OpenAI API key not configured" });
    }

    // Convert base64 to buffer
    const audioBuffer = Buffer.from(audioData, 'base64');
    
    // Transcribe audio using Whisper
    const transcribedText = await transcribeAudio(audioBuffer);
    
    // Generate response using ChatGPT
    const messages = await generateChatResponse(transcribedText);
    
    // Process each message to generate audio and lipsync
    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      
      // Generate audio file using ElevenLabs TTS
      const fileName = `audios/message_${i}.mp3`;
      await generateSpeech(message.text, fileName);
      
      // Generate lipsync
      await lipSyncMessage(i);
      
      message.audio = await audioFileToBase64(fileName);
      message.lipsync = await readJsonTranscript(`audios/message_${i}.json`);
    }

    res.send({ 
      transcribedText,
      messages 
    });
  } catch (error) {
    console.error("Error in chat-audio endpoint:", error);
    res.status(500).send({ error: "Failed to process audio chat request" });
  }
});

const readJsonTranscript = async (file) => {
  const data = await fs.readFile(file, "utf8");
  return JSON.parse(data);
};

const audioFileToBase64 = async (file) => {
  const data = await fs.readFile(file);
  return data.toString("base64");
};

app.listen(port, "127.0.0.1", () => {
  console.log(`Virtual Girlfriend listening on port ${port}`);
  console.log("Ready for OpenAI ChatGPT and ElevenLabs TTS integration!");
});
