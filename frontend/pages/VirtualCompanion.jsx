"use client";

import React, { useState, useEffect } from 'react';
import { Loader } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { motion } from 'framer-motion';
import Nav from '../components/Nav';
import { Experience } from '../components/Experience';
import { UI } from '../components/UI';
import LandingPage from '../components/LandingPage';
import AvatarSelection from '../components/AvatarSelection';
import { ChatProvider } from '../hooks/useChat';
import ErrorBoundary from '../components/ErrorBoundary';

const VirtualCompanion = () => {
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing', 'selection', 'chat'
  const [selectedAvatar, setSelectedAvatar] = useState(null);

  // Apply background based on selected avatar
  useEffect(() => {
    const body = document.body;
    
    // Remove all avatar background classes
    body.classList.remove('luna-background');
    
    // Only add background class if we're in chat mode and have a selected avatar
    if (currentPage === 'chat' && selectedAvatar && selectedAvatar.name === 'Luna') {
      body.classList.add('luna-background');
    }
  }, [selectedAvatar, currentPage]);

  const handleGetStarted = () => {
    setCurrentPage('selection');
  };

  const handleAvatarSelect = (avatar) => {
    setSelectedAvatar(avatar);
    setCurrentPage('chat');
  };

  const handleBackToSelection = () => {
    setCurrentPage('selection');
  };

  const handleBackToLanding = () => {
    setCurrentPage('landing');
    setSelectedAvatar(null);
  };

  // Render different pages based on current state
  if (currentPage === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900">
        <Nav />
        <LandingPage onGetStarted={handleGetStarted} />
      </div>
    );
  }

  if (currentPage === 'selection') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900">
        <Nav />
        <AvatarSelection onAvatarSelect={handleAvatarSelect} onBackToHome={handleBackToLanding} />
      </div>
    );
  }

    if (currentPage === 'chat') {
    return (
      <ErrorBoundary>
        <div className="virtual-companion-root min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 relative">
          <Nav />
          <Loader />
          <Leva hidden />
          <UI 
            selectedAvatar={selectedAvatar} 
            onBackToMenu={handleBackToSelection}
          />
          <Canvas 
            shadows 
            camera={{ position: [0, 0, 1], fov: 30 }}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}
          >
            <Experience selectedAvatar={selectedAvatar} />
          </Canvas>
        </div>
      </ErrorBoundary>
    );
  }

  return null;
};

export default VirtualCompanion; 