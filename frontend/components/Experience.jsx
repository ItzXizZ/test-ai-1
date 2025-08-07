import {
  CameraControls,
  ContactShadows,
  Environment,
  Text,
} from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { useChat } from "../hooks/useChat";
import { EnhancedAvatar } from "./EnhancedAvatar";
import * as THREE from "three";

const Dots = (props) => {
  const { loading } = useChat();
  const [loadingText, setLoadingText] = useState("");
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingText((loadingText) => {
          if (loadingText.length > 2) {
            return ".";
          }
          return loadingText + ".";
        });
      }, 800);
      return () => clearInterval(interval);
    } else {
      setLoadingText("");
    }
  }, [loading]);
  if (!loading) return null;
  return (
    <group {...props}>
      <Text fontSize={0.14} anchorX={"left"} anchorY={"bottom"}>
        {loadingText}
        <meshBasicMaterial attach="material" color="black" />
      </Text>
    </group>
  );
};

export const Experience = ({ selectedAvatar, cameraMode: externalCameraMode }) => {
  const cameraControls = useRef();
  const { cameraZoomed } = useChat();
  const [cameraMode, setCameraMode] = useState('normal'); // 'normal', 'face', 'full'

  // Camera positions for different modes
  const cameraPositions = {
    normal: { position: [0, 1.5, 4], target: [0, 1.5, 0] },
    face: { position: [0, 1.8, 2.5], target: [0, 1.8, 0] }, // Close-up face view
    full: { position: [0, 1.2, 6], target: [0, 1.2, 0] }, // Full body view
  };

  useEffect(() => {
    if (cameraControls.current) {
      const pos = cameraPositions.normal;
      cameraControls.current.setLookAt(...pos.position, ...pos.target);
    }
  }, []);

  useEffect(() => {
    if (cameraControls.current) {
      const pos = cameraZoomed ? cameraPositions.face : cameraPositions.normal;
      cameraControls.current.setLookAt(...pos.position, ...pos.target, true);
    }
  }, [cameraZoomed]);

  // Update camera mode when external prop changes
  useEffect(() => {
    if (externalCameraMode && externalCameraMode !== cameraMode) {
      setCameraMode(externalCameraMode);
      if (cameraControls.current) {
        const pos = cameraPositions[externalCameraMode];
        cameraControls.current.setLookAt(...pos.position, ...pos.target, true);
      }
    }
  }, [externalCameraMode, cameraMode]);

  // Function to switch camera modes
  const switchCameraMode = (mode) => {
    setCameraMode(mode);
    if (cameraControls.current) {
      const pos = cameraPositions[mode];
      cameraControls.current.setLookAt(...pos.position, ...pos.target, true);
    }
  };
  
  return (
    <>
      <CameraControls 
        ref={cameraControls}
        minDistance={1.0}
        maxDistance={20}
        maxPolarAngle={Math.PI / 1.3}
        minPolarAngle={Math.PI / 12}
        enableDamping={true}
        smoothTime={0.08}
        screenSpacePanning={true}
        target={[0, 1.5, 0]}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        mouseButtons={{
          left: 1,
          middle: 2,
          right: 0
        }}
      />
      <Environment preset="sunset" />
      {/* Wrapping Dots into Suspense to prevent Blink when Troika/Font is loaded */}
      <Suspense>
        <Dots position-y={2.2} position-x={-0.02} />
      </Suspense>
      {/* Make avatar bigger with scale */}
      <group scale={[1.3, 1.3, 1.3]}>
        <EnhancedAvatar selectedAvatar={selectedAvatar} switchCameraMode={switchCameraMode} cameraMode={cameraMode} />
      </group>
      <ContactShadows opacity={0.7} scale={2} />
    </>
  );
}; 