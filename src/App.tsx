import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import ParkingMap from './components/ParkingMap';
import SpotDetailModal from './components/SpotDetailModal';
import OwnerDashboard from './components/OwnerDashboard';
import BookingHistory from './components/BookingHistory';
import { INITIAL_PARKING_LOCATIONS, INITIAL_BOOKINGS } from './mockData';
import { ParkingLocation, Booking, ParkingType } from './types';

export default function App() {
  // 1. Navigation state
  const [currentTab, setCurrentTab] = useState<string>('home');

  // 2. Global simulation states with localStorage fallback
  const [locations, setLocations] = useState<ParkingLocation[]>(() => {
    const saved = localStorage.getItem('parkpilot_locations');
    return saved ? JSON.parse(saved) : INITIAL_PARKING_LOCATIONS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('parkpilot_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [walletBalance, setWalletBalance] = useState<number>(() => {
    const saved = localStorage.getItem('parkpilot_wallet');
    return saved ? parseFloat(saved) : 1500; // starting demo credit
  });

  // 3. Drill-down details & contextual switches filter
  const [selectedSpotForBooking, setSelectedSpotForBooking] = useState<ParkingLocation | null>(null);
  const [initialFilterType, setInitialFilterType] = useState<'All' | ParkingType>('All');
  const [initialSearch, setInitialSearch] = useState<string>('');

  // Save changes to localstorage to permit persistent interactions
  useEffect(() => {
    localStorage.setItem('parkpilot_locations', JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem('parkpilot_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('parkpilot_wallet', walletBalance.toString());
  }, [walletBalance]);

  // 4. State Modification Handlers
  const handleBookSpot = (newBookingData: Omit<Booking, 'id' | 'bookingTime' | 'slotNumber' | 'status'> & { id: string; bookingTime: string; slotNumber: string; status: Booking['status'] }) => {
    // Subtract from mock wallet
    setWalletBalance((prev) => prev - newBookingData.totalPrice);
    
    // Add to bookings list
    setBookings((prev) => [newBookingData, ...prev]);

    // Decrement available spaces on-the-fly for that venue
    setLocations((prevLocations) =>
      prevLocations.map((loc) => {
        if (loc.id === newBookingData.spotId) {
          return {
            ...loc,
            availableSpaces: Math.max(0, loc.availableSpaces - 1)
          };
        }
        return loc;
      })
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return;

    // Refund target paid amount to wallet balance
    setWalletBalance((prev) => prev + targetBooking.totalPrice);

    // Swap status to cancelled in state list
    setBookings((prevBookings) =>
      prevBookings.map((b) => {
        if (b.id === bookingId) {
          return { ...b, status: 'cancelled' };
        }
        return b;
      })
    );

    // Increment available spaces back on map listings
    setLocations((prevLocations) =>
      prevLocations.map((loc) => {
        if (loc.id === targetBooking.spotId) {
          return {
            ...loc,
            availableSpaces: Math.min(loc.totalSpaces, loc.availableSpaces + 1)
          };
        }
        return loc;
      })
    );
  };

  const handleTopUp = (amount: number) => {
    setWalletBalance((prev) => prev + amount);
  };

  // Property Owner status toggle
  const handleToggleStatus = (spotId: string) => {
    setLocations((prev) =>
      prev.map((loc) => {
        if (loc.id === spotId) {
          // Toggle between full and empty
          const isCurrentlyFull = loc.availableSpaces === 0;
          return {
            ...loc,
            availableSpaces: isCurrentlyFull ? loc.totalSpaces : 0
          };
        }
        return loc;
      })
    );
  };

  const handleAddLocation = (newLoc: ParkingLocation) => {
    setLocations((prev) => [newLoc, ...prev]);
  };

  // Add review to a spot
  const handleAddReview = (spotId: string, rating: number, comment: string) => {
    setLocations((prev) =>
      prev.map((loc) => {
        if (loc.id === spotId) {
          const currentCount = loc.reviewsCount;
          const currentRating = loc.rating;
          const updatedRating = Math.round((((currentRating * currentCount) + rating) / (currentCount + 1)) * 10) / 10;
          return {
            ...loc,
            rating: updatedRating,
            reviewsCount: currentCount + 1
          };
        }
        return loc;
      })
    );
  };

  // Navigation click helpers
  const handleNavigateToCategory = (category: 'All' | ParkingType) => {
    setInitialFilterType(category);
    setInitialSearch('');
    setCurrentTab('map');
  };

  const handleNavigateWithSearch = (searchQuery: string) => {
    setInitialSearch(searchQuery);
    setInitialFilterType('All');
    setCurrentTab('map');
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-dark flex flex-col font-sans" id="parkpilot-app">
      {/* Universal header navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setSelectedSpotForBooking(null);
          setCurrentTab(tab);
        }}
        walletBalance={walletBalance}
        onTopUp={handleTopUp}
      />

      {/* Primary content area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-6">
        {currentTab === 'home' && (
          <HomeView
            setCurrentTab={setCurrentTab}
            setInitialFilterType={handleNavigateToCategory}
            setInitialSearch={handleNavigateWithSearch}
            locationsCount={locations.length}
          />
        )}

        {currentTab === 'map' && (
          <ParkingMap
            locations={locations}
            onSelectSpot={(spot) => setSelectedSpotForBooking(spot)}
            initialFilterType={initialFilterType}
            initialSearch={initialSearch}
          />
        )}

        {currentTab === 'owner' && (
          <OwnerDashboard
            locations={locations}
            bookings={bookings}
            onAddLocation={handleAddLocation}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {currentTab === 'history' && (
          <BookingHistory
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onAddReview={handleAddReview}
          />
        )}
      </main>

      {/* Spot Detail & Reservation Modal Overlays */}
      {selectedSpotForBooking && (
        <SpotDetailModal
          spot={selectedSpotForBooking}
          walletBalance={walletBalance}
          onClose={() => setSelectedSpotForBooking(null)}
          onBookSpot={handleBookSpot}
          onTopUp={handleTopUp}
        />
      )}

      {/* Natural Tones Footer */}
      <footer className="h-8 px-6 bg-natural-dark text-[10px] text-natural-cream flex items-center justify-between uppercase tracking-widest font-mono flex-shrink-0" id="parkpilot-footer">
        <div>ParkPilot MVP • Beta 1.0</div>
        <div className="hidden sm:block">Real-time Data Feed: Live</div>
        <div>System Status: Live</div>
      </footer>
    </div>
  );
}

