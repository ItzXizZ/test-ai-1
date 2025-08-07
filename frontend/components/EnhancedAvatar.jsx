/*
Enhanced Avatar Component with Wawa-Lipsync Integration
This provides real-time lip sync for Luna using wawa-lipsync library
*/

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { button, useControls } from "leva";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useChat } from "../hooks/useChat";

// Import wawa-lipsync for real-time lip sync
import { Lipsync, VISEMES } from 'wawa-lipsync';

// Create a global lipsync manager
const lipsyncManager = new Lipsync({
  fftSize: 2048,
  historySize: 10,
});

const facialExpressions = {
  default: {},
  smile: {
    browInnerUp: 0.17,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.44,
    noseSneerLeft: 0.1700000727403593,
    noseSneerRight: 0.14000002836874015,
    mouthPressLeft: 0.61,
    mouthPressRight: 0.41000000000000003,
  },
  funnyFace: {
    jawLeft: 0.63,
    mouthPucker: 0.53,
    noseSneerLeft: 1,
    noseSneerRight: 0.39,
    mouthLeft: 1,
    eyeLookUpLeft: 1,
    eyeLookUpRight: 1,
    cheekPuff: 0.9999924982764238,
    mouthDimpleLeft: 0.414743888682652,
    mouthRollLower: 0.32,
    mouthSmileLeft: 0.35499733688813034,
    mouthSmileRight: 0.35499733688813034,
  },
  sad: {
    mouthFrownLeft: 1,
    mouthFrownRight: 1,
    mouthShrugLower: 0.78341,
    browInnerUp: 0.452,
    eyeSquintLeft: 0.72,
    eyeSquintRight: 0.75,
    eyeLookDownLeft: 0.5,
    eyeLookDownRight: 0.5,
    jawForward: 1,
  },
  surprised: {
    eyeWideLeft: 0.5,
    eyeWideRight: 0.5,
    jawOpen: 0.351,
    mouthFunnel: 1,
    browInnerUp: 1,
  },
  angry: {
    browDownLeft: 1,
    browDownRight: 1,
    eyeSquintLeft: 1,
    eyeSquintRight: 1,
    jawForward: 1,
    jawLeft: 1,
    mouthShrugLower: 1,
    noseSneerLeft: 1,
    noseSneerRight: 0.42,
    eyeLookDownLeft: 0.16,
    eyeLookDownRight: 0.16,
    cheekSquintLeft: 1,
    cheekSquintRight: 1,
    mouthClose: 0.23,
    mouthFunnel: 0.63,
    mouthDimpleRight: 1,
  },
  crazy: {
    browInnerUp: 0.9,
    jawForward: 1,
    noseSneerLeft: 0.5700000000000001,
    noseSneerRight: 0.51,
    eyeLookDownLeft: 0.39435766259644545,
    eyeLookUpRight: 0.4039761421719682,
    eyeLookInLeft: 0.9618479575523053,
    eyeLookInRight: 0.9618479575523053,
    jawOpen: 0.9618479575523053,
    mouthDimpleLeft: 0.9618479575523053,
    mouthDimpleRight: 0.9618479575523053,
    mouthStretchLeft: 0.27893590769016857,
    mouthStretchRight: 0.2885543872656917,
    mouthSmileLeft: 0.5578718153803371,
    mouthSmileRight: 0.38473918302092225,
    tongueOut: 0.9618479575523053,
  },
};

