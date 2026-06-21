import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet-routing-machine';
import { useStore } from '../store/useStore';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const chestIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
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

const RoutingMachine = ({ userPos, chestPos }) => {
  const map = useMap();
  useEffect(() => {
    if (!userPos || !chestPos) return;
    try {
      const routingControl = L.Routing.control({
        waypoints: [ L.latLng(userPos[0], userPos[1]), L.latLng(chestPos[0], chestPos[1]) ],
        routeWhileDragging: false,
        show: false,
        createMarker: () => null,
        lineOptions: { styles: [{ color: '#3b82f6', weight: 6, opacity: 0.8 }] }
      }).addTo(map);
      return () => map.removeControl(routingControl);
    } catch (e) {
      console.warn("Routing failed", e);
    }
  }, [userPos, chestPos, map]);
  return null;
}

// Map Event Listener for manual location picking
const LocationPicker = ({ onLocationPick }) => {
  useMapEvents({
    click(e) {
      onLocationPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
};

export default function GPSMap() {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(true); // Start expanded so user can see it!
  const [isLocating, setIsLocating] = useState(true);
  const [manualMode, setManualMode] = useState(false);
  
  const setUserGpsPosition = useStore(state => state.setUserGpsPosition);
  const lootChest = useStore(state => state.lootChest);
  const setNearChest = useStore(state => state.setNearChest);

  const handleLocationFound = (coords) => {
    setPosition(coords);
    setUserGpsPosition(coords);
    setIsLocating(false);
    setError(null);
  };

  const requestLocation = () => {
    setIsLocating(true);
    setError(null);
    setManualMode(false);
    
    if (!navigator.geolocation) {
      setError('Ваш браузер не поддерживает GPS');
      setIsLocating(false);
      return;
    }

    // Force ultra-high accuracy for exact location
    navigator.geolocation.getCurrentPosition(
      (pos) => handleLocationFound([pos.coords.latitude, pos.coords.longitude]),
      (err) => {
        console.warn("GPS Error:", err.message);
        setIsLocating(false);
        setError('Браузер заблокировал точный GPS. Мы открыли карту Бишкека. Кликните на карту, чтобы указать свой дом!');
        setManualMode(true);
        handleLocationFound([42.8746, 74.5698]); // Bishkek
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  useEffect(() => {
    if (position && lootChest && !lootChest.opened) {
      const dist = getDistance(position, lootChest.gpsPosition);
      setNearChest(dist < 20);
    } else {
      setNearChest(false);
    }
  }, [position, lootChest, setNearChest]);

  if (isLocating && !position) {
    return (
      <div className="absolute inset-4 z-[2000] bg-slate-900/90 rounded-3xl shadow-2xl border-4 border-blue-500 flex flex-col items-center justify-center text-white text-center p-4">
        <div className="animate-spin text-6xl mb-4">🌍</div>
        <p className="font-bold text-2xl">Запрашиваю 2ГИС Координаты...</p>
        <p className="text-sm text-gray-300 mt-4 max-w-md">Если появится окно, нажмите "Разрешить". Если ничего не происходит, проверьте настройки геолокации Windows.</p>
      </div>
    );
  }

  const mapClasses = isExpanded 
    ? "absolute inset-4 z-[2000] rounded-3xl shadow-2xl border-4 border-blue-500 overflow-hidden bg-slate-900 pointer-events-auto"
    : "absolute bottom-4 left-4 w-80 h-80 rounded-2xl shadow-2xl border-4 border-blue-500 overflow-hidden bg-slate-900 pointer-events-auto z-[999] group transition-all hover:scale-105";

  return (
    <div className={mapClasses}>
      <div className="absolute top-0 left-0 w-full bg-blue-600/95 text-white font-bold py-3 px-4 z-[1001] flex justify-between items-center backdrop-blur-sm shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-xl">📍 2ГИС Навигатор</span>
          {manualMode && (
             <span className="bg-yellow-500 text-black px-2 py-1 rounded text-sm animate-pulse">Кликните на карту, чтобы указать, где вы!</span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={requestLocation} className="bg-white/20 hover:bg-white/40 px-3 py-1 rounded">Найти меня</button>
          <button onClick={() => setIsExpanded(!isExpanded)} className="bg-white/20 hover:bg-white/40 px-3 py-1 rounded">
            {isExpanded ? "Свернуть" : "Развернуть"}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 bg-red-600/90 text-white px-4 py-2 rounded-xl z-[1001] font-bold text-center border-2 border-red-300 shadow-lg cursor-pointer" onClick={() => setError(null)}>
          {error} (Кликните, чтобы скрыть)
        </div>
      )}
      
      <MapContainer center={position} zoom={15} scrollWheelZoom={true} style={{ height: '100%', width: '100%', cursor: manualMode ? 'crosshair' : 'grab' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {manualMode && <LocationPicker onLocationPick={handleLocationFound} />}
        
        <Marker position={position}>
          <Popup>Вы здесь! 📍</Popup>
        </Marker>
        
        {lootChest && !lootChest.opened && (
          <>
            <Marker position={lootChest.gpsPosition} icon={chestIcon}>
              <Popup>Сундук с лутом! 🎁</Popup>
            </Marker>
            <Polyline positions={[position, lootChest.gpsPosition]} color="rgba(59, 130, 246, 0.4)" dashArray="10, 10" />
            <RoutingMachine userPos={position} chestPos={lootChest.gpsPosition} />
          </>
        )}
      </MapContainer>
      
      {lootChest && !lootChest.opened && position && (
         <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-yellow-400 font-bold px-6 py-3 rounded-full border-2 border-yellow-500 z-[1001] shadow-[0_0_20px_rgba(255,215,0,0.5)] text-xl whitespace-nowrap">
            До сундука: {Math.round(getDistance(position, lootChest.gpsPosition))} метров
         </div>
      )}
    </div>
  );
}
