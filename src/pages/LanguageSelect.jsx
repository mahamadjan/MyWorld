import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, Search } from 'lucide-react';

const LanguageSelect = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');

  // A massively mocked list of languages (could be fetched from an API in a real app)
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский' },
    { code: 'es', name: 'Spanish', nativeName: 'Español' },
    { code: 'fr', name: 'French', nativeName: 'Français' },
    { code: 'de', name: 'German', nativeName: 'Deutsch' },
    { code: 'zh', name: 'Chinese', nativeName: '中文' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語' },
    { code: 'ko', name: 'Korean', nativeName: '한국어' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  ];

  const filteredLanguages = languages.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.nativeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectLanguage = (code) => {
    i18n.changeLanguage(code);
    navigate('/auth');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ width: '100%', height: '100dvh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column', padding: '40px 20px' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <Globe size={48} color="var(--color-primary)" style={{ marginBottom: '16px' }} />
        <h2>{t('selectLanguage')}</h2>
      </div>

      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <Search size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
        <input 
          type="text" 
          placeholder={t('searchLanguage')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '16px 16px 16px 48px',
            borderRadius: '16px',
            border: '1px solid var(--color-glass-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            fontSize: '16px',
            outline: 'none'
          }}
        />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredLanguages.map(lang => (
          <motion.div
            key={lang.code}
            whileTap={{ scale: 0.98 }}
            onClick={() => selectLanguage(lang.code)}
            className="glass"
            style={{
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{lang.nativeName}</span>
            <span style={{ color: 'var(--color-text-muted)' }}>{lang.name}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default LanguageSelect;
