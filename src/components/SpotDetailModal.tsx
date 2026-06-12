import React, { useState } from 'react';
import {
  X,
  Star,
  ShieldCheck,
  Check,
  Calendar,
  Clock,
  Car,
  Coins,
  Smile,
  ChevronRight,
  Sparkles,
  MapPin,
  MessageSquare,
  Building,
  Home,
  Info,
  QrCode,
  Compass
} from 'lucide-react';
import { ParkingLocation, Booking } from '../types';

interface SpotDetailModalProps {
  spot: ParkingLocation;
  walletBalance: number;
  onClose: () => void;
  onBookSpot: (booking: Omit<Booking, 'id' | 'bookingTime' | 'slotNumber' | 'status'>) => void;
  onTopUp: (amount: number) => void;
}

export default function SpotDetailModal({ spot, walletBalance, onClose, onBookSpot, onTopUp }: SpotDetailModalProps) {
  // Booking Form States
  const [vehicleType, setVehicleType] = useState<'car' | 'bike'>('car');
  const [vehicleNumber, setVehicleNumber] = useState('MH-03-BE-4452');
  const [bookingDate, setBookingDate] = useState('2026-06-09');
  const [startTime, setStartTime] = useState('10:00');
  const [duration, setDuration] = useState(3); // default 3 hours

  // Checkout Stages: 'form' | 'booking_success' | 'checking'
  const [stage, setStage] = useState<'form' | 'checking' | 'booking_success'>('form');
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  // Price Calculation: Cars pay standard rate + Bike gets 40% discount on hourly rate
  const effectiveRate = vehicleType === 'car' ? spot.hourlyRate : Math.round(spot.hourlyRate * 0.6);
  const totalPrice = effectiveRate * duration;

  const isFundsInsufficient = walletBalance < totalPrice;

  // Quick topup payment simulation states
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [upiAmount, setUpiAmount] = useState(0);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Handle Quick Top Up inline
  const handleQuickTopUp = (amount: number) => {
    setUpiAmount(amount);
    setShowUPIModal(true);
  };

  const handleSimulateDepositPayment = () => {
    setPaymentProcessing(true);
    setTimeout(() => {
      setPaymentProcessing(false);
      setPaymentSuccess(true);
      // Credit wallet
      onTopUp(upiAmount);
      setTimeout(() => {
        setPaymentSuccess(false);
        setShowUPIModal(false);
      }, 2000);
    }, 1800);
  };

  // Handle submit reservation
  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFundsInsufficient) return;

    setStage('checking');
    
    // Simulate allocation loading
    setTimeout(() => {
      const randomSlotNum = `${spot.name.substring(0, 1).toUpperCase()}-${Math.floor(Math.random() * 40) + 1}`;
      const bookingData: Booking = {
        id: `bk-${Math.floor(1000 + Math.random() * 9000)}`,
        spotId: spot.id,
        spotName: spot.name,
        spotAddress: spot.address,
        vehicleNumber: vehicleNumber.toUpperCase().trim(),
        vehicleType,
        startTime: `${bookingDate}T${startTime}`,
        endTime: `${bookingDate}T${(parseInt(startTime.substring(0, 2)) + duration).toString().padStart(2, '0')}:00`,
        duration,
        totalPrice,
        status: 'active',
        bookingTime: new Date().toISOString(),
        slotNumber: randomSlotNum
      };

      setCreatedBooking(bookingData);
      onBookSpot(bookingData);
      setStage('booking_success');
    }, 1500);
  };

  // Mock comments based on type to give rich detail
  const mockReviews = [
    {
      author: 'Sameer K. (Sodan driver)',
      rating: 5,
      comment: 'Very easy to locate and highly cooperative caretaker. Safe gated compound in a cramped locality block!',
      date: '2 days ago'
    },
    {
      author: 'Priya S. (SUV owner)',
      rating: 4.5,
      comment: 'Saved me an hour looking for parking during Vallabh Baug peak hours. High-tech and simple process.',
      date: '1 week ago'
    }
  ];

  return (
    <>
      <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto" id="booking-modal-overlay">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-md border border-natural-border overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]" id="booking-modal-card">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-natural-border flex justify-between items-center bg-[#FAF9F5] flex-shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold text-natural-accent bg-natural-cream px-2 py-0.5 rounded-md border border-natural-border">
              {spot.area} • {spot.type}
            </span>
            <h2 className="text-lg font-bold text-natural-dark font-sans mt-1">{spot.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-natural-muted hover:text-natural-dark bg-natural-cream hover:bg-natural-border/30 transition-all border border-natural-border/40"
            id="close-booking-modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Stages View */}
        {stage === 'checking' && (
          <div className="py-20 text-center flex-1 space-y-4 text-natural-dark" id="checkout-loading">
            <div className="w-16 h-16 border-4 border-natural-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div className="space-y-1">
              <h3 className="font-bold text-natural-dark text-lg font-sans">Acquiring Digital Parking Bay...</h3>
              <p className="text-xs text-natural-muted max-w-sm mx-auto">Securing agreement with {spot.ownerName.split(' ')[0]} and validating security guidelines.</p>
            </div>
          </div>
        )}

        {stage === 'form' && (
          <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-natural-border/40" id="checkout-form-content text-natural-dark">
            
            {/* LEFT HALF: Spot Info & Reviews */}
            <div className="md:col-span-7 p-6 space-y-6 overflow-y-auto max-h-full">
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-natural-dark uppercase tracking-widest font-sans flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-natural-accent" /> Location Details
                </h3>
                <p className="text-sm font-bold text-natural-dark">{spot.address}</p>
                <div className="flex gap-4 items-center text-xs text-natural-muted pt-1">
                  <span>Caretaker / Administrator: <span className="font-bold text-natural-dark">{spot.ownerName}</span></span>
                  <span>•</span>
                  <span>Distance: <span className="font-bold text-natural-dark">{spot.distance} km</span></span>
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-natural-muted uppercase tracking-wider">Included Conveniences</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-natural-dark">
                  {spot.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-natural-olive/10 text-natural-olive flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety & Instructions */}
              <div className="p-4 bg-natural-cream/50 rounded-2xl border border-natural-border space-y-2">
                <h4 className="text-xs font-bold text-natural-dark flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-natural-accent" /> Host Guidelines & Policy
                </h4>
                <ul className="text-xs text-natural-muted space-y-1.5 list-disc pl-4 leading-relaxed font-medium">
                  <li>Show the ParkPilot Digital Pass to the gate security guard or supervisor upon entry.</li>
                  <li>Drive under 10 km/h within the society/mall premises.</li>
                  <li>Please execute parking strictly inside the designated slot number printed on your pass.</li>
                  <li>Overtime parking is charged flat ₹{spot.hourlyRate * 1.5}/hr automatically via billing update.</li>
                </ul>
              </div>

              {/* Review Ratings */}
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-natural-border pb-2">
                  <h4 className="text-xs font-bold text-natural-muted uppercase tracking-wider flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" /> Commuter Reviews ({spot.reviewsCount})
                  </h4>
                  <span className="flex items-center gap-0.5 text-xs text-amber-500 font-bold font-mono">
                    ★ {spot.rating} out of 5
                  </span>
                </div>

                <div className="space-y-3">
                  {mockReviews.map((rev, i) => (
                    <div key={i} className="bg-[#FAF9F5] p-3 rounded-xl border border-natural-border/50 space-y-1 text-natural-dark animate-none">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-natural-dark">{rev.author}</span>
                        <span className="text-natural-muted">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-400 text-[10px]">{'★'.repeat(Math.floor(rev.rating))}</div>
                      <p className="text-xs text-natural-muted italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT HALF: Live Calculating Booking Form */}
            <form onSubmit={handleReserveSubmit} className="md:col-span-5 p-6 bg-natural-cream/15 space-y-5 overflow-y-auto max-h-full">
              <h3 className="font-bold text-sm text-natural-dark uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-natural-accent" /> Configure Reservation
              </h3>

              {/* Vehicle Type Selector */}
              <div>
                <label className="block text-xs font-bold text-natural-muted uppercase mb-2">My Vehicle Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVehicleType('car')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      vehicleType === 'car'
                        ? 'border-natural-accent bg-natural-cream text-natural-accent font-bold shadow-xs'
                        : 'border-natural-border bg-white text-natural-muted'
                    }`}
                  >
                    <Car className="w-5 h-5 animate-none" />
                    <span className="text-xs">Four Wheeler</span>
                    <span className="text-[10px] font-mono text-natural-muted">Regular rate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVehicleType('bike')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      vehicleType === 'bike'
                        ? 'border-natural-accent bg-natural-cream text-natural-accent font-bold shadow-xs'
                        : 'border-natural-border bg-white text-natural-muted'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs bg-natural-cream">🏍️</div>
                    <span className="text-xs">Two Wheeler</span>
                    <span className="text-[10px] font-mono text-natural-olive font-bold">40% Off!</span>
                  </button>
                </div>
              </div>

              {/* License Plate */}
              <div>
                <label className="block text-xs font-bold text-natural-muted uppercase mb-1.5">Vehicle License Plate</label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-natural-border rounded-xl text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-natural-accent focus:outline-none text-natural-dark"
                  placeholder="e.g. MH-03-AX-8910"
                />
              </div>

              {/* Date & Start Hour */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-natural-muted uppercase mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-natural-accent" /> Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-natural-border rounded-xl text-xs font-bold focus:ring-2 focus:ring-natural-accent text-natural-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-natural-muted uppercase mb-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-natural-accent" /> Start Time
                  </label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-natural-border rounded-xl text-xs font-bold focus:ring-2 focus:ring-natural-accent text-natural-dark"
                  >
                    {Array.from({ length: 15 }, (_, i) => {
                      const hour = (7 + i).toString().padStart(2, '0');
                      return (
                        <option key={hour} value={`${hour}:00`}>
                          {hour === '12' ? '12:00 PM' : parseInt(hour) > 12 ? `${parseInt(hour) - 12}:00 PM` : `${hour}:00 AM`}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Duration slider */}
              <div>
                <div className="flex justify-between items-center text-xs text-natural-muted font-bold mb-1">
                  <span>DURATION OF STAY:</span>
                  <span className="text-natural-accent font-mono font-bold text-sm">{duration} Hours</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full accent-natural-accent h-1.5 bg-natural-border/30 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-natural-muted pt-0.5">
                  <span>1 Hour</span>
                  <span>6 Hours</span>
                  <span>12 Hours</span>
                </div>
              </div>

              {/* Cost Summary Breakdown */}
              <div className="bg-white p-4 rounded-2xl border border-natural-border space-y-2">
                <div className="flex justify-between text-xs text-natural-muted">
                  <span>Rate per hour ({vehicleType}):</span>
                  <span className="font-mono text-natural-dark font-bold">₹{effectiveRate}/hr</span>
                </div>
                <div className="flex justify-between text-xs text-natural-muted">
                  <span>Duration selected:</span>
                  <span className="font-mono text-natural-dark">x {duration} hours</span>
                </div>
                <div className="border-t border-natural-border/60 pt-2 flex justify-between items-center">
                  <span className="text-xs font-bold text-natural-dark">Total Prepay Amount:</span>
                  <span className="text-lg font-bold font-mono text-natural-dark">₹{totalPrice}</span>
                </div>
              </div>

              {/* Wallet verification check */}
              {isFundsInsufficient ? (
                <div className="p-4 bg-[#FAF9F5] rounded-2xl border border-natural-border space-y-3 font-sans" id="wallet-alarm-box">
                  <p className="text-[11px] text-natural-terracotta font-medium leading-relaxed">
                    ⚠️ <span className="font-bold">Insufficient Balance!</span> Your wallet has ₹{walletBalance}. You need ₹{totalPrice - walletBalance} more to book.
                  </p>
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-natural-muted">Quick Inline Top-Up:</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[150, 250, 500].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handleQuickTopUp(amt)}
                          className="py-1.5 px-2 bg-white hover:bg-natural-cream/30 border border-natural-border rounded-lg text-xs font-bold text-natural-dark transition-all font-mono"
                        >
                          +₹{amt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[10px] text-natural-muted font-mono justify-center">
                  <Coins className="w-3.5 h-3.5 text-natural-accent" />
                  <span>Wallet balance after booking: ₹{(walletBalance - totalPrice)}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isFundsInsufficient}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm text-white transition-all shadow-xs flex items-center justify-center gap-1.5 ${
                  isFundsInsufficient
                    ? 'bg-natural-border text-natural-muted cursor-not-allowed shadow-none'
                    : 'bg-natural-accent hover:bg-natural-accent-hover active:bg-natural-dark'
                }`}
                id="book-reserve-form-submit"
              >
                Confirm & Pay ₹{totalPrice}
              </button>
            </form>
          </div>
        )}

        {/* STAGE: Booking Success Digital Pass */}
        {stage === 'booking_success' && createdBooking && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center bg-[#FAF9F5] space-y-6" id="digital-pass-view">
            
            {/* Success Micro Alert */}
            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-full bg-natural-olive/10 text-natural-olive flex items-center justify-center mx-auto shadow-xs">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h3 className="font-bold text-[#2D332F] text-base font-sans">Rented Successfully!</h3>
              <p className="text-xs text-natural-muted">Your specific bay has been locked under your registration ID.</p>
            </div>

            {/* BOARDING PASS TICKET CARD */}
            <div className="bg-white rounded-2xl shadow-xs border border-natural-border max-w-sm w-full overflow-hidden flex flex-col md:max-w-md animate-in zoom-in-95 duration-200" id="pass-ticket">
              
              {/* Card top */}
              <div className="bg-natural-dark p-5 text-[#FAF9F5] flex justify-between items-center border-b border-dashed border-[#6B8E23]/25">
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase text-[#FAF9F5]/70 tracking-widest">PARKPILOT ACTIVE PASS</span>
                  <h4 className="text-sm font-bold tracking-tight">{createdBooking.id}</h4>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-[#FAF9F5]/50 block">Assigned Spot</span>
                  <span className="text-sm font-bold font-mono text-natural-olive bg-white/10 px-2 py-0.5 rounded border border-natural-border/20">{createdBooking.slotNumber}</span>
                </div>
              </div>

              {/* Card Mid Body */}
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-natural-muted font-bold uppercase tracking-wider block">Parking Venue</span>
                  <h5 className="font-bold text-natural-dark text-xs">{createdBooking.spotName}</h5>
                  <p className="text-[11px] text-natural-muted font-medium">{createdBooking.spotAddress}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-b border-natural-border py-3.5 text-natural-dark">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-semibold text-natural-muted uppercase tracking-wider block">Vehicle Registered</span>
                    <span className="text-xs font-mono font-bold text-natural-dark">{createdBooking.vehicleNumber}</span>
                    <span className="text-[9px] text-natural-muted capitalize block">Type: {createdBooking.vehicleType}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-semibold text-natural-muted uppercase tracking-wider block">Schedule Hours</span>
                    <span className="text-xs font-mono font-bold text-natural-dark">{createdBooking.startTime.split('T')[1]} - {createdBooking.endTime.split('T')[1]}</span>
                    <span className="text-[9px] text-natural-muted block">{createdBooking.startTime.split('T')[0]} ({createdBooking.duration} hrs)</span>
                  </div>
                </div>

                {/* Simulated QR Code via CSS vectors */}
                <div className="flex flex-col items-center justify-center p-3 bg-[#FAF9F5] rounded-xl border border-natural-border gap-2">
                  <div className="p-2 bg-white rounded-lg border border-natural-border">
                    <QrCode className="w-24 h-24 text-natural-dark" />
                  </div>
                  <span className="text-[9px] font-mono text-natural-muted">SCAN PASS AT PLOT GATEWAY</span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="bg-[#FAF9F5] p-4 border-t border-natural-border flex justify-between items-center text-xs">
                <div>
                  <span className="text-[10px] text-natural-muted font-bold block uppercase">Prepay Amount</span>
                  <span className="font-mono font-bold text-natural-dark text-sm">₹{createdBooking.totalPrice}</span>
                </div>
                
                {/* Fast Direction Clicker simulation */}
                <span className="inline-flex items-center gap-1 font-bold text-natural-accent hover:text-natural-accent-hover cursor-pointer leading-none">
                  <Compass className="w-4 h-4 animate-spin-slow" /> Start GPS
                </span>
              </div>
            </div>

            {/* Quick Actions success controls */}
            <div className="flex gap-2 max-w-sm w-full">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 text-sm font-semibold bg-natural-cream hover:bg-natural-border/30 text-natural-accent border border-natural-border rounded-xl transition-all"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
      </div>

      {/* RAZORPAY UPI QR CODE SIMULATION MODAL FOR INLINE TOP-UP */}
      {showUPIModal && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="inline-deposit-modal-overlay">
          <div className="bg-white rounded-3xl overflow-hidden max-w-sm w-full shadow-md border border-natural-border animate-in zoom-in-95 duration-150 text-natural-dark flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-natural-dark p-5 text-white flex justify-between items-center" id="inline-deposit-header">
              <div>
                <span className="text-[9px] font-mono font-bold text-[#FAF9F5]/70 tracking-widest block uppercase font-sans">RAZORPAY SECURED UPI PORTAL</span>
                <span className="font-bold text-sm text-[#FAF9F5]">Reference ID: PP-DEP-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
              <button
                onClick={() => {
                  if (!paymentProcessing) {
                    setShowUPIModal(false);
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
                <span className="text-[10px] text-natural-muted font-bold block uppercase tracking-wider">Amount to Deposit</span>
                <span className="text-3xl font-bold font-mono text-natural-dark">₹{upiAmount}</span>
                <p className="text-[11px] text-natural-muted mt-1 font-semibold leading-relaxed">Deposit demo funds into your secure ParkPilot rider account</p>
              </div>

              {/* Core QR Screen stage */}
              <div className="flex flex-col items-center justify-center p-5 bg-[#FAF9F5] rounded-2xl border border-natural-border/80 gap-3 relative overflow-hidden">
                {paymentProcessing ? (
                  <div className="py-6 flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-natural-accent border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-bold text-natural-dark">Invoking Bank Gateway...</span>
                    <span className="text-[9px] font-mono text-natural-muted uppercase">Negotiating sandbox secure credentials</span>
                  </div>
                ) : paymentSuccess ? (
                  <div className="py-6 flex flex-col items-center gap-2 animate-in zoom-in-95">
                    <div className="w-12 h-12 rounded-full bg-natural-olive/15 text-natural-olive flex items-center justify-center shadow-xs">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <span className="text-xs font-bold text-[#2D332F] mt-1">Deposit Succeeded!</span>
                    <span className="text-[9px] font-mono text-natural-olive font-bold">BALANCE RECHARGED SUCCESSFULLY</span>
                  </div>
                ) : (
                  <>
                    <div className="p-3 bg-white rounded-xl border border-natural-border shadow-xs relative">
                      <QrCode className="w-32 h-32 text-natural-dark" />
                      {/* Stylized QR Scanner line effect */}
                      <div className="absolute inset-x-3 h-[2px] bg-natural-accent animate-bounce top-1/2 opacity-60"></div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold tracking-wider">UPI Target: parkpilot@hdfcbank</span>
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold">Platform: Razorpay Secured Gateway</span>
                    </div>
                  </>
                )}
              </div>

              {/* Actions */}
              {!paymentSuccess && (
                <div className="space-y-2">
                  <button
                    onClick={handleSimulateDepositPayment}
                    disabled={paymentProcessing}
                    className="w-full py-3.5 bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 uppercase tracking-widest font-sans"
                  >
                    {paymentProcessing ? "Processing Credit..." : "Simulate UPI Success"}
                  </button>
                  <p className="text-[10px] text-natural-muted font-medium px-2 leading-normal">
                    This is an automated sandbox simulator for rider operations. Tap the button to verify instant wallet load via Razorpay UPI network.
                  </p>
                </div>
              )}
            </div>

            {/* Secure Footer */}
            <div className="bg-[#FAF9F5] p-4 border-t border-natural-border flex justify-between items-center text-[10px] text-natural-muted font-mono">
              <span className="flex items-center gap-1 font-bold">🔒 SECURE DEPOSIT</span>
              <span>RAZORPAY • UPI DESK • 256-BIT</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
