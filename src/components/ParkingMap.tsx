import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Star,
  ShieldCheck,
  Check,
  Building,
  Home,
  Warehouse,
  GraduationCap,
  School,
  HeartPulse,
  Moon,
  TrendingDown,
  Navigation,
  Compass,
  DollarSign
} from 'lucide-react';
import { ParkingLocation, ParkingType, FilterState } from '../types';

interface ParkingMapProps {
  locations: ParkingLocation[];
  onSelectSpot: (spot: ParkingLocation) => void;
  initialFilterType: 'All' | ParkingType;
  initialSearch: string;
}

export default function ParkingMap({ locations, onSelectSpot, initialFilterType, initialSearch }: ParkingMapProps) {
  // 1. Search and Filter States
  const [filters, setFilters] = useState<FilterState>({
    search: initialSearch,
    area: 'All',
    type: initialFilterType,
    maxPrice: 100,
    minRating: 0,
    onlyVerified: false
  });

  const [sortBy, setSortBy] = useState<'distance' | 'price' | 'rating'>('distance');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);

  // Sync initial filters when home page redirects
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      type: initialFilterType,
      search: initialSearch
    }));
  }, [initialFilterType, initialSearch]);

  const listContainerRef = useRef<HTMLDivElement>(null);

  // 2. Filter & Sort Logic
  const filteredLocations = useMemo(() => {
    return locations
      .filter((spot) => {
        // Search text
        if (filters.search.trim()) {
          const s = filters.search.toLowerCase();
          const matchName = spot.name.toLowerCase().includes(s);
          const matchAddress = spot.address.toLowerCase().includes(s);
          const matchOwner = spot.ownerName.toLowerCase().includes(s);
          if (!matchName && !matchAddress && !matchOwner) return false;
        }
        // Area
        if (filters.area !== 'All' && spot.area !== filters.area) return false;
        // Parking Type
        if (filters.type !== 'All' && spot.type !== filters.type) return false;
        // Max Price
        if (spot.hourlyRate > filters.maxPrice) return false;
        // Min Rating
        if (spot.rating < filters.minRating) return false;
        // Only Verified
        if (filters.onlyVerified && !spot.isVerified) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') return a.distance - b.distance;
        if (sortBy === 'price') return a.hourlyRate - b.hourlyRate;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [locations, filters, sortBy]);

  // Handle spot selection from List (Scroll Spot visual card into view / Highlight Marker)
  const handleSpotCardClick = (spotId: string) => {
    setSelectedSpotId(spotId);
  };

  // Scroll details card into view if marker is clicked on the map
  const handleMarkerClick = (spot: ParkingLocation) => {
    setSelectedSpotId(spot.id);
    const element = document.getElementById(`spot-card-${spot.id}`);
    if (element && listContainerRef.current) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // Helper icon for category badge
  const getCategoryIcon = (type: ParkingType) => {
    switch (type) {
      case 'Residential':
        return <Home className="w-3.5 h-3.5" />;
      case 'Commercial':
        return <Building className="w-3.5 h-3.5" />;
      case 'Mall':
        return <Warehouse className="w-3.5 h-3.5" />;
      case 'Hotel':
        return <Moon className="w-3.5 h-3.5" />;
      case 'School/College':
        return <GraduationCap className="w-3.5 h-3.5" />;
      case 'Hospital':
        return <HeartPulse className="w-3.5 h-3.5" />;
      case 'Religious':
        return <School className="w-3.5 h-3.5" />;
      case 'Vacant Plot':
        return <Warehouse className="w-3.5 h-3.5" />;
      default:
        return <MapPin className="w-3.5 h-3.5" />;
    }
  };

  const selectedSpot = useMemo(() => {
    return locations.find((l) => l.id === selectedSpotId) || null;
  }, [locations, selectedSpotId]);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-130px)] overflow-hidden text-natural-dark" id="parking-map-view">
      
      {/* LEFT SIDE: Filter + Spots List Panel */}
      <div className="w-full lg:w-[420px] flex flex-col h-full bg-white/95 border border-natural-border rounded-2xl shadow-xs overflow-hidden" id="left-spots-panel">
        
        {/* Filters Top Header */}
        <div className="p-4 bg-natural-cream border-b border-natural-border space-y-3 flex-shrink-0" id="filter-header">
          {/* Main Search Input */}
          <div className="relative">
            <Search className="absolute inset-y-0 left-3 my-auto w-4 h-4 text-natural-muted" />
            <input
              type="text"
              className="w-full pl-9 pr-8 py-2 bg-white border border-natural-border rounded-xl text-natural-dark text-xs placeholder:text-natural-muted focus:outline-none focus:ring-2 focus:ring-natural-accent"
              placeholder="Search Ghatkopar (e.g. Society, R City)"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              id="map-search-bar"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ ...filters, search: '' })}
                className="absolute inset-y-0 right-3 my-auto text-natural-muted hover:text-natural-dark text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Area Switches & Sort Option */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex bg-natural-border/30 p-0.5 rounded-lg text-[11px]" id="area-toggles">
              {(['All', 'Ghatkopar East', 'Ghatkopar West'] as const).map((areaOption) => (
                <button
                  key={areaOption}
                  onClick={() => setFilters({ ...filters, area: areaOption })}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    filters.area === areaOption ? 'bg-white text-natural-dark shadow-xs' : 'text-natural-muted hover:text-natural-dark'
                  }`}
                >
                  {areaOption === 'All' ? 'All Areas' : areaOption.replace('Ghatkopar ', '')}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent border-none text-[11px] font-bold text-natural-accent focus:outline-none focus:ring-0 cursor-pointer text-right"
              id="sort-select"
            >
              <option value="distance">Sort: Nearby</option>
              <option value="price">Sort: Price Low-High</option>
              <option value="rating">Sort: Rating High-Low</option>
            </select>
          </div>

          {/* Collapsible/Sleek Advanced Filter Row */}
          <div className="grid grid-cols-2 gap-3 pt-1 text-[11px]" id="adv-filter-row">
            {/* Price slider */}
            <div>
              <div className="flex justify-between text-natural-muted font-bold mb-1">
                <span>Max Hourly Rate:</span>
                <span className="text-natural-accent font-mono font-bold">₹{filters.maxPrice}/hr</span>
              </div>
              <input
                type="range"
                min="25"
                max="100"
                step="5"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value) })}
                className="w-full accent-natural-accent h-1 bg-natural-border rounded-lg cursor-pointer"
              />
            </div>

            {/* Verified Only */}
            <div className="flex items-center justify-end">
              <label className="relative flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filters.onlyVerified}
                  onChange={(e) => setFilters({ ...filters, onlyVerified: e.target.checked })}
                  className="rounded text-natural-accent focus:ring-natural-accent h-3.5 w-3.5 border-natural-border"
                />
                <span className="text-natural-muted font-semibold flex items-center gap-0.5">
                  <ShieldCheck className="w-3 h-3 text-natural-accent" /> Verified Only
                </span>
              </label>
            </div>
          </div>

          {/* Scrollable Horizontal categories bar */}
          <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin" id="map-category-scroller">
            {(['All', 'Residential', 'Commercial', 'Mall', 'Hotel', 'School/College', 'Hospital', 'Religious', 'Vacant Plot'] as const).map((typeOption) => (
              <button
                key={typeOption}
                onClick={() => setFilters({ ...filters, type: typeOption })}
                className={`px-3 py-1 text-[10px] font-bold rounded-full border flex items-center gap-1 flex-shrink-0 transition-all ${
                  filters.type === typeOption
                    ? 'bg-natural-accent hover:bg-natural-accent-hover border-natural-accent text-white shadow-xs'
                    : 'bg-white text-natural-muted hover:text-natural-dark border-natural-border'
                }`}
              >
                {typeOption === 'All' ? 'All Types' : typeOption}
              </button>
            ))}
          </div>
        </div>

        {/* Spots Cards Container */}
        <div
          ref={listContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-natural-border/30"
          id="parking-items-list"
        >
          {filteredLocations.length === 0 ? (
            <div className="py-12 text-center" id="no-rooms-fallback">
              <Compass className="w-10 h-10 text-natural-muted mx-auto mb-2 animate-bounce" />
              <p className="text-sm font-bold text-natural-dark">No Parking Spaces Found</p>
              <p className="text-xs text-natural-muted max-w-xs mx-auto mt-1">Try clarifying your terms, expanding budget rates, or toggling coordinates to Ghatkopar East/West.</p>
              <button
                onClick={() => setFilters({ search: '', area: 'All', type: 'All', maxPrice: 100, minRating: 0, onlyVerified: false })}
                className="mt-3 text-xs font-bold text-natural-accent underline"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredLocations.map((spot) => {
              const isSelected = selectedSpotId === spot.id;
              const isFull = spot.availableSpaces === 0;

              return (
                <div
                  key={spot.id}
                  id={`spot-card-${spot.id}`}
                  onClick={() => handleSpotCardClick(spot.id)}
                  className={`pt-3 pb-2 cursor-pointer transition-all ${
                    isSelected ? 'bg-natural-cream border-l-4 border-natural-accent px-2 rounded-r-xl shadow-xs' : 'hover:bg-natural-cream/35'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold text-natural-accent bg-natural-cream border border-natural-border uppercase">
                      {getCategoryIcon(spot.type)}
                      {spot.type}
                    </span>
                    
                    <span className="text-xs font-mono font-bold text-natural-accent">
                      ₹{spot.hourlyRate}/hr
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-natural-dark mt-1.5 font-sans leading-tight">
                    {spot.name}
                  </h3>
                  
                  <p className="text-[11px] text-natural-muted mt-0.5 line-clamp-1">{spot.address}</p>

                  <div className="flex items-center gap-3 mt-2 text-[11px] text-natural-muted">
                    <span className="flex items-center gap-0.5 text-amber-500 font-semibold font-mono">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" />
                      {spot.rating}
                    </span>
                    <span>•</span>
                    <span className="font-semibold">{spot.distance} km</span>
                    <span>•</span>
                    {isFull ? (
                      <span className="text-natural-terracotta font-bold uppercase tracking-wider text-[9px] flex items-center gap-0.5">
                        <span className="w-1.5 h-1.5 bg-natural-terracotta rounded-full animate-ping"></span>
                        Full
                      </span>
                    ) : (
                      <span className="text-natural-olive font-bold text-[10px] bg-natural-olive/10 px-2 py-0.5 rounded-md">
                        {spot.availableSpaces} spaces left
                      </span>
                    )}
                  </div>

                  {/* Highlights expandable detail */}
                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-natural-border/50 space-y-2 animate-in slide-in-from-top-1 duration-150">
                      <div className="flex flex-wrap gap-1">
                        {spot.amenities.slice(0, 3).map((a) => (
                          <span key={a} className="text-[9px] font-semibold bg-white border border-natural-border rounded px-1.5 text-natural-dark">
                            {a}
                          </span>
                        ))}
                        {spot.amenities.length > 3 && (
                          <span className="text-[9px] font-semibold text-natural-muted">+{spot.amenities.length - 3} more</span>
                        )}
                      </div>
                      
                      <div className="flex justify-between items-center gap-2 pt-1 text-[11px]">
                        <span className="text-natural-muted">Caretaker: <span className="font-bold text-natural-dark">{spot.ownerName.split(' ')[0]}</span></span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSpot(spot);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all ${
                            isFull
                              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                              : 'bg-natural-accent hover:bg-natural-accent-hover shadow-xs'
                          }`}
                          disabled={isFull}
                        >
                          Book Space
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT SIDE: Ghatkopar Vector Map Representation */}
      <div className="flex-1 bg-white border border-natural-border rounded-2xl shadow-xs flex flex-col overflow-hidden relative" id="right-map-canvas">
        
        {/* Map Context Bar */}
        <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap gap-2 pointer-events-none">
          <div className="bg-natural-dark px-3 py-1.5 rounded-xl border border-natural-dark shadow-sm text-[10px] text-natural-cream font-mono flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#E8E4D9] animate-spin-slow" />
            GHATKOPAR SIMULATION ENGINE v1.2
          </div>
          {selectedSpot && (
            <div className="bg-natural-accent px-3 py-1.5 rounded-xl border border-natural-accent shadow-sm text-[10px] text-white font-sans flex items-center gap-1.5 animate-in slide-in-from-top-2 duration-200">
              <MapPin className="w-3.5 h-3.5 text-[#E8E4D9] animate-bounce" />
              Focused on <span className="font-bold">{selectedSpot.name}</span> (₹{selectedSpot.hourlyRate}/hr)
            </div>
          )}
        </div>

        {/* Legend Panel Bottom Left */}
        <div className="absolute bottom-4 left-4 z-10 bg-natural-cream p-3 rounded-xl border border-natural-border shadow-xs text-[9px] text-natural-dark space-y-1.5 font-mono pointer-events-auto">
          <div className="font-bold text-natural-accent border-b border-natural-border pb-1 mb-1 font-sans uppercase">Legend Map</div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-natural-accent rounded-full inline-block"></span>
            <span>Available Parking Spot</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-natural-terracotta rounded-full inline-block"></span>
            <span>Full (No Spaces Available)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-0.5 bg-natural-accent inline-block"></span>
            <span>Metro & Transit Corridor</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-1 border-b border-dashed border-natural-border inline-block"></span>
            <span>Local Ghatkopar Roads</span>
          </div>
        </div>

        {/* Dynamic Map Body */}
        <div className="flex-1 w-full h-full relative overflow-hidden select-none cursor-grab active:cursor-grabbing map-grid bg-[#FAF9F5]">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full absolute inset-0 text-natural-border"
            style={{ minWidth: '400px' }}
            id="ghatkopar-map-vector"
          >
            {/* Grid Lines pattern for beautiful tech-nature feel */}
            <defs>
              <pattern id="grid-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.5" fill="#E8E4D9" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid-dots)" />

            {/* STREETS / ROADS NETWORKS */}
            {/* LBS Marg (Y goes 0 to 100 at X:25) */}
            <line x1="25" y1="0" x2="25" y2="100" stroke="#E8E4D9" strokeWidth="2.5" />
            <line x1="25" y1="0" x2="25" y2="100" stroke="#8B8678" strokeWidth="0.4" strokeDasharray="1,1" />

            {/* Central Railway & Metro Corridor Line (X:50) */}
            <line x1="50" y1="0" x2="50" y2="100" stroke="#8B8678" strokeWidth="2" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="#5A5A40" strokeWidth="0.8" strokeDasharray="1.5,1" />

            {/* Eastern Express Highway (X:85) */}
            <line x1="85" y1="0" x2="85" y2="100" stroke="#E8E4D9" strokeWidth="4" />
            <line x1="85" y1="0" x2="85" y2="100" stroke="#8B8678" strokeWidth="0.5" />

            {/* Jawahar Road / R.B. Mehta Marg (Y:45, crosses Metro station at 50,45) */}
            <line x1="0" y1="45" x2="100" y2="45" stroke="#E8E4D9" strokeWidth="1.8" />
            <line x1="0" y1="45" x2="100" y2="45" stroke="#5A5A40" strokeWidth="0.3" strokeDasharray="1,2" />

            {/* MG Road (Y:60) */}
            <line x1="0" y1="60" x2="100" y2="60" stroke="#E8E4D9" strokeWidth="1.2" />

            {/* Vallabh Baug Lane / Garodia Road (Y:32) */}
            <line x1="45" y1="32" x2="100" y2="32" stroke="#E8E4D9" strokeWidth="1.2" />

            {/* 90 Feet Road (Pant Nagar diagonal link) */}
            <path d="M 50 25 L 75 10" fill="none" stroke="#E8E4D9" strokeWidth="1.4" />

            {/* LANDMARKS BLOCKS */}
            {/* Ghatkopar Railway Station Hub */}
            <rect x="47" y="42" width="6" height="8" rx="1.5" fill="#5A5A40" stroke="#E8E4D9" strokeWidth="0.5" className="opacity-90" />
            
            {/* R City Mall Block */}
            <rect x="12" y="60" width="12" height="10" rx="1.5" fill="#F8F7F2" stroke="#E8E4D9" strokeWidth="0.5" className="opacity-80" />

            {/* Somaiya Trust grounds campus block */}
            <rect x="58" y="78" width="16" height="14" rx="2" fill="#6B8E23" stroke="#5A5A40" strokeWidth="0.3" className="opacity-15" />

            {/* Hospital representation block (Sarvodaya) */}
            <rect x="21" y="41" width="8" height="6" rx="1" fill="#C4844F" stroke="#E8E4D9" strokeWidth="0.3" className="opacity-15" />

            {/* TEXT LABELS */}
            {/* Central Transit station text */}
            <text x="50" y="47.5" fill="#FFFFFF" fontSize="2.2" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">GHATKOPAR HUB</text>
            <text x="50" y="49.5" fill="#E8E4D9" fontSize="1.3" textAnchor="middle" fontFamily="monospace">STN & METRO L1</text>

            <text x="25" y="6" fill="#8B8678" fontSize="1.8" textAnchor="middle" fontWeight="bold" fontFamily="monospace" transform="rotate(-90 25 6)">LBS ROAD</text>
            <text x="85" y="6" fill="#8B8678" fontSize="1.8" textAnchor="middle" fontWeight="bold" fontFamily="monospace" transform="rotate(-90 85 6)">EASTERN EXP HWY</text>

            <text x="18" y="64" fill="#5A5A40" fontSize="1.6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">R City Mall</text>
            <text x="66" y="84" fill="#6B8E23" fontSize="1.6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">Somaiya Campus</text>
            <text x="25" y="44" fill="#C4844F" fontSize="1.4" textAnchor="middle" fontFamily="sans-serif" fontWeight="semibold">Sarvodaya Hosp</text>

            {/* Neighborhood Zones */}
            <text x="73" y="24" fill="#8B8678" fontSize="2.2" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" className="tracking-widest">PANT NAGAR</text>
            <text x="78" y="52" fill="#8B8678" fontSize="2.2" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" className="tracking-widest capitalize">Garodia Nagar</text>
            <text x="14" y="28" fill="#8B8678" fontSize="2.2" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" className="tracking-widest">CAMA LANE</text>
          </svg>

          {/* DYNAMIC ABSOLUTE PLACED MARKERS FOR FLEXIBLE INTERACTIVE HOVER */}
          {filteredLocations.map((spot) => {
            const isSelected = selectedSpotId === spot.id;
            const isFull = spot.availableSpaces === 0;
            
            // Render styled absolute elements on top of the map wrapper utilizing coordinate percentage
            return (
              <div
                key={spot.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300"
                style={{ left: `${spot.lat}%`, top: `${spot.lng}%`, zIndex: isSelected ? 40 : 20 }}
                onClick={() => handleMarkerClick(spot)}
              >
                {/* Visual Glow Pulse */}
                {isSelected && (
                  <span className={`absolute inline-flex h-10 w-10 -left-1.5 -top-1.5 rounded-full opacity-35 animate-ping ${isFull ? 'bg-natural-terracotta' : 'bg-natural-accent'}`}></span>
                )}

                {/* Marker Pin Block */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border shadow-md transition-all ${
                    isSelected
                      ? isFull
                        ? 'bg-natural-terracotta border-white scale-125 text-white'
                        : 'bg-natural-accent border-white scale-125 text-white'
                      : isFull
                        ? 'bg-[#E8E4D9] border-natural-border text-natural-muted scale-100'
                        : 'bg-white border-natural-border hover:bg-natural-cream text-natural-accent scale-100 hover:scale-110'
                  }`}
                  title={`${spot.name} - ₹${spot.hourlyRate}/hr`}
                >
                  {isFull ? (
                    <span className="text-[8px] font-bold">FULL</span>
                  ) : (
                    getCategoryIcon(spot.type)
                  )}
                </div>

                {/* Small overlay floating price bubble */}
                {!isFull && (
                  <span className={`absolute left-5 -top-1.5 px-1 py-0.5 text-[8.5px] font-bold font-mono rounded border ${
                    isSelected 
                      ? 'bg-natural-accent text-white border-white' 
                      : 'bg-natural-dark text-natural-cream border-natural-border'
                  }`}>
                    ₹{spot.hourlyRate}
                  </span>
                )}

                {/* Micro tooltip detail on hover */}
                {isSelected && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-8 bg-natural-dark text-white text-[10px] p-2.5 rounded-xl border border-natural-border shadow-md w-48 pointer-events-auto z-50 space-y-1">
                    <h4 className="font-bold font-sans line-clamp-1 text-white">{spot.name}</h4>
                    <div className="flex justify-between items-center text-[9px] text-[#E8E4D9] font-mono">
                      <span>₹{spot.hourlyRate}/hr</span>
                      <span>{spot.distance} km</span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] text-[#8B8678] pt-1 border-t border-[#8B8678]/40">
                      <span>★ {spot.rating}</span>
                      <span className="text-natural-cream font-bold">{isFull ? 'Full' : `${spot.availableSpaces} left`}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Spot Quick Details Bottom Footer for Mobile */}
        {selectedSpot && (
          <div className="bg-natural-cream border-t border-natural-border p-4 animate-in slide-in-from-bottom-2 duration-150 relative z-30" id="quick-map-details-footer">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] font-bold text-natural-accent font-mono tracking-wider uppercase flex items-center gap-1">
                  {getCategoryIcon(selectedSpot.type)}
                  {selectedSpot.type}
                </span>
                <h3 className="text-natural-dark font-sans font-bold text-sm mt-1">{selectedSpot.name}</h3>
                <p className="text-natural-muted text-xs mt-0.5">{selectedSpot.address}</p>
              </div>
              <div className="text-right">
                <span className="block text-natural-accent font-mono font-bold text-sm">₹{selectedSpot.hourlyRate}/hr</span>
                <span className="text-[10px] text-natural-muted block mt-0.5">{selectedSpot.distance} km away</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-natural-border/60">
              <span className="text-natural-muted text-xs">Rating: <span className="text-amber-500 font-bold">★ {selectedSpot.rating}</span> ({selectedSpot.reviewsCount} reviews)</span>
              
              <button
                onClick={() => onSelectSpot(selectedSpot)}
                className={`py-2 px-4 rounded-xl text-xs font-bold text-white shadow-xs transition-all ${
                  selectedSpot.availableSpaces === 0
                    ? 'bg-[#E8E4D9] text-[#8B8678] cursor-not-allowed'
                    : 'bg-natural-accent hover:bg-natural-accent-hover'
                }`}
                disabled={selectedSpot.availableSpaces === 0}
              >
                {selectedSpot.availableSpaces === 0 ? 'Fully Occupied' : 'Reserve In 1-Click'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
