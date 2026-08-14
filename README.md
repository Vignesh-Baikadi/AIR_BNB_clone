# 🏠 Airbnb Clone — Full Stack Web Application

A perfect, fully functional clone of the Airbnb web application built with **Next.js 16 (TypeScript)** on the frontend and **Python FastAPI** on the backend, persisting all data to a **SQLite** database.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript |
| **Backend** | Python 3.13, FastAPI, SQLAlchemy ORM |
| **Database** | SQLite (via SQLAlchemy) |
| **Styling** | Tailwind CSS 4 + Vanilla CSS |
| **Icons** | Lucide React |
| **Notifications** | React Hot Toast |

---

## 🌐 Live Demo & Deployment

The application is deployed and live!

- **Live Frontend (Vercel)**: [https://frontend-moi1thbnr-vigneshs-projects-ee589416.vercel.app](https://frontend-moi1thbnr-vigneshs-projects-ee589416.vercel.app)
- **Live Backend (Render)**: [https://airbnb-clone-api-q5ha.onrender.com](https://airbnb-clone-api-q5ha.onrender.com)
- **API Documentation (Swagger UI)**: [https://airbnb-clone-api-q5ha.onrender.com/docs](https://airbnb-clone-api-q5ha.onrender.com/docs)

### Deployment Architecture
- **Frontend**: Deployed on **Vercel** for optimal Next.js performance and global edge caching. The `NEXT_PUBLIC_API_URL` environment variable is securely configured to point to the live Render backend.
- **Backend**: Deployed as a web service on **Render's Free Tier**. A custom `render.yaml` Blueprint is used at the repository root to automatically install dependencies, seed the SQLite database, and launch the Uvicorn server on every push to the `master` branch.
*(Note: Because the backend is on a free tier, it sleeps after 15 minutes of inactivity. The first request after a sleep period may take ~30-50 seconds to wake up.)*

---

## 📁 Architecture Overview

```
AIR BNB/
├── frontend/                  # Next.js 16 application (port 3000)
│   ├── src/
│   │   ├── app/               # App Router pages
│   │   │   ├── page.tsx                  # Landing page (Homes/Experiences/Services tabs)
│   │   │   ├── homes/page.tsx            # Browse all listings with filters & pagination
│   │   │   ├── listings/[id]/page.tsx    # Individual listing detail page
│   │   │   ├── booking-confirmation/     # Post-booking confirmation page
│   │   │   ├── trips/page.tsx            # Guest's "My Trips" dashboard
│   │   │   ├── wishlists/page.tsx        # Saved/favourited listings
│   │   │   ├── host/create/page.tsx      # Multi-step listing creation form
│   │   │   ├── host/dashboard/page.tsx   # Host's management dashboard
│   │   │   ├── host/edit/[id]/page.tsx   # Edit an existing listing
│   │   │   └── experiences/[id]/page.tsx # Experience detail page
│   │   ├── components/        # Reusable UI components
│   │   │   ├── Navbar.tsx             # Global nav with auth modal & tab navigation
│   │   │   ├── SearchBar.tsx          # Airbnb-style search with calendar & guest picker
│   │   │   ├── BookingCard.tsx        # Booking widget with calendar & price breakdown
│   │   │   ├── ListingCard.tsx        # Property card with image slider & wishlist
│   │   │   ├── FilterModal.tsx        # Advanced filters (price, type, amenities)
│   │   │   ├── CategoryBar.tsx        # Horizontal category icon strip
│   │   │   ├── HorizontalSection.tsx  # Scrollable card carousel
│   │   │   ├── InspirationSection.tsx # Tabbed inspiration section
│   │   │   └── Footer.tsx            # Airbnb-style site footer
│   │   └── lib/               # Shared utilities
│   │       ├── api.ts         # Backend API service (all HTTP calls + data transforms)
│   │       ├── data.ts        # TypeScript type definitions
│   │       └── store.ts       # Client-side state helpers (auth, wishlists)
│   ├── .env.local             # NEXT_PUBLIC_API_URL=http://localhost:8000
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                   # FastAPI application (port 8000)
│   ├── app/
│   │   ├── main.py            # FastAPI app factory, CORS, router registration
│   │   ├── database.py        # SQLAlchemy engine & session factory
│   │   ├── models.py          # ORM models (User, Listing, Booking, Review, Wishlist)
│   │   ├── schemas.py         # Pydantic request/response schemas
│   │   ├── seed.py            # Database seeder (users, listings, bookings, reviews)
│   │   └── routers/           # API route modules
│   │       ├── auth.py        # Login & user management
│   │       ├── listings.py    # Listing CRUD + filtering
│   │       ├── bookings.py    # Booking creation, cancellation, date checks
│   │       ├── reviews.py     # Review CRUD
│   │       └── wishlists.py   # Wishlist toggle & retrieval
│   ├── airbnb.db              # SQLite database file
│   ├── run.py                 # Entry point (uvicorn with hot reload)
│   └── requirements.txt
│
├── README.md                  # This file
└── assignment.md              # Original assignment specification
```

---

## 🗄 Database Schema

The database consists of **6 tables** with proper foreign key relationships:

```
┌──────────┐       ┌───────────────┐       ┌────────────────┐
│  users   │──1:N──│   listings    │──1:N──│ listing_images │
│          │       │               │       └────────────────┘
│ id (PK)  │       │ id (PK)       │
│ name     │       │ host_id (FK)  │──1:N──┌──────────────┐
│ email    │       │ title         │       │   bookings   │
│ password │       │ description   │       │              │
│ role     │       │ category      │       │ id (PK)      │
│ avatar   │       │ property_type │       │ listing_id   │
│ superhost│       │ city/country  │       │ guest_id(FK) │
│ joined   │       │ lat/lng       │       │ check_in/out │
└──────────┘       │ price/night   │       │ guests_count │
     │             │ cleaning_fee  │       │ total_price  │
     │             │ service_fee   │       │ status       │
     │             │ max_guests    │       └──────────────┘
     │             │ bedrooms/beds │
     │             │ baths/rating  │──1:N──┌──────────────┐
     │             │ amenities     │       │   reviews    │
     │             └───────────────┘       │              │
     │                                     │ id (PK)      │
     │──1:N── bookings (as guest)          │ listing_id   │
     │──1:N── reviews  (as author)         │ user_id (FK) │
     └──1:N── wishlists                    │ rating       │
                                           │ comment      │
              ┌───────────────┐            └──────────────┘
              │  wishlists    │
              │               │
              │ id (PK)       │
              │ user_id (FK)  │
              │ listing_id(FK)│
              │ created_at    │
              └───────────────┘
```

### Table Details

| Table | Columns | Description |
|---|---|---|
| **users** | `id`, `name`, `email`, `password`, `role`, `avatar_url`, `is_superhost`, `joined_date` | Stores guest and host accounts |
| **listings** | `id`, `host_id` (FK→users), `title`, `description`, `category`, `property_type`, `city`, `country`, `latitude`, `longitude`, `price_per_night`, `cleaning_fee`, `service_fee`, `max_guests`, `bedrooms`, `beds`, `baths`, `rating`, `reviews_count`, `amenities` (JSON), `created_at` | Property listings with all metadata |
| **listing_images** | `id`, `listing_id` (FK→listings), `url`, `display_order` | Ordered images per listing |
| **bookings** | `id`, `listing_id` (FK→listings), `guest_id` (FK→users), `check_in`, `check_out`, `guests_count`, `nightly_price`, `total_nights`, `cleaning_fee`, `service_fee`, `total_price`, `status`, `created_at` | Reservation records with computed pricing |
| **reviews** | `id`, `listing_id` (FK→listings), `user_id` (FK→users), `author_name`, `author_avatar`, `rating`, `date`, `comment` | Guest reviews on listings |
| **wishlists** | `id`, `user_id` (FK→users), `listing_id` (FK→listings), `created_at` | Saved/favourited listings per user |

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user with email + password |
| `GET` | `/api/auth/users` | List all registered users |

### Listings (CRUD)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/listings` | List all listings (supports `?city=`, `?category=`, `?host_id=`, `?min_price=`, `?max_price=`) |
| `GET` | `/api/listings/{id}` | Get single listing with host details |
| `POST` | `/api/listings?host_id=` | Create a new listing |
| `PUT` | `/api/listings/{id}` | Update a listing |
| `DELETE` | `/api/listings/{id}` | Delete a listing and its related data |

### Bookings
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/bookings` | Create a booking (validates date overlap) |
| `GET` | `/api/bookings/my-trips?guest_id=` | Get a guest's bookings with listing details |
| `GET` | `/api/bookings/host/{host_id}` | Get all bookings for a host's properties |
| `PATCH` | `/api/bookings/{id}/cancel` | Cancel a booking |
| `GET` | `/api/bookings/{listing_id}/dates` | Get all booked date ranges for a listing |

### Reviews
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/reviews/{listing_id}` | Get all reviews for a listing |
| `POST` | `/api/reviews` | Submit a review (auto-resolves author info) |

### Wishlists
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/wishlists/{user_id}` | Get user's wishlisted listing IDs |
| `POST` | `/api/wishlists/toggle?user_id=&listing_id=` | Toggle wishlist (add/remove) |

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.10+

### 1. Backend Setup
```bash
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python -m app.seed            # Seed the database with sample data
python run.py                 # Starts FastAPI on http://localhost:8000
```

### 2. Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm run dev                   # Starts Next.js on http://localhost:3000
```

### 3. Open in Browser
Navigate to **http://localhost:3000** to use the application.

---

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Guest | `alex@example.com` | `password123` |
| Guest | `sarah@example.com` | `password123` |
| Host | `priya@example.com` | `password123` |
| Host | `rahul@example.com` | `password123` |

---

## ✅ Core Features Implemented

### 1. Home & Search
- Explore grid with photo-forward listing cards
- Airbnb-style search bar with **custom calendar popup** and **guest count selector**
- Category filter row with horizontal scrolling icons
- Advanced filters: price range slider, property type, amenities
- Pagination with "Showing X–Y of Z" counter

### 2. Listing Detail Page
- Photo gallery with image slider navigation
- Full property description, amenities list, host info with Superhost badge
- **Interactive availability calendar** — booked dates are greyed out
- Price breakdown: nightly rate × nights + cleaning fee + service fee = total
- Reviews section with star ratings

### 3. Booking Flow
- Date range selection with overlap validation (backend enforced)
- Guest count with Adults/Children/Infants/Pets stepper
- Booking summary with itemised price breakdown
- **Mocked checkout** → booking confirmation page
- All bookings persist to SQLite and **block those dates** on the listing calendar

### 4. Host Experience (Full CRUD)
- **Create** a listing via multi-step form (title, description, photos via URL, price, location, amenities)
- **Edit** existing listings with pre-filled form
- **Delete** listings (cascades to bookings, reviews, images)
- Host dashboard with owned listings, guest bookings, and revenue metrics

### 5. My Trips
- Tabbed view: Upcoming / Past / Cancelled bookings
- Cancel upcoming bookings with confirmation
- Leave a review on completed stays (interactive star rating modal)

### 6. Wishlists / Favourites
- Click the heart icon on any listing card to save it
- Dedicated Wishlists page showing all saved properties
- Persists to backend database and syncs on login

### 7. Airbnb Experience
- Navigation tabs: Homes, Experiences, Services
- Toast notifications for all user actions
- Responsive design (mobile, tablet, desktop)
- Superhost badges, Guest Favourite labels
- Smooth animations and transitions

---

## 🎯 Mocked / Placeholder Sections

| Feature | Status |
|---|---|
| Real payment processing | Mocked — instant confirmation after booking |
| Messaging between guest & host | Placeholder |
| Real-time map with pricing pins | Static placeholder |
| Identity verification | Not applicable |
| Authentication | Simplified email+password (no JWT tokens) |

---

## ⭐ Bonus Features Implemented

- ✅ Leave a review after a completed stay (interactive modal with star rating)
- ✅ Superhost badges and ratings aggregation
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Category tabs with horizontal scrolling
- ✅ Guest Favourite badges (auto-computed from rating ≥ 4.9)

---

## 🏗 Assumptions

1. **Payment processing** is mocked — bookings confirm immediately without a payment gateway.
2. **Authentication** is simplified — email + password validated against the database, no JWT or session tokens.
3. **Images** are served via external URLs (Unsplash) rather than uploaded to cloud storage.
4. **Map** displays as a static placeholder rather than an interactive Mapbox/Google Maps integration.
5. **Messaging** between guest and host is a placeholder feature.
6. All prices are displayed in Indian Rupees (₹) to match the seed data.
