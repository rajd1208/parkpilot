import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Coins,
  Warehouse,
  Plus,
  ShieldCheck,
  Check,
  Building,
  Home,
  Star,
  MapPin,
  Sparkles,
  ClipboardCheck,
  ToggleLeft,
  X,
  Receipt,
  QrCode
} from 'lucide-react';
import { ParkingLocation, ParkingType, OwnerStats, Booking } from '../types';

interface OwnerDashboardProps {
  locations: ParkingLocation[];
  bookings: Booking[];
  onAddLocation: (newLoc: ParkingLocation) => void;
  onToggleStatus: (spotId: string) => void;
}

export default function OwnerDashboard({ locations, bookings, onAddLocation, onToggleStatus }: OwnerDashboardProps) {
  // Simple form wizard states
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState<'Ghatkopar East' | 'Ghatkopar West'>('Ghatkopar East');
  const [type, setType] = useState<ParkingType>('Residential');
  const [hourlyRate, setHourlyRate] = useState('35');
  const [totalSpaces, setTotalSpaces] = useState('10');
  
  // Amenities selection checkboxes
  const defaultAmenities = ['CCTV', 'EV Charger', 'Valet', 'Security 24/7', 'Underground', 'Gated Access'];
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['CCTV']);

  // Success alert
  const [successMsg, setSuccessMsg] = useState(false);

  // New states for the Royalty/Platform Fee settlement feature
  const [activePanelTab, setActivePanelTab] = useState<'overview' | 'royalty'>('overview');
  const [royaltySettleAmount, setRoyaltySettleAmount] = useState<number>(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // We can assume user acts as "Owner" who owns some specific listings or we can show state of their listed spots.
  // Initially, let's filter spaces listed by "Amit Shah", "Sanjay Sawant", or customized newly created ones.
  // Let's tag newly added locations with `ownerName: 'My Property (Logged In User)'` to track!
  const myListings = useMemo(() => {
    return locations.filter(
      (loc) => loc.ownerName.includes('My Property') || loc.id.startsWith('owner-')
    );
  }, [locations]);

  // Generate Owner Stats
  const ownerStats: OwnerStats = useMemo(() => {
    const spacesCount = myListings.length;
    
    // Find all bookings matching our list of spot IDs
    const mySpotIds = new Set(myListings.map(l => l.id));
    
    // Filter active/completed bookings made on our spots
    const mySpotBookings = bookings.filter(b => mySpotIds.has(b.spotId) && b.status !== 'cancelled');
    
    // Calculate total dynamic earnings from those bookings
    const bookingsEarnings = mySpotBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    
    // Base setup earnings + dynamic bookings earnings
    const baseEarnings = spacesCount === 0 ? 420 : 1450;
    const earnings = baseEarnings + bookingsEarnings;
    
    // Active rentals counts: spots currently occupied plus a small default offset if 0 listings exist
    const activeRentals = myListings.reduce((sum, item) => sum + (item.totalSpaces - item.availableSpaces), 0) + (spacesCount === 0 ? 1 : 0);
    
    const totalCap = myListings.reduce((sum, item) => sum + item.totalSpaces, 10);
    const occupancyRate = totalCap > 0 ? Math.round(((totalCap - myListings.reduce((sum, item) => sum + item.availableSpaces, 0)) / totalCap) * 100) : 0;
    
    return {
      totalEarnings: earnings,
      activeRentals: activeRentals,
      occupancyRate: occupancyRate || (spacesCount === 0 ? 50 : 40)
    };
  }, [myListings, bookings]);

  // Royalty status calculations (40% commission rate)
  const totalRoyaltyFee = useMemo(() => {
    return Math.round(ownerStats.totalEarnings * 0.4);
  }, [ownerStats.totalEarnings]);

  const outstandingRoyalty = useMemo(() => {
    return Math.max(0, totalRoyaltyFee - royaltySettleAmount);
  }, [totalRoyaltyFee, royaltySettleAmount]);

  const handleSimulatePayment = () => {
    setPaymentProcessing(true);
    setTimeout(() => {
      setPaymentProcessing(false);
      setPaymentSuccess(true);
      // Record payment success in local state
      setRoyaltySettleAmount(totalRoyaltyFee);
      setTimeout(() => {
        setPaymentSuccess(false);
        setShowQRModal(false);
      }, 2500);
    }, 1800);
  };

  const handleToggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const handleSubmitListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;

    // Distribute coordinate randomly near Ghatkopar center (X:30-70, Y:30-70)
    const lat = Math.floor(Math.random() * 40) + 30;
    const lng = Math.floor(Math.random() * 40) + 30;
    const rateNumber = parseFloat(hourlyRate) || 30;
    const spaceNumber = parseInt(totalSpaces) || 10;

    const newSpot: ParkingLocation = {
      id: `owner-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      address: address.trim(),
      area,
      type,
      hourlyRate: rateNumber,
      totalSpaces: spaceNumber,
      availableSpaces: spaceNumber, // initial fully available
      distance: parseFloat((Math.random() * 1.5 + 0.2).toFixed(1)),
      lat,
      lng,
      ownerName: 'My Property (Logged In User)',
      amenities: selectedAmenities,
      rating: 5.0, // newly rated
      reviewsCount: 0,
      isVerified: true // automatically verified inside owner profile
    };

    onAddLocation(newSpot);

    // Reset Form
    setName('');
    setAddress('');
    setHourlyRate('35');
    setTotalSpaces('10');
    setSelectedAmenities(['CCTV']);
    setSuccessMsg(true);
    setShowForm(false);

    // Auto fade alert
    setTimeout(() => {
      setSuccessMsg(false);
    }, 4000);
  };

  const getParkingTypeEmoji = (t: ParkingType) => {
    switch (t) {
      case 'Residential': return '🏠';
      case 'Commercial': return '🏢';
      case 'Mall': return '🏪';
      case 'Hotel': return '🏨';
      case 'School/College': return '🎓';
      case 'Hospital': return '🏥';
      case 'Religious': return '🕌';
      case 'Vacant Plot': return '🚧';
      default: return '🅿️';
    }
  };

  return (
    <>
      <div className="space-y-8 pb-16 animate-in fade-in duration-300" id="owner-dashboard-root">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-natural-dark p-6 sm:p-8 rounded-3xl text-white shadow-xs relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 text-[#6B8E23]">
          <Warehouse className="w-48 h-48 translate-y-12 translate-x-12" />
        </div>
        <div className="relative z-10 space-y-2">
          <h1 className="text-2xl font-bold font-sans tracking-tight">Caretaker & Asset Host Panel</h1>
          <p className="text-xs text-[#E8E4D9] max-w-xl">
            Monitor real-time rental traffic on your private compound, adjust hourly rates on-the-fly, or deploy vacant parking spots instantly into our smart network.
          </p>
        </div>
        
        <button
          onClick={() => {
            setActivePanelTab('overview');
            setShowForm(true);
          }}
          className="relative z-10 bg-natural-accent hover:bg-natural-accent-hover text-white font-bold text-xs py-3 px-5 rounded-xl shadow-xs flex items-center gap-1.5 transition-all self-start sm:self-center"
          id="trigger-add-spot-btn"
        >
          <Plus className="w-4 h-4" />
          Publish Empty Bay
        </button>
      </section>

      {/* Confetti Success Alert */}
      {successMsg && (
        <div className="p-4 bg-white rounded-2xl border border-natural-border text-natural-dark text-xs font-semibold flex items-center justify-between shadow-xs max-w-2xl mx-auto animate-bounce" id="success-bar">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-natural-accent" />
            <span>Congrats! Your underutilized space is registered. Drivers across Ghatkopar can now locate and book your spot.</span>
          </div>
          <button onClick={() => setSuccessMsg(false)} className="text-natural-accent hover:text-natural-dark font-bold">dismiss</button>
        </div>
      )}

      {/* Dynamic Tab Switcher */}
      <div className="flex border-b border-natural-border/60 pb-px gap-6 text-xs uppercase tracking-wide font-bold" id="owner-panel-tabs">
        <button
          onClick={() => setActivePanelTab('overview')}
          className={`pb-3 transition-all relative ${
            activePanelTab === 'overview'
              ? 'text-natural-accent border-b-2 border-natural-accent'
              : 'text-natural-muted hover:text-natural-dark'
          }`}
        >
          My Parking Assets
        </button>
        <button
          onClick={() => setActivePanelTab('royalty')}
          className={`pb-3 transition-all relative flex items-center gap-1.5 ${
            activePanelTab === 'royalty'
              ? 'text-natural-accent border-b-2 border-natural-accent'
              : 'text-natural-muted hover:text-natural-dark'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          Business Royalty & Fees (40%)
          {outstandingRoyalty > 0 && (
            <span className="w-2 h-2 rounded-full bg-natural-terracotta animate-pulse" />
          )}
        </button>
      </div>

      {activePanelTab === 'overview' ? (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* HOST METRICS PANEL */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5" id="host-metrics">
            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-natural-cream border border-natural-border flex items-center justify-center text-natural-accent">
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-natural-muted block tracking-wider">Total Passive Income</span>
                <span className="text-xl font-bold font-mono text-natural-dark">₹{ownerStats.totalEarnings.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-natural-olive font-bold block flex items-center gap-0.5 mt-0.5">
                  <TrendingUp className="w-3 h-3" /> +12% vs last week
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#F4F3ED] border border-natural-border flex items-center justify-center text-natural-olive">
                <Warehouse className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-natural-muted block tracking-wider">Active Bookings Log</span>
                <span className="text-xl font-bold font-mono text-natural-dark">{ownerStats.activeRentals} Spots Occupied</span>
                <span className="text-[10px] text-natural-muted block mt-0.5">Checked-in using QR Pass</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FCFBF8] border border-natural-border flex items-center justify-center text-natural-accent">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-natural-muted block tracking-wider">Average Occupancy</span>
                <span className="text-xl font-bold font-mono text-natural-dark">{ownerStats.occupancyRate}%</span>
                <span className="text-[10px] text-natural-muted block mt-0.5">Based on flexible hours listing</span>
              </div>
            </div>
          </section>

          {/* MANAGE LISTINGS & PUBLISHER SECTIONS */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="host-management-grid">
            
            {/* LEFT COLUMN: List of spaces owned (8 Cols) */}
            <div className="lg:col-span-8 space-y-4 font-sans text-natural-dark">
              <h2 className="text-lg font-bold text-natural-dark font-sans tracking-tight">Your listed Parking Inventory</h2>
              
              {myListings.length === 0 ? (
                <div className="p-8 bg-natural-cream/30 rounded-2xl border border-dashed border-natural-border text-center space-y-2" id="no-listings">
                  <span className="text-3xl">🏠</span>
                  <h4 className="font-bold text-sm text-natural-dark">No Parking Spaces Registered Yet</h4>
                  <p className="text-xs text-natural-muted max-w-sm mx-auto">You haven't listed any society driveways, shop fronts or vacant lots. Click the button above or fill out the publisher form to start earning ₹30-₹80/hr.</p>
                  <button
                    onClick={() => setShowForm(true)}
                    className="mt-2 text-xs font-bold text-natural-dark bg-white border border-natural-border px-3 py-1.5 rounded-lg hover:bg-natural-cream/20 shadow-xs"
                  >
                    Register Your First Space
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="host-listings-grid">
                  {myListings.map((spot) => {
                    const isFull = spot.availableSpaces === 0;
                    return (
                      <div key={spot.id} className="bg-white border border-natural-border rounded-2xl p-5 shadow-xs space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] px-2 py-0.5 bg-natural-cream font-bold rounded text-natural-accent border border-natural-border uppercase">
                              {getParkingTypeEmoji(spot.type)} {spot.type}
                            </span>
                            <h4 className="font-bold text-sm text-natural-dark mt-1.5 font-sans">{spot.name}</h4>
                            <p className="text-[11px] text-natural-muted font-medium line-clamp-1">{spot.address}</p>
                          </div>
                        </div>

                        <div className="bg-[#FAF9F5] p-2.5 rounded-xl border border-natural-border/55 grid grid-cols-3 gap-2 text-center text-[10px]">
                          <div>
                            <span className="text-natural-muted block font-semibold uppercase text-[8px]">Base Rate</span>
                            <span className="font-mono font-bold text-natural-dark">₹{spot.hourlyRate}/hr</span>
                          </div>
                          <div>
                            <span className="text-natural-muted block font-semibold uppercase text-[8px]">Vacancy Log</span>
                            <span className="font-mono font-bold text-natural-accent">{spot.availableSpaces}/{spot.totalSpaces}</span>
                          </div>
                          <div>
                            <span className="text-natural-muted block font-semibold uppercase text-[8px]">Review Stars</span>
                            <span className="font-mono font-bold text-amber-500">★ {spot.rating}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-natural-border/30 text-xs">
                          <span className="text-natural-muted">Total Bays: <span className="font-bold text-natural-dark">{spot.totalSpaces}</span></span>
                          
                          {/* Simulating Toggle availability */}
                          <button
                            onClick={() => onToggleStatus(spot.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              isFull
                                ? 'bg-natural-terracotta/10 text-natural-terracotta hover:bg-natural-terracotta/20'
                                : 'bg-natural-olive/10 text-natural-olive hover:bg-natural-olive/20'
                            }`}
                          >
                            {isFull ? 'Mark Available' : 'Mark Full (Simulate)'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Interactive Form Wizard (4 Cols) */}
            <div className="lg:col-span-4 bg-white border border-natural-border rounded-3xl p-6 shadow-xs text-natural-dark" id="host-form-wizard">
              <div className="flex justify-between items-center mb-4 border-b border-natural-border pb-3">
                <h3 className="font-bold text-sm text-natural-dark uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Sparkles className="w-4 h-4 text-natural-accent" /> Space Registration
                </h3>
                {showForm && (
                  <button onClick={() => setShowForm(false)} className="text-natural-muted hover:text-natural-dark">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitListing} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Parking Venue Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs placeholder:text-natural-muted focus:outline-none focus:ring-2 focus:ring-natural-accent font-medium text-natural-dark"
                    placeholder="e.g. Garodia CHS Open Yard"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Direct Address</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs placeholder:text-natural-muted focus:outline-none focus:ring-2 focus:ring-natural-accent font-medium text-natural-dark"
                    placeholder="e.g. Vallabh Baug Lane, Ghatkopar East"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Category Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as ParkingType)}
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs focus:ring-2 focus:ring-natural-accent font-semibold text-natural-dark"
                    >
                      <option value="Residential">Residential CHS</option>
                      <option value="Commercial">Office Plaza</option>
                      <option value="Mall">Shopping Mall</option>
                      <option value="Hotel">Hotel Space</option>
                      <option value="School/College">School Ground</option>
                      <option value="Hospital">Hospital Wing</option>
                      <option value="Religious">Religious Trust</option>
                      <option value="Vacant Plot">Vacant Plot</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Zone Area</label>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value as any)}
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs focus:ring-2 focus:ring-natural-accent font-semibold text-natural-dark"
                    >
                      <option value="Ghatkopar East">Ghatkopar East</option>
                      <option value="Ghatkopar West">Ghatkopar West</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Rate (₹ / hr)</label>
                    <input
                      type="number"
                      min="10"
                      max="150"
                      required
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs focus:none text-natural-dark font-medium font-mono"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-natural-muted uppercase mb-1">Total Bays</label>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      required
                      className="w-full px-3 py-2 bg-[#FAF9F5] border border-natural-border rounded-xl text-xs focus:none text-natural-dark font-medium font-mono"
                      value={totalSpaces}
                      onChange={(e) => setTotalSpaces(e.target.value)}
                    />
                  </div>
                </div>

                {/* Checklist Amenities */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-bold text-natural-muted uppercase">Available Amenities</label>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    {defaultAmenities.map((amn) => {
                      const check = selectedAmenities.includes(amn);
                      return (
                        <button
                          key={amn}
                          type="button"
                          onClick={() => handleToggleAmenity(amn)}
                          className={`py-1 px-2.5 rounded-lg border text-left flex items-center justify-between transition-all font-semibold ${
                            check
                              ? 'border-natural-accent bg-natural-cream text-natural-accent'
                              : 'border-natural-border text-natural-muted'
                          }`}
                        >
                          {amn}
                          {check && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 bg-natural-accent hover:bg-natural-accent-hover text-white py-3 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-1"
                  id="submit-new-listing"
                >
                  List Space & Verify
                </button>
              </form>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-200" id="platform-commission-panel">
          {/* ROYALTY SUMMARY COUNTER METRICS */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-natural-cream border border-natural-border flex items-center justify-center text-natural-accent">
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-natural-muted block tracking-wider">Gross Bookings Income</span>
                <span className="text-xl font-bold font-mono text-natural-dark">₹{ownerStats.totalEarnings.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-natural-muted block mt-0.5">Under custody in host balance</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#F4F3ED] border border-natural-border flex items-center justify-center text-natural-olive">
                <Receipt className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-natural-muted block tracking-wider">Settled Platform Fee</span>
                <span className="text-xl font-bold font-mono text-natural-dark">₹{royaltySettleAmount.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-[#556B2F] font-bold block mt-0.5">Deducted commission aggregate</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-natural-border shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FAF9F5] border border-natural-border flex items-center justify-center text-natural-terracotta">
                <ShieldCheck className="w-6 h-6 text-natural-accent" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#A0522D] block tracking-wider">Payable Royalty Due (40%)</span>
                <span className={`text-xl font-bold font-mono ${outstandingRoyalty > 0 ? 'text-natural-accent' : 'text-natural-olive'}`}>
                  ₹{outstandingRoyalty.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-natural-muted block mt-0.5">
                  {outstandingRoyalty === 0 ? '✅ Platform Account Clear' : '⚠️ Outstanding Action Required'}
                </span>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT HALF: Active Commission Summary Clearance Row */}
            <div className="lg:col-span-8 bg-white border border-natural-border rounded-3xl p-6 shadow-xs space-y-6">
              <div className="border-b border-natural-border pb-4">
                <h3 className="font-bold text-sm text-natural-dark uppercase tracking-wider font-sans">Active Contract Dues</h3>
                <p className="text-xs text-natural-muted mt-1 leading-relaxed">
                  ParkPilot collects a flat 40% commission on passive revenue generated through compound spaces to fund automated gate synchronization, guest credentials scanner, and marketing directories.
                </p>
              </div>

              <div className="p-5 bg-[#FAF9F5] border border-natural-border rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-natural-accent bg-natural-cream px-2 py-0.5 rounded border border-natural-border">PENDING STATEMENT</span>
                  <h4 className="font-bold text-sm text-natural-dark mt-2 font-sans">40% Commission Settlement Statement</h4>
                  <p className="text-xs text-natural-muted mt-0.5">Aggregate passive earnings generated: ₹{ownerStats.totalEarnings}</p>
                </div>

                <div className="flex flex-row md:flex-col justify-between items-center md:items-end w-full md:w-auto pt-2 md:pt-0 border-t md:border-0 border-natural-border/30">
                  <div className="md:text-right md:mb-2">
                    <span className="text-[10px] uppercase font-bold text-natural-muted block">Fee Outstanding</span>
                    <span className="text-xl font-bold font-mono text-natural-dark">₹{outstandingRoyalty}</span>
                  </div>

                  {outstandingRoyalty > 0 ? (
                    <button
                      onClick={() => setShowQRModal(true)}
                      className="py-2.5 px-4 bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                    >
                      <QrCode className="w-4 h-4" /> Clear Fee via UPI
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F4F3ED] text-[#556B2F] border border-natural-border rounded-full text-xs font-bold uppercase">
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> Settled Completed
                    </span>
                  )}
                </div>
              </div>

              {/* Commission Ledger Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-natural-muted uppercase tracking-wider">Settlement Payment Ledger</h4>
                <div className="border border-natural-border rounded-2xl overflow-hidden divide-y divide-natural-border/40 text-xs text-natural-dark">
                  <div className="p-4 bg-[#FAF9F5] font-bold text-natural-dark flex justify-between items-center">
                    <span>Invoice Particulars</span>
                    <span>Cleared Amount</span>
                  </div>
                  
                  <div className="p-4 flex justify-between items-center bg-white">
                    <div>
                      <span className="font-bold text-natural-dark block">Zone Setup Verification & Security Deposit</span>
                      <span className="text-[10px] text-natural-muted">PP-INVC-10292 • Settled on deployment contract</span>
                    </div>
                    <span className="font-bold font-mono text-neutral-500">₹0 (Waived Promotion)</span>
                  </div>

                  {royaltySettleAmount > 0 && (
                    <div className="p-4 flex justify-between items-center bg-white animate-in slide-in-from-top-2 duration-200">
                      <div>
                        <span className="font-bold text-natural-dark block">Dynamic Commission Payment Outstanding</span>
                        <span className="text-[10px] text-natural-muted">PP-INVC-99812 • Settled via Razorpay UPI QR Sandbox</span>
                      </div>
                      <span className="font-bold font-mono text-natural-olive">₹{royaltySettleAmount} Settled</span>
                    </div>
                  )}

                  <div className="p-4 flex justify-between items-center bg-[#FAF9F5]/40">
                    <div>
                      <span className="font-bold text-natural-dark block">Default Partner Setup Bonus Invoice</span>
                      <span className="text-[10px] text-natural-muted">PP-INVC-88221 • Platform promotion sign-up credit</span>
                    </div>
                    <span className="font-bold font-mono text-natural-olive">₹420 Settled</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Instructions/Faqs */}
            <div className="lg:col-span-4 bg-white border border-natural-border rounded-3xl p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-xs text-natural-dark uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <ShieldCheck className="w-4 h-4 text-natural-accent" /> Host Royalty Agreement
              </h4>
              <p className="text-xs text-natural-muted leading-relaxed font-semibold">
                As a verified space caretaker in Ghatkopar, you retain 60% of all bookings proceeds. No hidden charges.
              </p>
              
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <h5 className="font-bold text-xs text-natural-dark">How do I settle?</h5>
                  <p className="text-xs text-natural-muted leading-relaxed font-medium">
                    Generate the sandbox UPI / Razorpay Code, scan it with any simulated payment client or mock-confirm the transaction, and the platform instant clearances will be registered.
                  </p>
                </div>
                <div className="space-y-1">
                  <h5 className="font-bold text-xs text-natural-dark">What if my balance stays unpaid?</h5>
                  <p className="text-xs text-natural-muted leading-relaxed font-medium">
                    Your spots may be temporarily paused on the driver discovery radar if outstanding dues cross 70% of accumulated income thresholds.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
      </div>

      {/* RAZORPAY UPI QR CODE SIMULATION MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="royalty-payment-modal-overlay">
          <div className="bg-white rounded-3xl overflow-hidden max-w-sm w-full shadow-md border border-natural-border animate-in zoom-in-95 duration-150 text-natural-dark flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-natural-dark p-5 text-white flex justify-between items-center" id="royalty-modal-header">
              <div>
                <span className="text-[9px] font-mono font-bold text-[#FAF9F5]/70 tracking-widest block uppercase">RAZORPAY SECURED UPI PORTAL</span>
                <span className="font-bold text-sm text-[#FAF9F5]">Invoice Ref: PP-RECV-99881</span>
              </div>
              <button
                onClick={() => {
                  if (!paymentProcessing) {
                    setShowQRModal(false);
                  }
                }}
                disabled={paymentProcessing}
                className="p-1 rounded-full text-natural-muted hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-center flex-1">
              <div className="space-y-1">
                <span className="text-[10px] text-natural-muted font-bold block uppercase tracking-wider">Settlement To Pay</span>
                <span className="text-3xl font-bold font-mono text-natural-dark">₹{outstandingRoyalty}</span>
                <p className="text-[11px] text-natural-muted mt-1 font-semibold leading-relaxed">Clear outstanding 40.0% royalty for active bookings logs</p>
              </div>

              {/* Core QR Screen stage */}
              <div className="flex flex-col items-center justify-center p-5 bg-[#FAF9F5] rounded-2xl border border-natural-border/80 gap-3 relative overflow-hidden">
                {paymentProcessing ? (
                  <div className="py-6 flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-natural-accent border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-bold text-natural-dark">Validating UPI Handshake...</span>
                    <span className="text-[9px] font-mono text-natural-muted uppercase">Waiting for response from bank gateway</span>
                  </div>
                ) : paymentSuccess ? (
                  <div className="py-6 flex flex-col items-center gap-2 animate-in zoom-in-95">
                    <div className="w-12 h-12 rounded-full bg-natural-olive/15 text-natural-olive flex items-center justify-center shadow-xs">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <span className="text-xs font-bold text-natural-dark mt-1">Payment Succeeded!</span>
                    <span className="text-[9px] font-mono text-natural-olive font-bold">LEDGER SETTLED SUCCESSFULLY</span>
                  </div>
                ) : (
                  <>
                    <div className="p-3 bg-white rounded-xl border border-natural-border shadow-xs relative">
                      <QrCode className="w-32 h-32 text-natural-dark" />
                      {/* Stylized QR Scanner line effect */}
                      <div className="absolute inset-x-3 h-[2px] bg-natural-accent animate-bounce top-1/2 opacity-60"></div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold tracking-wider">UPI Target: partner.parkpilot@paytm</span>
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold">Payment Desk: Razorpay Secure UPI Gateway</span>
                    </div>
                  </>
                )}
              </div>

              {/* Actions */}
              {!paymentSuccess && (
                <div className="space-y-2">
                  <button
                    onClick={handleSimulatePayment}
                    disabled={paymentProcessing}
                    className="w-full py-3.5 bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 uppercase tracking-widest font-sans"
                  >
                    {paymentProcessing ? "Processing Settle..." : "Simulate UPI Success"}
                  </button>
                  <p className="text-[10px] text-natural-muted font-medium px-2 leading-normal">
                    This is an automated sandbox simulator for owner operations. Tap the button to simulate Razorpay API success gateway return.
                  </p>
                </div>
              )}
            </div>

            {/* Secure Footer */}
            <div className="bg-[#FAF9F5] p-4 border-t border-natural-border flex justify-between items-center text-[10px] text-natural-muted font-mono">
              <span className="flex items-center gap-1 font-bold">🔒 SECURE UPI DESK</span>
              <span>RAZORPAY • BHIM UPI • NETWORK</span>
            </div>

          </div>
        </div>
      )}

    </>
  );
}
