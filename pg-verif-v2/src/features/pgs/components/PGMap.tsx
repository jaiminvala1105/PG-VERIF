import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { PG } from '../types';
import { getEffectiveMinPrice } from '../pgFilters';

// Fix default Leaflet icon paths in Vite / React environments
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

export interface PGMapProps {
  pgs: PG[];
  selectedPGId?: string | null;
  hoveredPGId?: string | null;
  onSelectPG?: (pgId: string) => void;
  className?: string;
}

// Controller component to automatically animate/fit bounds to visible PGs
const MapBoundsController: React.FC<{ pgs: PG[]; selectedPGId?: string | null }> = ({
  pgs,
  selectedPGId,
}) => {
  const map = useMap();

  useEffect(() => {
    // If a PG is selected, center on it
    if (selectedPGId) {
      const selected = pgs.find((p) => p.id === selectedPGId);
      if (
        selected?.location &&
        typeof selected.location.lat === 'number' &&
        typeof selected.location.lng === 'number' &&
        !isNaN(selected.location.lat) &&
        !isNaN(selected.location.lng)
      ) {
        map.setView([selected.location.lat, selected.location.lng], Math.max(map.getZoom(), 15), {
          animate: true,
        });
        return;
      }
    }

    // Filter valid coordinates
    const validCoords = pgs
      .map((p) => p.location)
      .filter(
        (loc): loc is { lat: number; lng: number } =>
          Boolean(loc) &&
          typeof loc.lat === 'number' &&
          typeof loc.lng === 'number' &&
          !isNaN(loc.lat) &&
          !isNaN(loc.lng) &&
          loc.lat !== 0 &&
          loc.lng !== 0
      );

    const firstCoord = validCoords[0];
    if (!firstCoord) return;

    if (validCoords.length === 1) {
      map.setView([firstCoord.lat, firstCoord.lng], 14, { animate: true });
    } else {
      const bounds = L.latLngBounds(validCoords.map((c) => [c.lat, c.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16, animate: true });
    }
  }, [pgs, selectedPGId, map]);


  return null;
};

// Create custom animated/styled HTML marker icons
const createCustomMarker = (isHighlighted: boolean, isSelected: boolean, price: number) => {
  const formattedPrice = price >= 1000 ? `₹${Math.round(price / 1000)}k` : `₹${price}`;

  const bgClass = isSelected
    ? 'bg-[var(--color-seal)] text-[var(--color-paper)] ring-4 ring-[var(--color-seal)]/30 scale-110 z-50'
    : isHighlighted
    ? 'bg-[var(--color-ink)] text-[var(--color-paper)] ring-2 ring-[var(--color-seal)]/40 scale-105 z-40'
    : 'bg-[var(--color-paper-raised)] text-[var(--color-ink)] border border-[var(--color-rule-strong)] shadow-md hover:scale-105';

  const html = `
    <div class="flex items-center justify-center font-bold px-2 py-1 rounded-full text-xs transition-transform duration-200 cursor-pointer ${bgClass}" style="white-space: nowrap;">
      <span>${formattedPrice}</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-pg-marker',
    iconSize: [48, 28],
    iconAnchor: [24, 14],
  });
};

export const PGMap: React.FC<PGMapProps> = ({
  pgs,
  selectedPGId,
  hoveredPGId,
  onSelectPG,
  className = '',
}) => {
  // Filter PGs with valid geographic coordinates
  const validPGs = useMemo(() => {
    return pgs.filter(
      (pg) =>
        pg.location &&
        typeof pg.location.lat === 'number' &&
        typeof pg.location.lng === 'number' &&
        !isNaN(pg.location.lat) &&
        !isNaN(pg.location.lng) &&
        pg.location.lat !== 0 &&
        pg.location.lng !== 0
    );
  }, [pgs]);

  // Default center: India / Bangalore coordinates
  const defaultCenter: [number, number] = [12.9716, 77.5946];
  const firstValidPG = validPGs[0];
  const initialCenter: [number, number] = firstValidPG
    ? [firstValidPG.location.lat, firstValidPG.location.lng]
    : defaultCenter;


  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)] ${className}`}
      aria-label="Interactive Accommodations Map"
    >
      <MapContainer
        center={initialCenter}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBoundsController pgs={validPGs} selectedPGId={selectedPGId} />

        {validPGs.map((pg) => {
          const isHighlighted = hoveredPGId === pg.id;
          const isSelected = selectedPGId === pg.id;
          const minPrice = getEffectiveMinPrice(pg);
          const icon = createCustomMarker(isHighlighted, isSelected, minPrice);

          return (
            <Marker
              key={pg.id}
              position={[pg.location.lat, pg.location.lng]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectPG?.(pg.id),
              }}
            >
              <Popup className="pg-map-popup">
                <div className="p-1 max-w-xs space-y-1.5 text-left">
                  {pg.images && pg.images.length > 0 && (
                    <img
                      src={pg.images[0]}
                      alt={pg.name}
                      width={280}
                      height={96}
                      loading="lazy"
                      decoding="async"
                      className="h-24 w-full rounded-lg object-cover"
                    />
                  )}
                  <h4 className="text-xs font-bold text-[var(--color-ink)] line-clamp-1">{pg.name}</h4>
                  <p className="text-[11px] text-[var(--color-ink-muted)] line-clamp-1">
                    {pg.address ? `${pg.address}, ` : ''}
                    {pg.city}
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--color-rule)]">
                    <span className="text-xs font-bold text-[var(--color-seal)]">
                      ₹{minPrice.toLocaleString('en-IN')}/mo
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectPG?.(pg.id)}
                      className="text-[11px] font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-seal)] cursor-pointer"
                    >
                      View Card
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
