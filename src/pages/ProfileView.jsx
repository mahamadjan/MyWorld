import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const ProfileView = () => {
  const { player } = useStore();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{ width: '100%', height: '100%', background: 'var(--color-bg)', paddingBottom: '100px', overflowY: 'auto' }}
    >
      <div style={{ padding: '100px 20px 20px', textAlign: 'center' }}>
        <img 
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
          alt="Avatar" 
          style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid var(--color-primary)', marginBottom: '16px' }}
        />
        <h2>{player.name}</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>Level {player.level}</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '32px' }}>
          <div className="glass" style={{ padding: '20px' }}>
            <h3>Collections</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-primary)' }}>12/150</p>
          </div>
          <div className="glass" style={{ padding: '20px' }}>
            <h3>Friends</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--color-secondary)' }}>8</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileView;
