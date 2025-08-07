import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../hooks/useChat';

const PersonalitySelector = ({ isOpen, onClose }) => {
  const { currentPersonality, availablePersonalities, switchPersonality } = useChat();

  const personalityColors = {
    lover: 'from-purple-500 to-pink-500',
    happy: 'from-yellow-500 to-orange-500', 
    sad: 'from-blue-500 to-cyan-500',
    angry: 'from-red-500 to-orange-500'
  };

  const personalityEmojis = {
    lover: '💕',
    happy: '😊',
    sad: '😢',
    angry: '😠'
  };

  const handlePersonalityChange = (personalityId) => {
    switchPersonality(personalityId);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-900/95 backdrop-blur-lg rounded-2xl p-6 max-w-2xl w-full border border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-white mb-6 text-center">
              Choose Your AI Companion
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availablePersonalities.map((personality) => (
                <motion.div
                  key={personality.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300
                    ${currentPersonality === personality.id 
                      ? 'border-white bg-gradient-to-br ' + personalityColors[personality.id] + ' text-white' 
                      : 'border-gray-600 bg-gray-800/50 text-gray-300 hover:border-gray-500'
                    }
                  `}
                  onClick={() => handlePersonalityChange(personality.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{personalityEmojis[personality.id] || '🎭'}</span>
                      <h3 className="text-xl font-semibold">{personality.name}</h3>
                    </div>
                    {currentPersonality === personality.id && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>
                  <p className="text-sm opacity-80 line-clamp-3">
                    {personality.description}
                  </p>
                  
                  {currentPersonality === personality.id && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute top-2 right-2"
                    >
                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                        Active
                      </span>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
            
            <div className="mt-6 text-center">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-300"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PersonalitySelector;
