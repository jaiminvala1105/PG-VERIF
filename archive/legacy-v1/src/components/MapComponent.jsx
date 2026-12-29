import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import PGImage from './PGImage.jsx';

// Fix for default Leaflet icon issues in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Cache for location coordinates to avoid repeated API calls
const locationCoordinatesCache = new Map();

// Helper to update map center when activePgId changes
const MapUpdater = ({ activePg, pgs }) => {
  const map = useMap();
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    const updateMapLocation = async () => {
      if (!activePg) return;

      // Prevent leaflet projection calculations on 0 size container (hidden in tabs/mobile)
      const size = map.getSize();
      if (size.x === 0 || size.y === 0) {
        return;
      }

      // Case 1: PG has precise coordinates
      const latVal = activePg.locationCoords?.lat;
      const lngVal = activePg.locationCoords?.lng;
      const lat = parseFloat(latVal);
      const lng = parseFloat(lngVal);
      
      if (isFinite(lat) && isFinite(lng) && lat !== 0 && lng !== 0) {
        map.flyTo([lat, lng], 15, {
          duration: 1.5
        });
        return;
      }

      // Case 2: PG doesn't have coordinates, try location-based geocoding
      if (activePg.location && !geocoding) {
        const location = activePg.location.trim();
        
        if (!location) return;

        // Check cache first (use full location as key for better accuracy)
        if (locationCoordinatesCache.has(location)) {
          const coords = locationCoordinatesCache.get(location);
          if (isFinite(coords.lat) && isFinite(coords.lng)) {
            map.flyTo([coords.lat, coords.lng], 13, {
              duration: 1.5
            });
          }
          return;
        }

        // Geocode the full location (handles both "City, State" and "Area, City" formats)
        setGeocoding(true);
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
          );
          const data = await response.json();
          
          if (data && data.length > 0) {
            const geocodeLat = parseFloat(data[0].lat);
            const geocodeLng = parseFloat(data[0].lon);
            
            // Validate coordinates before using
            if (isFinite(geocodeLat) && isFinite(geocodeLng)) {
              const coords = { lat: geocodeLat, lng: geocodeLng };
              locationCoordinatesCache.set(location, coords);
              
              // Verify size again in case container became hidden during fetch
              const currentSize = map.getSize();
              if (currentSize.x > 0 && currentSize.y > 0) {
                map.flyTo([geocodeLat, geocodeLng], 13, {
                  duration: 1.5
                });
              }
            } else {
              console.warn('Invalid coordinates received from geocoding:', data[0]);
            }
          }
        } catch (error) {
          console.error('Geocoding error:', error);
        } finally {
          setGeocoding(false);
        }
      }
    };

    updateMapLocation();
  }, [activePg, map, geocoding]);

  return null;
};

const MapComponent = ({ pgs, activePgId }) => {
  const activePg = pgs.find(p => p.id === activePgId);
  
  // Default center (e.g., Kota or India center)
  const defaultCenter = [25.2138, 75.8648]; // Kota coordinates as fallback

  return (
    <div className="h-full w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-800 z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        scrollWheelZoom={false} 
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {pgs.map((pg) => {
           // Skip if no coords (fallback logic could be added)
           // For demo, assuming some PGs might miss coords, we'll try to use dummy ones or skip
           let lat = parseFloat(pg.locationCoords?.lat);
           let lng = parseFloat(pg.locationCoords?.lng);
           
           if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) {
             // Generate stable random offsets based on name/id to avoid marker movement on re-render
             const seed = pg.id ? pg.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 0;
             lat = 25.2138 + (Math.sin(seed) * 0.05);
             lng = 75.8648 + (Math.cos(seed) * 0.05);
           }

           return (
             <Marker key={pg.id} position={[lat, lng]}>
               <Popup className="custom-popup">
                 <div className="w-48">
                     <PGImage 
                       src={pg.image} 
                       alt={pg.name}
                       className="rounded-t-lg mb-2"
                       aspectRatio="aspect-video"
                     />
                    <h3 className="font-bold text-gray-900 text-sm truncate">{pg.name}</h3>
                    <p className="text-gray-500 text-xs mb-1">{pg.location}</p>
                    <p className="font-bold text-indigo-600 text-sm">
                       ₹{pg.price || "N/A"}<span className="text-xs font-normal text-gray-400">/mo</span>
                    </p>
                    <Link to={`/pg/${pg.id}`} className="block mt-2 text-center bg-indigo-600 text-white text-xs py-1 rounded">
                       View Details
                    </Link>
                 </div>
               </Popup>
             </Marker>
           );
        })}

        <MapUpdater activePg={activePg} pgs={pgs} />
      </MapContainer>
    </div>
  );
};

export default MapComponent;
