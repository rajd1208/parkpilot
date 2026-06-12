import React, { useState } from 'react';
import {
  History,
  QrCode,
  Calendar,
  Clock,
  Car,
  Coins,
  Star,
  Trash2,
  CheckCircle,
  XCircle,
  HelpCircle,
  MapPin,
  ChevronRight,
  Smile,
  MessageSquare
} from 'lucide-react';
import { Booking } from '../types';

interface BookingHistoryProps {
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onAddReview: (spotId: string, rating: number, comment: string) => void;
}

export default function BookingHistory({ bookings, onCancelBooking, onAddReview }: BookingHistoryProps) {
  // Tabs: 'all' | 'active' | 'completed' | 'cancelled'
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');
  
  // Show active ticket modal state
  const [selectedPassBooking, setSelectedPassBooking] = useState<Booking | null>(null);

  // Review popup state
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Sorter
  const filteredBookings = bookings
    .filter((b) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'active') return b.status === 'active';
      if (activeTab === 'completed') return b.status === 'completed';
      if (activeTab === 'cancelled') return b.status === 'cancelled';
      return true;
    })
    .sort((a, b) => new Date(b.bookingTime).getTime() - new Date(a.bookingTime).getTime());

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;

    onAddReview(reviewBooking.spotId, reviewStars, reviewComment.trim() || 'Excellent clean spots!');
    
    // Reset
    setReviewStars(5);
    setReviewComment('');
    setReviewBooking(null);
  };

  const statusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-natural-accent bg-natural-cream border border-natural-border uppercase tracking-wide animate-pulse">
            <span className="w-1.5 h-1.5 bg-natural-accent rounded-full"></span>
            Active / Gated
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-natural-olive bg-natural-olive/10 border border-natural-border uppercase tracking-wide">
            <CheckCircle className="w-3.5 h-3.5 text-natural-olive" />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-natural-muted bg-natural-cream/30 border border-natural-border uppercase tracking-wide">
            <XCircle className="w-3.5 h-3.5 text-natural-muted" />
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-300 text-natural-dark" id="booking-history-root">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-natural-border pb-4">
        <div>
          <h1 className="text-xl font-bold text-natural-dark font-sans tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-natural-accent animate-spin-slow" />
            My Parking Bookings
          </h1>
          <p className="text-xs text-natural-muted">View gate-passes, print receipts, cancel bookings with instant refunds, and rate underutilized spaces.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-natural-border/30 p-1 rounded-xl text-xs font-bold" id="history-tabs">
          {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
            <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-3 py-1.5 rounded-lg transition-all capitalize ${
                 activeTab === tab ? 'bg-white text-natural-dark shadow-xs' : 'text-natural-muted hover:text-natural-dark'
               }`}
            >
              {tab === 'active' ? 'Active' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Display Container */}
      {filteredBookings.length === 0 ? (
        <div className="p-16 text-center bg-white border border-natural-border rounded-2xl shadow-xs" id="empty-history-fallback">
          <History className="w-12 h-12 text-natural-muted mx-auto mb-3" />
          <h3 className="font-bold text-sm text-natural-dark">No Reservations on File</h3>
          <p className="text-xs text-natural-muted max-w-xs mx-auto mt-1">There are no bookings matching your criteria in Ghatkopar East/West. Head over to the map to reserve a space.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="bookings-history-cards-grid">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all hover:shadow-xs ${
                b.status === 'active' ? 'border-l-4 border-l-natural-accent border-natural-border' : 'border-natural-border'
              }`}
            >
              
              {/* Top Row: Title & Badge */}
              <div className="flex justify-between items-start gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-natural-muted">ID: {b.id} • Allotted Slot: <span className="font-bold text-natural-dark">{b.slotNumber}</span></span>
                  <h3 className="font-bold text-sm text-natural-dark font-sans leading-tight">{b.spotName}</h3>
                  <p className="text-natural-muted text-[11px] flex items-center gap-0.5">
                    <MapPin className="w-3 h-3 text-natural-muted" />
                    {b.spotAddress}
                  </p>
                </div>
                {statusBadge(b.status)}
              </div>

              {/* Middle Row: Vehicle & Timing Details */}
              <div className="bg-[#FAF9F5] border border-natural-border/40 p-3 rounded-xl grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-natural-muted uppercase tracking-widest block">Registered Commuter</span>
                  <span className="font-mono font-bold text-natural-dark flex items-center gap-1">
                    <Car className="w-3.5 h-3.5 text-natural-accent" />
                    {b.vehicleNumber}
                  </span>
                  <span className="text-[9px] text-natural-muted capitalize">{b.vehicleType} vehicle</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-natural-muted uppercase tracking-widest block">Allocated Time</span>
                  <span className="font-mono font-bold text-natural-dark flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-natural-accent" />
                    {b.startTime.split('T')[1]} - {b.endTime.split('T')[1]}
                  </span>
                  <span className="text-[9px] text-natural-muted font-medium">{b.startTime.split('T')[0]} ({b.duration} hours)</span>
                </div>
              </div>

              {/* Bottom Row: Amount & Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-natural-border/30 text-xs">
                <div>
                  <span className="text-[9px] text-natural-muted font-bold block uppercase tracking-wider">Total Prepaid</span>
                  <span className="font-mono font-bold text-natural-dark flex items-center gap-0.5">
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    ₹{b.totalPrice}
                  </span>
                </div>

                {/* Conditional Actions */}
                <div className="flex items-center gap-2">
                  {b.status === 'active' && (
                    <>
                      {/* Cancel Spot with refund */}
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to cancel booking ${b.id}? You will receive a FULL refund of ₹${b.totalPrice} to your wallet.`)) {
                            onCancelBooking(b.id);
                          }
                        }}
                        className="py-1.5 px-3 bg-natural-terracotta/15 hover:bg-natural-terracotta/25 text-natural-terracotta rounded-lg font-bold transition-all flex items-center gap-1"
                        title="Cancel reservation & refund"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Cancel
                      </button>

                      {/* Display digital pass */}
                      <button
                        onClick={() => setSelectedPassBooking(b)}
                        className="py-1.5 px-3 bg-natural-accent hover:bg-natural-accent-hover text-white rounded-lg font-bold transition-all flex items-center gap-1 shadow-sm"
                      >
                        <QrCode className="w-3.5 h-3.5" /> View Pass
                      </button>
                    </>
                  )}

                  {b.status === 'completed' && (
                    <button
                      onClick={() => setReviewBooking(b)}
                      className="py-1.5 px-3 bg-natural-cream hover:bg-natural-border/30 border border-natural-border text-natural-accent font-bold rounded-lg transition-all flex items-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" /> Rate Space
                    </button>
                  )}

                  {b.status === 'cancelled' && (
                    <span className="text-natural-muted italic text-[11px]">No active actions</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TICKET PASS POPUP MODAL */}
      {selectedPassBooking && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl overflow-hidden max-w-sm w-full shadow-md border border-natural-border animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-natural-dark p-4 text-white flex justify-between items-center">
              <div>
                <span className="text-[9px] font-mono font-bold text-[#FAF9F5]/70 tracking-widest block uppercase">PARKPILOT COMMUTER PASS</span>
                <span className="font-bold text-sm text-[#FAF9F5]">{selectedPassBooking.id}</span>
              </div>
              <button
                onClick={() => setSelectedPassBooking(null)}
                className="p-1 rounded-full text-natural-muted hover:text-white hover:bg-natural-cream/10 transition-all"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Ticket body */}
            <div className="p-5 space-y-4">
              <div className="space-y-0.5">
                <span className="text-[10px] text-natural-muted font-bold block uppercase tracking-wider">Parking Spot</span>
                <h4 className="font-bold text-natural-dark text-xs">{selectedPassBooking.spotName}</h4>
                <p className="text-natural-muted text-xs mt-0.5">{selectedPassBooking.spotAddress}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-natural-border py-3.5 text-xs text-natural-dark">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-natural-muted uppercase tracking-widest block">Licensed Cab</span>
                  <span className="font-mono font-bold text-natural-dark">{selectedPassBooking.vehicleNumber}</span>
                  <span className="text-[9px] text-natural-muted capitalize font-medium">{selectedPassBooking.vehicleType}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-natural-muted uppercase tracking-widest block">Assigned Bay</span>
                  <span className="font-mono font-bold text-natural-olive text-sm bg-natural-olive/10 border border-natural-border px-2 py-0.5 rounded">{selectedPassBooking.slotNumber}</span>
                </div>
              </div>

              {/* QR display screen */}
              <div className="flex flex-col items-center justify-center p-3 bg-[#FAF9F5] rounded-2xl border border-natural-border gap-2">
                <div className="p-2 bg-white rounded-lg border border-natural-border">
                  <QrCode className="w-24 h-24 text-natural-dark" />
                </div>
                <span className="text-[9px] font-mono text-natural-muted">PRESENT QR TO GATE SECURITY</span>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-natural-cream p-4 border-t border-natural-border flex justify-between items-center text-xs">
              <div>
                <span className="text-[9px] text-natural-muted font-bold block uppercase">Fare Paid</span>
                <span className="font-mono font-bold text-natural-dark text-sm">₹{selectedPassBooking.totalPrice}</span>
              </div>
              <button
                onClick={() => setSelectedPassBooking(null)}
                className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-natural-accent hover:bg-natural-accent-hover"
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAR RATING SUBMISSION POPUP */}
      {reviewBooking && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-md border border-natural-border text-natural-dark">
            <h3 className="text-base font-bold text-natural-dark font-sans mb-1">Rate Parking Space</h3>
            <p className="text-xs text-natural-muted mb-4">Share feedback on <span className="font-bold text-natural-dark">{reviewBooking.spotName}</span> to enrich the Ghatkopar commuter community.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Stars selection */}
              <div>
                <label className="block text-xs font-bold text-natural-muted uppercase mb-2">My Rating Score</label>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setReviewStars(starVal)}
                      className="p-1 hover:scale-110 transition-all"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          reviewStars >= starVal
                            ? 'fill-amber-400 stroke-amber-500 text-amber-500'
                            : 'text-natural-border hover:text-natural-accent'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Text comment */}
              <div>
                <label className="block text-xs font-bold text-natural-muted uppercase mb-1.5">Feedback Note</label>
                <textarea
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F5] border border-natural-border rounded-xl focus:outline-none focus:ring-2 focus:ring-natural-accent cursor-text focus:bg-white text-natural-dark font-medium"
                  rows={3}
                  maxLength={150}
                  required
                  placeholder="e.g. Clean driveway, guard helped me align, inside a highly cooperative housing society."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="flex-1 py-2 text-xs font-bold text-natural-muted bg-natural-cream/60 hover:bg-natural-cream border border-natural-border rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-natural-accent hover:bg-natural-accent-hover rounded-xl shadow-xs"
                >
                  Submit review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
