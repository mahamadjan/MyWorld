import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useStore } from './store/useStore';

import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';

import LanguageSelect from './pages/LanguageSelect';
import AuthView from './pages/AuthView';
import CityView from './pages/CityView';
import MapView from './pages/MapView';
import CameraView from './pages/CameraView';
import QuestsView from './pages/QuestsView';
import ProfileView from './pages/ProfileView';

function App() {
  const location = useLocation();
  const playerName = useStore(state => state.player.name);

  // If player hasn't logged in, restrict access to main routes
  const isAuthRoute = location.pathname === '/' || location.pathname === '/auth';

  return (
    <>
      {!isAuthRoute && playerName && <TopBar />}
      
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<LanguageSelect />} />
            <Route path="/auth" element={<AuthView />} />
            
            {/* Protected Routes */}
            {playerName ? (
              <>
                <Route path="/city" element={<CityView />} />
                <Route path="/map" element={<MapView />} />
                <Route path="/camera" element={<CameraView />} />
                <Route path="/quests" element={<QuestsView />} />
                <Route path="/profile" element={<ProfileView />} />
              </>
            ) : (
              <Route path="*" element={<Navigate to="/" replace />} />
            )}
            <Route path="*" element={<Navigate to={playerName ? "/map" : "/"} replace />} />
          </Routes>
        </AnimatePresence>
      </div>

      {!isAuthRoute && playerName && <BottomNav />}
    </>
  );
}

export default App;
