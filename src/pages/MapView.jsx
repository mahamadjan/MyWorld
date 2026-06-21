import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { useStore } from '../store/useStore';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const chestIcon = new L.Icon({
  iconUrl: 'https://api.iconify.design/noto:treasure-chest.svg',
  iconSize: [32, 32], // Чуть меньше, чтобы не перекрывать карту
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

const userIcon = new L.Icon({
  iconUrl: 'https://api.iconify.design/noto:automobile.svg', // Машинка!
  iconSize: [8, 8], // Уменьшили в 3 раза! (было 24-20)
  iconAnchor: [4, 4],
  popupAnchor: [0, -4]
});

function getDistance(pos1, pos2) {
  if (!pos1 || !pos2) return 999999;
  const R = 6371e3; 
  const p1 = pos1[0] * Math.PI/180;
  const p2 = pos2[0] * Math.PI/180;
  const dp = (pos2[0]-pos1[0]) * Math.PI/180;
  const dl = (pos2[1]-pos1[1]) * Math.PI/180;
  const a = Math.sin(dp/2) * Math.sin(dp/2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl/2) * Math.sin(dl/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

const RoutingMachine = ({ userPos, chestPos, onRouteFail, showHints }) => {
  const map = useMap();
  const routingRef = React.useRef(null);
  const lastRoutedPosRef = React.useRef(null);

  const onRouteFailRef = React.useRef(onRouteFail);
  useEffect(() => { onRouteFailRef.current = onRouteFail; }, [onRouteFail]);

  useEffect(() => {
    if (!userPos || !chestPos) return;

    if (!routingRef.current) {
      lastRoutedPosRef.current = userPos;
      routingRef.current = L.Routing.control({
        waypoints: [ L.latLng(userPos[0], userPos[1]), L.latLng(chestPos[0], chestPos[1]) ],
        routeWhileDragging: false,
        show: true,
        language: 'ru',
        addWaypoints: false,
        fitSelectedRoutes: true,
        createMarker: () => null,
        // Кастомный рендеринг линии в обход багов Leaflet Routing Machine!
        routeLine: function(route) {
          const border = L.polyline(route.coordinates, { color: '#1e40af', weight: 30, opacity: 0.9, lineCap: 'round', lineJoin: 'round' });
          const asphalt = L.polyline(route.coordinates, { color: '#3b82f6', weight: 24, opacity: 1, lineCap: 'round', lineJoin: 'round' });
          const dashed = L.polyline(route.coordinates, { color: 'white', weight: 4, opacity: 1, dashArray: '15, 20', lineCap: 'round', lineJoin: 'round' });
          return L.featureGroup([border, asphalt, dashed]);
        }
      }).addTo(map);

      routingRef.current.on('routingerror', function(e) {
        console.warn("Routing failed:", e);
        if (onRouteFailRef.current) onRouteFailRef.current();
      });
    } else {
      const dist = getDistance(userPos, lastRoutedPosRef.current);
      if (dist > 20) {
        lastRoutedPosRef.current = userPos;
        routingRef.current.setWaypoints([
          L.latLng(userPos[0], userPos[1]),
          L.latLng(chestPos[0], chestPos[1])
        ]);
      }
    }
  }, [userPos, chestPos, map]);

  // Handle toggling the hints container display
  useEffect(() => {
    if (routingRef.current) {
      const container = routingRef.current.getContainer();
      if (container) {
        container.style.display = showHints ? 'block' : 'none';
      }
    }
  }, [showHints]);

  useEffect(() => {
    return () => {
      if (routingRef.current) {
        try { map.removeControl(routingRef.current); } catch(e) {}
      }
    };
  }, [map]);

  return null;
}

const LocationTracker = ({ onLocationUpdate, onError }) => {
  const map = useMap();
  const [initialPan, setInitialPan] = useState(false);

  useEffect(() => {
    map.locate({ setView: false, watch: true, enableHighAccuracy: true, timeout: 20000 });
    map.on('locationfound', (e) => {
      onLocationUpdate([e.latlng.lat, e.latlng.lng]);
      if (!initialPan) {
        map.flyTo(e.latlng, 17, { animate: true, duration: 1.5 });
        setInitialPan(true);
      }
    });
    map.on('locationerror', (e) => { console.warn(e.message); onError(e.message); });
    return () => { map.stopLocate(); map.off('locationfound'); map.off('locationerror'); };
  }, [map, onLocationUpdate, onError, initialPan]);
  return null;
};

const MapView = () => {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [isRoutingStarted, setIsRoutingStarted] = useState(false); 
  const [showHints, setShowHints] = useState(true);
  
  const setUserGpsPosition = useStore(state => state.setUserGpsPosition);
  const lootChest = useStore(state => state.lootChest);
  const spawnLootChest = useStore(state => state.spawnLootChest);
  const removeLootChest = useStore(state => state.removeLootChest);
  const setNearChest = useStore(state => state.setNearChest);
  const isNearChest = useStore(state => state.isNearChest);
  const chestsOpenedToday = useStore(state => state.chestsOpenedToday);
  const lastChestDate = useStore(state => state.lastChestDate);

  const today = new Date().toDateString();
  const limitReached = lastChestDate === today && chestsOpenedToday >= 5;

  // Auto-spawn chest if none exists
  useEffect(() => {
    if (position && !lootChest && !limitReached) {
      spawnLootChest();
      setIsRoutingStarted(false);
      setShowHints(true);
    }
  }, [position, lootChest, spawnLootChest, limitReached]);

  // Expiration Timer Logic
  useEffect(() => {
    if (!lootChest || lootChest.opened || !lootChest.expiresAt) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = lootChest.expiresAt - now;
      if (diff <= 0) {
        clearInterval(interval);
        removeLootChest();
        alert("Сундук исчез! Время истекло.");
      } else {
        const m = Math.floor(diff / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lootChest, removeLootChest]);

  const handleLocationUpdate = (coords) => {
    setPosition(coords);
    setUserGpsPosition(coords);
    setError(null);
    if (lootChest && !lootChest.opened) {
      setNearChest(getDistance(coords, lootChest.gpsPosition) < 20);
    } else {
      setNearChest(false);
    }
  };

  const handleOpenChest = () => {
    useStore.getState().openLootChest();
    useStore.getState().setNearChest(false);
    
    const superbagItems = ['Sports Car.glb', 'Police Car.glb'];
    const randomItem = superbagItems[Math.floor(Math.random() * superbagItems.length)];
    const itemName = randomItem.replace('.glb', '');
    const playerPos = useStore.getState().player.position;
    
    useStore.getState().city.buildings.push({
      id: 'superbag_' + Date.now(),
      type: 'vehicle',
      name: itemName,
      modelUrl: '/superbag/' + randomItem,
      position: [playerPos[0] + 2, 0, playerPos[2] + 2],
      rotationY: 0
    });
    
    setTimeout(() => {
      useStore.getState().removeLootChest();
      alert(`Вы получили: ${itemName}! Он добавлен в ваш 3D Город.`);
    }, 500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ width: '100%', height: '100%', background: 'var(--color-surface)', position: 'relative' }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: '80px', zIndex: 1 }}>
        <MapContainer center={[0, 0]} zoom={15} zoomControl={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          <LocationTracker onLocationUpdate={handleLocationUpdate} onError={(m) => setError(m)} />
          
          {position && (
            <Marker position={position} icon={userIcon}>
              <Popup>Вы здесь! 📍</Popup>
            </Marker>
          )}
          
          {lootChest && !lootChest.opened && position && (
            <>
              <Marker position={lootChest.gpsPosition} icon={chestIcon}>
                <Popup>Сундук с лутом! 🎁<br/>Исчезнет через: {timeLeft}</Popup>
              </Marker>
              
              {isRoutingStarted && (
                <RoutingMachine 
                  key="highway-v1"
                  userPos={position} 
                  chestPos={lootChest.gpsPosition} 
                  showHints={showHints}
                  onRouteFail={() => {
                    alert("К этому сундуку нет нормальной дороги! 😢 Ищу другой...");
                    removeLootChest();
                    setTimeout(() => spawnLootChest(), 1000);
                    setIsRoutingStarted(false);
                  }}
                />
              )}
            </>
          )}
        </MapContainer>
      </div>

      {/* Start Route Button */}
      {lootChest && !lootChest.opened && position && !isRoutingStarted && !isNearChest && (
        <div style={{ position: 'absolute', bottom: '120px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, width: '90%', maxWidth: '400px' }}>
          <button 
            onClick={() => setIsRoutingStarted(true)}
            style={{ width: '100%', backgroundColor: '#22c55e', color: 'black', fontWeight: 900, fontSize: '1.2rem', padding: '20px', borderRadius: '16px', borderBottom: '6px solid #166534', boxShadow: '0 15px 25px rgba(34,197,94,0.5)', textTransform: 'uppercase' }}
          >
            ПОЕХАЛИ 🏎️ БОЛЬШАЯ ДОРОГА
          </button>
        </div>
      )}

      {/* Toggle Hints Button */}
      {isRoutingStarted && (
        <div style={{ position: 'absolute', top: '80px', left: '20px', zIndex: 2000 }}>
          <button 
            onClick={() => setShowHints(!showHints)}
            style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#2563eb', fontWeight: 'bold', padding: '10px 15px', borderRadius: '12px', border: '2px solid #2563eb', cursor: 'pointer' }}
          >
            {showHints ? 'Скрыть подсказки 🙈' : 'Показать подсказки 👁️'}
          </button>
        </div>
      )}

      {error && !limitReached && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 bg-red-600/90 text-white px-4 py-2 rounded-xl z-[1001] font-bold text-center border-2 border-red-300 shadow-lg text-sm w-11/12">
          {error}
        </div>
      )}

      {limitReached && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 bg-amber-500/90 text-black px-6 py-4 rounded-2xl z-[1001] font-black text-center border-4 border-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.8)] text-lg w-11/12">
          🧰 На сегодня сундуки закончились!<br/>
          <span className="text-sm font-medium">Вы открыли все 5 сундуков. Возвращайтесь завтра!</span>
        </div>
      )}
      
      {/* Timer UI Overlay */}
      {lootChest && !lootChest.opened && timeLeft && (
        <div className="absolute top-8 right-4 bg-black/80 text-yellow-400 font-mono text-2xl font-black px-4 py-2 rounded-xl border-2 border-yellow-500 z-[1001] shadow-[0_0_15px_rgba(250,204,21,0.5)]">
          ⏱️ {timeLeft}
        </div>
      )}

      {isNearChest && lootChest && !lootChest.opened && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[3000]">
          <button 
            onClick={handleOpenChest}
            className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-300 hover:to-yellow-500 text-white text-3xl font-black rounded-3xl shadow-[0_0_50px_rgba(255,215,0,1)] border-4 border-yellow-200 animate-bounce transition-transform active:scale-95 whitespace-nowrap"
          >
            🔓 ОТКРЫТЬ СУНДУК!
          </button>
        </div>
      )}

      {lootChest && !lootChest.opened && position && (
         <div className="absolute bottom-[100px] left-1/2 transform -translate-x-1/2 bg-black/90 text-emerald-400 font-bold px-6 py-3 rounded-full border-2 border-emerald-500 z-[1001] shadow-[0_0_20px_rgba(16,185,129,0.5)] text-xl whitespace-nowrap">
            До сундука: {Math.round(getDistance(position, lootChest.gpsPosition))} м
         </div>
      )}
    </motion.div>
  );
};

export default MapView;