// Map wawa-lipsync visemes to your avatar's morph targets
const visemeToMorphTarget = {
  [VISEMES.sil]: 'viseme_sil', // Silence
  [VISEMES.PP]: 'viseme_PP',   // P, B, M sounds
  [VISEMES.FF]: 'viseme_FF',   // F, V sounds  
  [VISEMES.TH]: 'viseme_TH',   // TH sounds
  [VISEMES.DD]: 'viseme_DD',   // D, T sounds
  [VISEMES.kk]: 'viseme_kk',   // K, G sounds
  [VISEMES.CH]: 'viseme_CH',   // CH, SH sounds
  [VISEMES.SS]: 'viseme_SS',   // S, Z sounds
  [VISEMES.nn]: 'viseme_nn',   // N sounds
  [VISEMES.RR]: 'viseme_RR',   // R sounds
  [VISEMES.aa]: 'viseme_aa',   // A sounds
  [VISEMES.E]: 'viseme_E',     // E sounds
  [VISEMES.I]: 'viseme_I',     // I sounds
  [VISEMES.O]: 'viseme_O',     // O sounds
  [VISEMES.U]: 'viseme_U',     // U sounds
};

export function EnhancedAvatar({ selectedAvatar, ...props }) {
  const { nodes, materials, scene } = useGLTF("/models/64f1a714fe61576b46f27ca2.glb");
  
  // Add error handling for model loading
  if (!nodes || !materials || !scene) {
    console.warn('3D model not loaded yet');
    return null;
  }

  const { message, onMessagePlayed, currentPersonality } = useChat();
  const [lipsync, setLipsync] = useState();
  const [useRealTimeLipsync, setUseRealTimeLipsync] = useState(true);
  const [currentViseme, setCurrentViseme] = useState(VISEMES.sil);
  const [lipsyncState, setLipsyncState] = useState('silence');
  const [audioElement, setAudioElement] = useState(null);
  const [lastProcessedMessage, setLastProcessedMessage] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    console.log('🎭 EnhancedAvatar received message:', message);
    if (!message) {
      setAnimation("Idle");
      return;
    }

    // Debug message structure
    console.log('🔍 Message details:', {
      text: message.text,
      hasAudio: !!message.audio,
      audioType: message.audio ? (message.audio.startsWith('data:') ? 'data-uri' : 'base64') : 'none',
      sender: message.sender,
      timestamp: message.timestamp
    });

    // Prevent processing the same message multiple times (fixes audio repetition)
    // Use unique ID for reliable duplicate detection
    const messageKey = message.uniqueId || `${message.text}_${message.timestamp}`;
    if (lastProcessedMessage === messageKey) {
      console.log('🔄 Message already processed, skipping...');
      return;
    }

    // Prevent multiple audio playbacks
    if (isPlayingAudio) {
      console.log('🔄 Audio already playing, skipping...');
      return;
    }

    // Stop any currently playing audio before processing new message
    if (audioElement) {
      console.log('🛑 Stopping previous audio...');
      audioElement.pause();
      audioElement.currentTime = 0;
    }
    speechSynthesis.cancel(); // Stop browser TTS
    
    // Mark this message as processed
    setLastProcessedMessage(messageKey);
    
    // Set animation and facial expression with personality-based selection
    const newAnimation = selectPersonalityAnimation(message);
    const newExpression = selectPersonalityExpression(message);
    
    console.log(`🎭 Setting animation: ${newAnimation}, expression: ${newExpression}`);
    setAnimation(newAnimation);
    setFacialExpression(newExpression);
    setLipsync(message.lipsync);
    
    // Handle real audio from ElevenLabs - ONLY play this, no fallback
    if (message.audio && message.audio.length > 0) {
      console.log('🎵 Using ElevenLabs audio (no browser TTS)');
      setIsPlayingAudio(true);
      
      try {
        const audioData = message.audio.startsWith('data:') ? message.audio : "data:audio/mpeg;base64," + message.audio;
        const audio = new Audio(audioData);
        audio.crossOrigin = "anonymous";
        audio.volume = 0.8;
        
        audio.onloadeddata = () => {
          console.log('🎵 ElevenLabs audio loaded, starting playback...');
          audio.play().catch(error => {
            console.warn('⚠️ ElevenLabs audio play failed:', error);
            setIsPlayingAudio(false);
          });
        };
        
        audio.onended = () => {
          console.log('✅ ElevenLabs audio playback completed');
          setIsPlayingAudio(false);
          if (onMessagePlayed) onMessagePlayed();
        };
        
        audio.onerror = (error) => {
          console.error('❌ ElevenLabs audio error:', error);
          setIsPlayingAudio(false);
        };
        
        setAudioElement(audio);
        
        // Connect audio to lipsync manager for real-time analysis
        if (useRealTimeLipsync) {
          try {
            lipsyncManager.connectAudio(audio);
            console.log('🎤 Real-time lip sync connected to ElevenLabs audio');
          } catch (error) {
            console.warn('⚠️ Could not connect audio to lipsync manager:', error);
            setUseRealTimeLipsync(false);
          }
        }
        
        // Exit here - don't process browser TTS
        return;
        
      } catch (error) {
        console.error('❌ Failed to create ElevenLabs audio element:', error);
        setIsPlayingAudio(false);
      }
    } 
    
    // ONLY use browser TTS if there's NO ElevenLabs audio
    if (!message.audio && message.text && message.sender === 'avatar') {
      console.log('ℹ️ No ElevenLabs audio, using browser TTS fallback');
      setIsPlayingAudio(true);
      
      try {
        // Use browser's speech synthesis API
        const utterance = new SpeechSynthesisUtterance(message.text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;
          
          // Try to use a female voice
          const voices = speechSynthesis.getVoices();
          const femaleVoice = voices.find(voice => 
            voice.name.toLowerCase().includes('female') ||
            voice.name.toLowerCase().includes('zira') ||
            voice.name.toLowerCase().includes('hazel') ||
            voice.name.toLowerCase().includes('karen')
          );
          if (femaleVoice) {
            utterance.voice = femaleVoice;
          }
          
        utterance.onstart = () => {
          console.log('🎵 Browser TTS started');
          // Simulate lip sync during speech
          const words = message.text.split(' ');
          const duration = words.length * 0.4;
          
          let lipSyncInterval = setInterval(() => {
            const randomViseme = Object.values(VISEMES)[Math.floor(Math.random() * Object.values(VISEMES).length)];
            setCurrentViseme(randomViseme);
          }, 120);
          
          setTimeout(() => {
            clearInterval(lipSyncInterval);
            setCurrentViseme(VISEMES.sil);
          }, duration * 1000);
        };
        
        utterance.onend = () => {
          console.log('🎵 Browser TTS ended');
          setCurrentViseme(VISEMES.sil);
          setIsPlayingAudio(false);
          if (onMessagePlayed) onMessagePlayed();
        };
          
          speechSynthesis.speak(utterance);
          
      } catch (error) {
        console.warn('⚠️ Browser TTS failed:', error);
        setIsPlayingAudio(false);
        
        // Final fallback - just lip sync simulation
        const words = message.text.split(' ');
        const duration = words.length * 0.3;
        
        let lipSyncInterval = setInterval(() => {
          const randomViseme = Object.values(VISEMES)[Math.floor(Math.random() * Object.values(VISEMES).length)];
          setCurrentViseme(randomViseme);
        }, 100);
        
        setTimeout(() => {
          clearInterval(lipSyncInterval);
          setCurrentViseme(VISEMES.sil);
          if (onMessagePlayed) onMessagePlayed();
        }, duration * 1000);
      }
    }
  }, [message, useRealTimeLipsync, onMessagePlayed]);

  // Add a welcome message when component mounts or personality changes
  useEffect(() => {
    if (!message && selectedAvatar) {
      // Simulate a welcome message with personality-specific behavior
      setTimeout(() => {
        const personalityAnimations = {
          lover: "Idle",
          happy: "Idle", 
          sad: "Idle",
          angry: "Idle"
        };
        
        const personalityExpressions = {
          lover: "smile",
          happy: "smile",
          sad: "sad", 
          angry: "angry"
        };
        
        setAnimation(personalityAnimations[currentPersonality] || "Idle");
        setFacialExpression(personalityExpressions[currentPersonality] || "default");
        console.log(`🎭 ${selectedAvatar.name} (${currentPersonality.charAt(0).toUpperCase() + currentPersonality.slice(1)} Mode) is ready to chat!`);
      }, 1000);
    }
  }, [selectedAvatar, message, currentPersonality]);

  // Enhanced animation selection based on personality and message content
  const selectPersonalityAnimation = (message) => {
    if (!message.animation) {
      // If no specific animation provided, select based on personality and content
      const personalityAnimations = {
        lover: ["Talking_1", "Rumba", "Laughing"],
        happy: ["Laughing", "Rumba", "Talking_0"],
        angry: ["Angry", "Terrified", "Idle"],
        sad: ["Crying", "Idle", "Talking_2"]
      };
      
      // Try to detect personality from message content or use default
      let personality = 'lover'; // default
      const text = message.text?.toLowerCase() || '';
      
      if (text.includes('angry') || text.includes('mad') || text.includes('frustrated')) {
        personality = 'angry';
      } else if (text.includes('sad') || text.includes('cry') || text.includes('upset')) {
        personality = 'sad';
      } else if (text.includes('happy') || text.includes('joy') || text.includes('excited')) {
        personality = 'happy';
      } else if (text.includes('love') || text.includes('kiss') || text.includes('romantic')) {
        personality = 'lover';
      }
      
      const animations = personalityAnimations[personality] || personalityAnimations.lover;
      return animations[Math.floor(Math.random() * animations.length)];
    }
    return message.animation;
  };

  const selectPersonalityExpression = (message) => {
    if (!message.facialExpression) {
      // If no specific expression provided, select based on personality and content
      const personalityExpressions = {
        lover: ["smile", "funnyFace", "default"],
        happy: ["smile", "funnyFace", "surprised"],
        angry: ["angry", "sad", "default"],
        sad: ["sad", "default", "surprised"]
      };
      
      // Try to detect personality from message content or use default
      let personality = 'lover'; // default
      const text = message.text?.toLowerCase() || '';
      
      if (text.includes('angry') || text.includes('mad') || text.includes('frustrated')) {
        personality = 'angry';
      } else if (text.includes('sad') || text.includes('cry') || text.includes('upset')) {
        personality = 'sad';
      } else if (text.includes('happy') || text.includes('joy') || text.includes('excited')) {
        personality = 'happy';
      } else if (text.includes('love') || text.includes('kiss') || text.includes('romantic')) {
        personality = 'lover';
      }
      
      const expressions = personalityExpressions[personality] || personalityExpressions.lover;
      return expressions[Math.floor(Math.random() * expressions.length)];
    }
    return message.facialExpression;
  };



  const { animations } = useGLTF("/models/animations.glb");

  const group = useRef();
  const { actions, mixer } = useAnimations(animations, group);
  
  // Add error handling for animations loading
  if (!animations || animations.length === 0) {
    console.warn('Animations not loaded yet');
    return null;
  }

  // Filter out problematic animation tracks to prevent Three.js warnings
  useEffect(() => {
    if (mixer && animations) {
      // Remove problematic tracks that reference non-existent nodes
      const problematicTracks = [
        'HeadTop_End_end', 'LeftEye_end', 'RightEye_end',
        'LeftHandThumb4_end', 'LeftHandIndex4_end', 'LeftHandMiddle4_end',
        'LeftHandRing4_end', 'LeftHandPinky4_end', 'RightHandThumb4_end',
        'RightHandIndex4_end', 'RightHandMiddle4_end', 'RightHandRing4_end',
        'RightHandPinky4_end', 'LeftToe_End_end', 'RightToe_End_end', 'Armature'
      ];

      animations.forEach(clip => {
        clip.tracks = clip.tracks.filter(track => {
          const trackName = track.name.split('.')[0];
          return !problematicTracks.includes(trackName);
        });
      });
    }
  }, [mixer, animations]);
  
  const [animation, setAnimation] = useState(
    animations.find((a) => a.name === "Idle") ? "Idle" : animations[0]?.name || "Idle"
  );
  
  // Debug: Log available animations
  useEffect(() => {
    if (animations && animations.length > 0) {
      console.log('🎬 Available animations:', animations.map(a => a.name));
    }
  }, [animations]);
  
  useEffect(() => {
    if (actions[animation]) {
      try {
        actions[animation]
          .reset()
          .fadeIn(mixer.stats.actions.inUse === 0 ? 0 : 0.5)
          .play();
        return () => {
          if (actions[animation]) {
            actions[animation].fadeOut(0.5);
          }
        };
      } catch (error) {
        console.warn('Animation error:', error);
        // Fallback to first available animation
        const firstAnimation = Object.keys(actions)[0];
        if (firstAnimation && actions[firstAnimation]) {
          actions[firstAnimation].reset().fadeIn(0).play();
        }
      }
    }
  }, [animation, actions, mixer]);

  const lerpMorphTarget = (target, value, speed = 0.1) => {
    scene.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) {
        const index = child.morphTargetDictionary[target];
        if (
          index === undefined ||
          child.morphTargetInfluences[index] === undefined
        ) {
          return;
        }
        child.morphTargetInfluences[index] = THREE.MathUtils.lerp(
          child.morphTargetInfluences[index],
          value,
          speed
        );
      }
    });
  };

  // Apply viseme to avatar with smooth transitions
  const applyViseme = (viseme, state) => {
    const morphTargetName = visemeToMorphTarget[viseme];
    if (morphTargetName) {
      const speed = state === 'vowel' ? 0.2 : 0.4;
      lerpMorphTarget(morphTargetName, 1, speed);
    }
    
    // Reset other visemes
    Object.values(VISEMES).forEach((visemeValue) => {
      if (visemeValue === viseme) return;
      
      const morphTargetName = visemeToMorphTarget[visemeValue];
      if (morphTargetName) {
        const speed = state === 'vowel' ? 0.1 : 0.2;
        lerpMorphTarget(morphTargetName, 0, speed);
      }
    });
  };

  const [blink, setBlink] = useState(false);
  const [winkLeft, setWinkLeft] = useState(false);
  const [winkRight, setWinkRight] = useState(false);
  const [facialExpression, setFacialExpression] = useState("default");

  // Apply facial expressions
  useEffect(() => {
    const expression = facialExpressions[facialExpression] || {};
    Object.entries(expression).forEach(([key, value]) => {
      lerpMorphTarget(key, value, 0.1);
    });
  }, [facialExpression]);

  // Real-time lip sync processing
  useFrame(() => {
    if (useRealTimeLipsync && lipsyncManager && audioElement) {
      try {
        // Process audio and get current viseme
        lipsyncManager.processAudio();
        const viseme = lipsyncManager.viseme;
        const state = lipsyncManager.state;
        
        if (viseme && viseme !== currentViseme) {
          setCurrentViseme(viseme);
          setLipsyncState(state);
          applyViseme(viseme, state);
          console.log('🎤 Real-time viseme:', viseme, 'state:', state);
        }
      } catch (error) {
        console.warn('⚠️ Lip sync processing error:', error);
      }
    }
  });

  // Blinking animation
  useEffect(() => {
    let blinkTimeout;
    const nextBlink = () => {
      blinkTimeout = setTimeout(() => {
        setBlink(true);
        setTimeout(() => {
          setBlink(false);
          nextBlink();
        }, 200);
      }, THREE.MathUtils.randInt(1000, 5000));
    };
    nextBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  return (
    <group {...props} dispose={null} ref={group}>
      <primitive object={nodes.Hips} />
      <skinnedMesh
        name="Wolf3D_Body"
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Bottom"
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Footwear"
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Top"
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Hair"
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
      />
      <skinnedMesh
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
      />
      <skinnedMesh
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
      />
    </group>
  );
}

useGLTF.preload("/models/64f1a714fe61576b46f27ca2.glb");
useGLTF.preload("/models/animations.glb"); 