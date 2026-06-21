import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera as CameraIcon, CheckCircle, Loader2 } from 'lucide-react';
import { useStore } from '../store/useStore';

const CameraView = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [reward, setReward] = useState(null);
  const addCoins = useStore(state => state.addCoins);

  useEffect(() => {
    // Start camera
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    };

    startCamera();

    return () => {
      // Stop camera when unmounting
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setHasPhoto(true);
      analyzePhoto();
    }
  };

  const analyzePhoto = () => {
    setAnalyzing(true);
    // Simulate AI analysis delay
    setTimeout(() => {
      setAnalyzing(false);
      
      // Mock rewards based on what the "AI" saw
      const mockRewards = [
        { name: 'Dog Pet', type: 'Pet', coins: 50 },
        { name: 'Sports Car', type: 'Vehicle', coins: 200 },
        { name: 'Oak Tree', type: 'Decoration', coins: 10 },
        { name: 'Coffee Cup', type: 'Item', coins: 5 },
      ];
      
      const randomReward = mockRewards[Math.floor(Math.random() * mockRewards.length)];
      setReward(randomReward);
      addCoins(randomReward.coins);
      
    }, 2000);
  };

  const retake = () => {
    setHasPhoto(false);
    setReward(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      style={{ width: '100%', height: '100%', background: '#000', color: 'white', position: 'relative' }}
    >
      <div style={{ position: 'absolute', top: '100px', width: '100%', textAlign: 'center', zIndex: 10 }}>
        <h2>AI Object Scanner</h2>
        <p style={{ fontSize: '14px', opacity: 0.8 }}>Point your camera at an object to collect it!</p>
      </div>

      {/* Camera Feed */}
      <div style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          style={{ minWidth: '100%', minHeight: '100%', objectFit: 'cover', display: hasPhoto ? 'none' : 'block' }} 
        />
        <canvas 
          ref={canvasRef} 
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: hasPhoto ? 'block' : 'none' }} 
        />
      </div>

      {/* Overlay UI */}
      {hasPhoto && analyzing && (
        <div className="glass" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          zIndex: 20
        }}>
          <Loader2 size={32} className="animate-spin" />
          <p>Analyzing object...</p>
        </div>
      )}

      {reward && (
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass" 
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            padding: '32px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            zIndex: 20,
            background: 'rgba(16, 185, 129, 0.2)',
            borderColor: '#10b981'
          }}
        >
          <CheckCircle size={48} color="#10b981" />
          <h3>Found: {reward.name}</h3>
          <p style={{ color: '#fbbf24', fontWeight: 'bold' }}>+{reward.coins} Coins</p>
          
          <button onClick={retake} style={{
            marginTop: '16px',
            padding: '12px 24px',
            background: 'var(--color-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '24px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}>
            Scan Another
          </button>
        </motion.div>
      )}

      {/* Shutter Button */}
      {!hasPhoto && (
        <div style={{ position: 'absolute', bottom: '100px', width: '100%', display: 'flex', justifyContent: 'center', zIndex: 10 }}>
          <button 
            onClick={takePhoto}
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.3)',
              border: '4px solid white',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)'
            }}
          >
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'white' }} />
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default CameraView;
