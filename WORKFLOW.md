# Airbnb Clone — Application Workflow Documentation

This document describes the end-to-end user workflows, data flow architecture, and the interaction between frontend and backend systems.

---

## Table of Contents

1. [System Architecture & Data Flow](#system-architecture--data-flow)
2. [User Workflow: Guest](#user-workflow-guest)
3. [User Workflow: Host](#user-workflow-host)
4. [API Request/Response Flow](#api-requestresponse-flow)
5. [Database Interaction Flow](#database-interaction-flow)
6. [Key Design Decisions](#key-design-decisions)

---

## System Architecture & Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER (Browser)                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FRONTEND (Next.js 16)                         │
│                   http://localhost:3000                          │
│                                                                 │
│  ┌───────────┐   ┌──────────┐   ┌───────────┐   ┌───────────┐  │
│  │  App      │   │Components│   │  lib/     │   │  lib/     │  │
│  │  Router   │──▶│ (UI)     │──▶│  api.ts   │──▶│  store.ts │  │
│  │  Pages    │   │          │   │ (HTTP)    │   │ (local)   │  │
│  └───────────┘   └──────────┘   └─────┬─────┘   └───────────┘  │
│                                       │                         │
└───────────────────────────────────────┼─────────────────────────┘
                                        │  HTTP (JSON)
                                        │  snake_case ↔ camelCase
                                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (FastAPI)                             │
│                    http://localhost:8000                         │
│                                                                 │
│  ┌───────────┐   ┌──────────┐   ┌───────────┐   ┌───────────┐  │
│  │  Routers  │──▶│ Schemas  │──▶│  Models   │──▶│ Database  │  │
│  │ (endpoints│   │(Pydantic)│   │(SQLAlchemy│   │ (SQLite)  │  │
│  │  layer)   │   │validation│   │  ORM)     │   │ airbnb.db │  │
│  └───────────┘   └──────────┘   └───────────┘   └───────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Data Transformation Layer

The frontend `api.ts` module acts as a **translation layer** between the backend's `snake_case` Python conventions and the frontend's `camelCase` TypeScript conventions:

| Backend (Python) | Frontend (TypeScript) |
|---|---|
| `price_per_night` | `price` |
| `property_type` | `type` |
| `max_guests` | `maxGuests` |
| `reviews_count` | `reviewCount` |
| `check_in` / `check_out` | `checkIn` / `checkOut` |
| `guest_id` | `userId` |
| `avatar_url` | `avatar` |

---

## User Workflow: Guest

### 1. Landing Page → Browse

```
User opens http://localhost:3000
     │
     ▼
┌─────────────────────────┐
│     Landing Page         │
│  ┌─ Tab: Homes ────────┐│     Frontend renders static
│  │  Tab: Experiences    ││     content sections with
│  │  Tab: Services       ││     horizontally scrollable
│  └──────────────────────┘│     property cards
│                          │
│  ┌─ Search Bar ─────────┐│
│  │ Where │ Check-in │    ││
│  │ Check-out │ Who │ 🔍  ││
│  └──────────────────────┘│
└──────────┬───────────────┘
           │ Click "Search"
           ▼
┌─────────────────────────┐
│     /homes               │     GET /api/listings
│                          │     → Fetches all listings
│  Category bar (icons)    │     → Client-side filters:
│  Filter modal            │       category, price, type
│  Listing cards grid      │     → Pagination (12/page)
│  Pagination controls     │
└──────────┬───────────────┘
           │ Click a card
           ▼
┌─────────────────────────┐
│  /listings/{id}          │     GET /api/listings/{id}
│                          │     GET /api/reviews/{id}
│  Photo gallery           │     GET /api/wishlists/{userId}
│  Description + Amenities │
│  Host info               │
│  Booking card (right)    │
│  Reviews section         │
└──────────────────────────┘
```

### 2. Booking Flow

```
User selects dates on listing detail page
     │
     ▼
┌─────────────────────────┐
│  BookingCard Component   │     GET /api/bookings/{id}/dates
│                          │     → Fetches already-booked dates
│  Check-in calendar       │     → Disables those dates in UI
│  Check-out calendar      │
│  Guest selector          │
│  Price breakdown:        │
│    ₹X × N nights         │
│    + Cleaning fee        │
│    + Service fee         │
│    = Total               │
│                          │
│  [Reserve] button        │
└──────────┬───────────────┘
           │ Not logged in?
           ▼
┌─────────────────────────┐
│  Auth Modal              │     POST /api/auth/login
│  Email + Password        │     → Returns user object
│  [Login]                 │     → Stores in localStorage
└──────────┬───────────────┘
           │ Logged in → Reserve
           ▼
┌─────────────────────────┐
│  POST /api/bookings      │     Backend validates:
│                          │     1. Listing exists
│  Body:                   │     2. No overlapping dates
│    listing_id            │     3. Computes pricing
│    guest_id              │
│    check_in/out          │     On success: creates booking
│    guests_count          │     On overlap: returns 400 error
└──────────┬───────────────┘
           │ Success
           ▼
┌─────────────────────────┐
│  /booking-confirmation   │     Displays confirmation with
│                          │     booking ID, dates, total
│  ✅ "Booking Confirmed!" │
│  Booking details         │
│  [View My Trips]         │
└──────────────────────────┘
```

### 3. My Trips

```
User navigates to /trips
     │
     ▼
┌─────────────────────────┐
│  /trips                  │     GET /api/bookings/my-trips
│                          │       ?guest_id={userId}
│  Tabs:                   │
│  ┌─────────┬────────┬───┐│     Returns bookings with
│  │Upcoming │ Past   │Can││     nested listing objects
│  └─────────┴────────┴───┘│
│                          │
│  Booking cards with:     │
│    Listing image + title │
│    Dates + total price   │
│    [Cancel] button       │     PATCH /api/bookings/{id}/cancel
│    [Leave Review] button │     POST /api/reviews
└──────────────────────────┘
```

### 4. Wishlists

```
User clicks ❤️ on any listing card
     │
     ▼
POST /api/wishlists/toggle       Toggle in database
  ?user_id=X&listing_id=Y       Returns: {status: "added"|"removed"}
     │
     ▼
Heart icon turns red/outline     Immediate UI feedback
     │
     ▼
User navigates to /wishlists
     │
     ▼
┌─────────────────────────┐
│  /wishlists               │     GET /api/wishlists/{userId}
│                          │     → Returns list of listing_ids
│  Grid of saved listings  │     → Fetches each listing detail
│  [Remove] button         │
└──────────────────────────┘
```

---

## User Workflow: Host

### 1. Host Dashboard

```
Host logs in (priya@example.com)
     │
     ▼
┌─────────────────────────┐
│  /host/dashboard         │     GET /api/listings?host_id=X
│                          │     GET /api/bookings/host/X
│  Metrics:                │
│    Total Revenue         │     Computed from booking data
│    Total Bookings        │
│    Occupancy Rate        │
│                          │
│  My Listings (cards)     │
│    [Edit] [Delete]       │
│                          │
│  Guest Bookings table    │
│    Name, Dates, Status   │
│                          │
│  [+ Create New Listing]  │
└──────────────────────────┘
```

### 2. Create Listing

```
Host clicks "Create New Listing"
     │
     ▼
┌─────────────────────────┐
│  /host/create             │     Multi-step form:
│                          │
│  Step 1: Basic Info      │     Title, Description, Category
│  Step 2: Location        │     City, Country
│  Step 3: Details         │     Property type, Bedrooms,
│                          │     Beds, Baths, Max guests
│  Step 4: Pricing         │     Price per night
│  Step 5: Photos          │     Image URLs
│  Step 6: Amenities       │     Checkbox grid
│                          │
│  [Create Listing]        │     POST /api/listings?host_id=X
└──────────┬───────────────┘
           │ Success
           ▼
Redirect to /host/dashboard      New listing visible immediately
```

### 3. Edit / Delete Listing

```
Edit:   Host clicks [Edit] → /host/edit/{id}
        Pre-filled form → PUT /api/listings/{id}

Delete: Host clicks [Delete] → Confirmation dialog
        DELETE /api/listings/{id}
        → Cascades: removes related bookings, reviews, images
```

---

## API Request/Response Flow

### Example: Creating a Booking

**Frontend sends:**
```json
POST /api/bookings
{
  "listing_id": "1",
  "guest_id": "alex",
  "check_in": "2025-12-20",
  "check_out": "2025-12-25",
  "guests_count": 2
}
```

**Backend processing:**
1. Validates request body with `BookingCreate` Pydantic schema
2. Looks up listing to get pricing (`price_per_night`, `cleaning_fee`, `service_fee`)
3. Queries existing bookings for date overlap: `check_in < new_check_out AND check_out > new_check_in`
4. If overlap found → returns `400 Bad Request`
5. Computes: `total_nights`, `total_price = (price × nights) + cleaning + service`
6. Inserts booking record into SQLite
7. Returns full booking object

**Backend responds:**
```json
{
  "id": "booking_12345",
  "listing_id": "1",
  "guest_id": "alex",
  "check_in": "2025-12-20",
  "check_out": "2025-12-25",
  "guests_count": 2,
  "nightly_price": 4600.0,
  "total_nights": 5,
  "cleaning_fee": 900.0,
  "service_fee": 550.0,
  "total_price": 24450.0,
  "status": "confirmed",
  "listing": { ... }
}
```

**Frontend transforms:**
- `listing_id` → `listingId`
- `guest_id` → `userId`
- `check_in` → `checkIn`
- `total_price` → `totalPrice`
- Redirects to `/booking-confirmation?id=booking_12345`

---

## Database Interaction Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Request    │     │   Pydantic   │     │  SQLAlchemy   │
│   (JSON)     │────▶│  Validation  │────▶│  ORM Query    │
│              │     │  (schemas.py)│     │  (models.py)  │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                                                  ▼
                                          ┌──────────────┐
                                          │   SQLite      │
                                          │  (airbnb.db)  │
                                          └──────┬───────┘
                                                  │
                                                  ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Response   │◀────│   Pydantic   │◀────│  ORM Result   │
│   (JSON)     │     │  Serializer  │     │  (model obj)  │
└──────────────┘     └──────────────┘     └──────────────┘
```

### Seeded Data

The database is pre-populated with realistic sample data:

| Entity | Count | Examples |
|---|---|---|
| Users | 4 | 2 guests (Alex, Sarah), 2 hosts (Priya, Rahul) |
| Listings | 10 | Properties across Goa, Mumbai, Bengaluru, Munnar, Coorg, etc. |
| Bookings | 6+ | Mix of confirmed and past bookings |
| Reviews | 10+ | Diverse ratings and comments |

---

## Key Design Decisions

### 1. Data Transformation Layer (`api.ts`)
Rather than scattering data mapping logic across components, a centralised `api.ts` module handles all backend communication and data transformation. This ensures:
- Components never touch `snake_case` fields
- A single place to update if the backend schema changes
- Clean separation of concerns

### 2. Date Overlap Validation (Backend-Enforced)
Booking date validation is performed **server-side** to prevent race conditions. The query checks:
```sql
SELECT * FROM bookings
WHERE listing_id = ? AND status != 'cancelled'
  AND check_in < ? AND check_out > ?
```
The frontend also pre-fetches booked dates (`GET /api/bookings/{id}/dates`) to grey them out in the calendar, providing instant visual feedback.

### 3. Cascading Deletes
When a listing is deleted, SQLAlchemy's `cascade="all, delete-orphan"` automatically removes:
- All associated `listing_images`
- All associated `bookings`
- All associated `reviews`

### 4. Client-Side Filtering + Server-Side Data
Listings are fetched from the backend once, then filtered client-side by category, price range, and property type. This provides instant filter feedback without additional API calls.

### 5. Simplified Authentication
Authentication uses a straightforward email+password check against the database. The user object is stored in `localStorage` for session persistence. This is intentionally simplified per the assignment guidelines — "real user authentication may be simplified/mocked."

---

## How to Test

### Quick Smoke Test
1. Start both servers (see Setup Instructions in README.md)
2. Open http://localhost:3000
3. Browse listings on the home page
4. Click into a listing → select dates → book
5. Log in as `alex@example.com` / `password123`
6. View your booking on the Trips page
7. Log in as `priya@example.com` to access the Host Dashboard
8. Create, edit, or delete a listing

### API Testing
The FastAPI backend provides interactive API docs at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
