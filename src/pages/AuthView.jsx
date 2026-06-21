import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';

const AuthView = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const setPlayerName = useStore(state => state.setPlayerName);

  const handleLogin = (e) => {
    e.preventDefault();
    if (name.trim()) {
      setPlayerName(name);
      navigate('/city');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      style={{ 
        width: '100%', 
        height: '100dvh', 
        background: 'linear-gradient(135deg, var(--color-bg), var(--color-surface))', 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
      }}
    >
      <div className="glass" style={{ width: '100%', maxWidth: '400px', padding: '40px 20px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--color-primary)', marginBottom: '8px', fontSize: '32px' }}>MyWorld</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>{t('welcome')}</p>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input 
            type="text" 
            placeholder={t('enterName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid var(--color-glass-border)',
              background: 'var(--color-bg)',
              color: 'var(--color-text)',
              fontSize: '16px',
              textAlign: 'center',
              outline: 'none'
            }}
            required
          />
          
          <button 
            type="submit"
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '12px',
              border: 'none',
              background: 'var(--color-primary)',
              color: 'white',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)'
            }}
          >
            {t('login')}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default AuthView;
