import { Listing, Booking, Review, User } from "./data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// --- Generic fetch helper ---
async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const errorBody = await res.text().catch(() => "Unknown error");
    throw new Error(`API Error ${res.status}: ${errorBody}`);
  }
  return res.json();
}

// =============================================================
// Data Transformers: Backend snake_case → Frontend camelCase
// =============================================================

/* eslint-disable @typescript-eslint/no-explicit-any */

export function transformListing(b: any): Listing {
  const host = b.host || {};
  return {
    id: b.id,
    title: b.title || "",
    location: `${b.city || ""}, ${b.country || ""}`,
    city: b.city || "",
    country: b.country || "",
    type: b.property_type || "Entire home",
    price: b.price_per_night || 0,
    currency: "₹",
    rating: b.rating || 5.0,
    reviewCount: b.reviews_count || 0,
    images: b.images || [],
    description: b.description || "",
    amenities: b.amenities || [],
    maxGuests: b.max_guests || 1,
    bedrooms: b.bedrooms || 1,
    bathrooms: b.baths || 1,
    beds: b.beds || 1,
    hostId: b.host_id || "",
    hostName: host.name || "",
    hostAvatar: host.avatar_url || "",
    hostSince: (host.joined_date || "").replace("Joined ", ""),
    isSuperhost: host.is_superhost || false,
    isGuestFavorite: (b.rating || 0) >= 4.9,
    category: b.category || "",
    coordinates: { lat: b.latitude || 0, lng: b.longitude || 0 },
    bookedDates: [],
  };
}

export function transformBooking(b: any): Booking {
  return {
    id: b.id,
    listingId: b.listing_id,
    userId: b.guest_id,
    checkIn: b.check_in,
    checkOut: b.check_out,
    guests: b.guests_count || 1,
    totalPrice: b.total_price || 0,
    status: b.status || "confirmed",
    createdAt: b.created_at || new Date().toISOString(),
  };
}

export function transformBookingWithListing(b: any): Booking & { listing?: Listing } {
  const booking = transformBooking(b);
  return {
    ...booking,
    listing: b.listing ? transformListing(b.listing) : undefined,
  };
}

export function transformReview(r: any): Review {
  return {
    id: r.id,
    listingId: r.listing_id,
    userId: r.user_id || "",
    userName: r.author_name || "",
    userAvatar: r.author_avatar || "",
    rating: r.rating || 5,
    comment: r.comment || "",
    date: r.date || "",
  };
}

export function transformUser(u: any): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar_url || "",
    isHost: u.role === "host",
    joinedYear: parseInt((u.joined_date || "2024").replace(/\D/g, "")) || 2024,
  };
}

/* eslint-enable @typescript-eslint/no-explicit-any */

// =============================================================
// API Functions
// =============================================================

// --- Listings ---
export async function fetchListings(params?: {
  category?: string;
  location?: string;
  guests?: number;
  min_price?: number;
  max_price?: number;
  property_type?: string;
  host_id?: string;
  skip?: number;
  limit?: number;
}): Promise<Listing[]> {
  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
  }
  const query = searchParams.toString();
  const data = await apiFetch<any[]>(`/api/listings${query ? `?${query}` : ""}`);
  return data.map(transformListing);
}

export async function fetchListing(id: string): Promise<Listing> {
  const data = await apiFetch<any>(`/api/listings/${id}`);
  return transformListing(data);
}

export async function fetchHostListings(hostId: string): Promise<Listing[]> {
  const data = await apiFetch<any[]>(`/api/listings?host_id=${hostId}`);
  return data.map(transformListing);
}

export async function createListingAPI(listing: {
  title: string;
  location?: string;
  city: string;
  country: string;
  type: string;
  price: number;
  currency?: string;
  images: string[];
  description: string;
  amenities: string[];
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  beds: number;
  category: string;
  hostId: string;
  lat?: number;
  lng?: number;
}): Promise<Listing> {
  const data = await apiFetch<any>(`/api/listings?host_id=${listing.hostId}`, {
    method: "POST",
    body: JSON.stringify({
      title: listing.title,
      description: listing.description,
      category: listing.category,
      property_type: listing.type,
      city: listing.city,
      country: listing.country,
      latitude: listing.lat || 20.5937,
      longitude: listing.lng || 78.9629,
      price_per_night: listing.price,
      cleaning_fee: Math.round(listing.price * 0.15),
      service_fee: Math.round(listing.price * 0.1),
      max_guests: listing.maxGuests,
      bedrooms: listing.bedrooms,
      beds: listing.beds,
      baths: listing.bathrooms,
      images: listing.images,
      amenities: listing.amenities,
    }),
  });
  return transformListing(data);
}

