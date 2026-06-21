import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

const QuestsView = () => {
  const { quests } = useStore();

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{ width: '100%', height: '100%', background: 'var(--color-bg)', overflowY: 'auto', paddingBottom: '100px' }}
    >
      <div style={{ padding: '100px 20px 20px' }}>
        <h2>Daily Quests</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
          {quests.map(q => (
            <div key={q.id} className="glass" style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong>{q.title}</strong>
                <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{q.reward}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--color-glass-border)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${(q.progress / q.total) * 100}%`, height: '100%', background: 'var(--color-primary)' }} />
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', marginTop: '4px', color: 'var(--color-text-muted)' }}>
                {q.progress} / {q.total}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default QuestsView;
