import React from 'react';
import { NavLink } from 'react-router-dom';
import { Building2, Map as MapIcon, Camera, LayoutList, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './BottomNav.css';

const BottomNav = () => {
  const { t } = useTranslation();
  return (
    <div className="bottom-nav glass-panel">
      <NavLink to="/city" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Building2 size={24} />
        <span>{t('city')}</span>
      </NavLink>
      <NavLink to="/map" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <MapIcon size={24} />
        <span>{t('world')}</span>
      </NavLink>
      <NavLink to="/camera" className={({ isActive }) => `nav-item ${isActive ? 'active camera-btn' : 'camera-btn'}`}>
        <div className="camera-icon-wrapper">
          <Camera size={28} color="white" />
        </div>
      </NavLink>
      <NavLink to="/quests" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <LayoutList size={24} />
        <span>{t('quests')}</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <User size={24} />
        <span>{t('profile')}</span>
      </NavLink>
    </div>
  );
};

export default BottomNav;