export async function updateListingAPI(
  id: string,
  updates: Record<string, unknown>
): Promise<Listing> {
  // Map frontend field names to backend field names
  const mapped: Record<string, unknown> = {};
  const fieldMap: Record<string, string> = {
    price: "price_per_night",
    type: "property_type",
    bathrooms: "baths",
    maxGuests: "max_guests",
  };
  for (const [key, value] of Object.entries(updates)) {
    if (key === "location") continue;
    mapped[fieldMap[key] || key] = value;
  }
  const data = await apiFetch<any>(`/api/listings/${id}`, {
    method: "PUT",
    body: JSON.stringify(mapped),
  });
  return transformListing(data);
}

export async function deleteListingAPI(id: string): Promise<void> {
  await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
}

// --- Bookings ---
export async function fetchHostBookings(hostId: string): Promise<(Booking & { listing?: Listing })[]> {
  const data = await apiFetch<any[]>(`/api/bookings/host/${hostId}`);
  return data.map(transformBookingWithListing);
}

export async function fetchUserBookings(userId: string): Promise<(Booking & { listing?: Listing })[]> {
  const data = await apiFetch<any[]>(`/api/bookings/my-trips?guest_id=${userId}`);
  return data.map(transformBookingWithListing);
}

export async function createBookingAPI(booking: {
  listingId: string;
  userId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice?: number;
  status?: string;
  createdAt?: string;
}): Promise<Booking> {
  const data = await apiFetch<any>("/api/bookings", {
    method: "POST",
    body: JSON.stringify({
      listing_id: booking.listingId,
      guest_id: booking.userId,
      check_in: booking.checkIn,
      check_out: booking.checkOut,
      guests_count: booking.guests,
    }),
  });
  return transformBooking(data);
}

export async function cancelBookingAPI(bookingId: string): Promise<Booking> {
  const data = await apiFetch<any>(`/api/bookings/${bookingId}/cancel`, { method: "PATCH" });
  return transformBooking(data);
}

export async function fetchBookedDates(listingId: string): Promise<{ check_in: string; check_out: string }[]> {
  return apiFetch<{ check_in: string; check_out: string }[]>(`/api/bookings/${listingId}/dates`);
}

// --- Reviews ---
export async function fetchReviews(listingId: string): Promise<Review[]> {
  const data = await apiFetch<any[]>(`/api/reviews/${listingId}`);
  return data.map(transformReview);
}

export async function createReviewAPI(review: {
  listingId: string;
  userId: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const data = await apiFetch<any>("/api/reviews", {
    method: "POST",
    body: JSON.stringify({
      listing_id: review.listingId,
      user_id: review.userId,
      rating: review.rating,
      comment: review.comment,
    }),
  });
  return transformReview(data);
}

// --- Auth ---
export async function loginAPI(email: string, password: string): Promise<User> {
  const data = await apiFetch<any>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return transformUser(data);
}

export async function fetchAllUsers(): Promise<User[]> {
  const data = await apiFetch<any[]>("/api/auth/users");
  return data.map(transformUser);
}

// --- Wishlists ---
export async function fetchWishlists(userId: string): Promise<string[]> {
  const data = await apiFetch<any[]>(`/api/wishlists/${userId}`);
  return data.map((w: any) => w.listing_id);
}

export async function toggleWishlistAPI(
  userId: string,
  listingId: string
): Promise<{ added: boolean }> {
  const data = await apiFetch<{ status: string }>(
    `/api/wishlists/toggle?user_id=${encodeURIComponent(userId)}&listing_id=${encodeURIComponent(listingId)}`,
    { method: "POST" }
  );
  return { added: data.status === "added" };
}
