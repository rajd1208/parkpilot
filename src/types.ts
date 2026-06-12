export type ParkingType =
  | 'Residential'
  | 'Commercial'
  | 'Mall'
  | 'Hotel'
  | 'School/College'
  | 'Hospital'
  | 'Religious'
  | 'Vacant Plot';

export interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  area: 'Ghatkopar East' | 'Ghatkopar West';
  type: ParkingType;
  hourlyRate: number;
  totalSpaces: number;
  availableSpaces: number;
  distance: number; // in km
  lat: number; // x coordinate on our normalized 0-100 map grid
  lng: number; // y coordinate on our normalized 0-100 map grid
  ownerName: string;
  amenities: string[];
  rating: number;
  reviewsCount: number;
  isVerified?: boolean;
}

export interface Booking {
  id: string;
  spotId: string;
  spotName: string;
  spotAddress: string;
  vehicleNumber: string;
  vehicleType: 'car' | 'bike';
  startTime: string;
  endTime: string;
  duration: number; // hours
  totalPrice: number;
  status: 'active' | 'completed' | 'cancelled';
  bookingTime: string;
  slotNumber: string;
}

export interface FilterState {
  search: string;
  area: 'All' | 'Ghatkopar East' | 'Ghatkopar West';
  type: 'All' | ParkingType;
  maxPrice: number;
  minRating: number;
  onlyVerified: boolean;
}

export interface OwnerStats {
  totalEarnings: number;
  activeRentals: number;
  occupancyRate: number;
}
