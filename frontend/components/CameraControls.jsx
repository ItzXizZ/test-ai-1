import React from 'react';
import { motion } from 'framer-motion';
import { Camera, ZoomIn, ZoomOut, User } from 'lucide-react';

const CameraControlsUI = ({ cameraMode, onCameraChange }) => {
  const cameraOptions = [
    { id: 'full', label: 'Full Body', icon: User },
    { id: 'normal', label: 'Normal', icon: Camera },
    { id: 'face', label: 'Face Close-up', icon: ZoomIn },
  ];

  return (
    <div className="flex items-center gap-2 bg-gray-900/80 backdrop-blur-sm rounded-xl p-2 border border-gray-700">
      {cameraOptions.map(({ id, label, icon: Icon }) => (
        <motion.button
          key={id}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onCameraChange(id)}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300
            ${cameraMode === id 
              ? 'bg-purple-600 text-white shadow-lg' 
              : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }
          `}
          title={label}
        >
          <Icon className="w-4 h-4" />
          <span className="text-sm font-medium hidden sm:block">{label}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default CameraControlsUI;
