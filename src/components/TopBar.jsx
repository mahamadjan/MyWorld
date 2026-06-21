import React from 'react';
import { useStore } from '../store/useStore';
import { Coins, Diamond, Star, Smile } from 'lucide-react';
import './TopBar.css';

const TopBar = () => {
  const { player } = useStore();

  return (
    <div className="top-bar glass">
      <div className="top-bar-left">
        <div className="avatar-container">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" className="avatar" />
          <div className="level-badge">{player.level}</div>
        </div>
        <div className="player-info">
          <h3>{player.name}</h3>
          <div className="xp-bar">
            <div className="xp-fill" style={{ width: `${(player.xp / player.nextLevelXp) * 100}%` }}></div>
          </div>
        </div>
      </div>
      
      <div className="top-bar-right">
        <div className="currency-pill coins">
          <Coins size={16} color="#fbbf24" />
          <span>{player.coins.toLocaleString()}</span>
        </div>
        <div className="currency-pill diamonds">
          <Diamond size={16} color="#60a5fa" />
          <span>{player.diamonds.toLocaleString()}</span>
        </div>
        <div className="currency-pill happiness">
          <Smile size={16} color="#10b981" />
          <span>{player.happiness}%</span>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
