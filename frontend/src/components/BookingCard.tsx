"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Star, ChevronDown, ChevronUp, Calendar, Minus, Plus, Users, Baby, Dog } from "lucide-react";
import { Listing } from "@/lib/data";
import { getCurrentUser, setCurrentUser } from "@/lib/store";
import { createBookingAPI, loginAPI, fetchBookedDates } from "@/lib/api";
import toast from "react-hot-toast";

interface BookingCardProps {
  listing: Listing;
}

export default function BookingCard({ listing }: BookingCardProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [pets, setPets] = useState(0);
  const [showGuests, setShowGuests] = useState(false);
  const [calendarTarget, setCalendarTarget] = useState<"checkin" | "checkout" | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [bookedDateRanges, setBookedDateRanges] = useState<{check_in: string; check_out: string}[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchBookedDates(listing.id).then(setBookedDateRanges).catch(() => {});
  }, [listing.id]);

  const guests = adults + children;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function parseDateInput(value: string) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const nights =
    checkIn && checkOut
      ? Math.max(0, Math.ceil((parseDateInput(checkOut).getTime() - parseDateInput(checkIn).getTime()) / 86400000))
      : 0;

  const subtotal = nights * listing.price;
  const cleaningFee = Math.round(listing.price * 0.15);
  const serviceFee = Math.round(subtotal * 0.14);
  const total = subtotal + cleaningFee + serviceFee;

  async function handleBookingLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      const user = await loginAPI(authEmail, authPassword);
      setCurrentUser(user);
      setAuthEmail("");
      setAuthPassword("");
      setShowAuthModal(false);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}! 👋`);
    } catch {
      toast.error("Invalid email or password. Try: alex@example.com / password123");
    }
  }

  async function handleReserve() {
    const user = getCurrentUser();
    if (!user) {
      setShowAuthModal(true);
      toast.error("Please log in to make a booking");
      return;
    }
    if (!checkIn || !checkOut) {
      toast.error("Please select check-in and check-out dates");
      return;
    }
    if (nights <= 0) {
      toast.error("Check-out must be after check-in");
      return;
    }
    try {
      const booking = await createBookingAPI({
        listingId: listing.id,
        userId: user.id,
        checkIn,
        checkOut,
        guests,
      });
      router.push(`/booking-confirmation?id=${booking.id}&listingId=${listing.id}`);
    } catch (err: any) {
      toast.error(err?.message?.includes("overlap") ? "These dates are not available. Please choose different dates." : "Booking failed. Please try again.");
    }
  }

  const labelStyle = {
    fontSize: "10px", fontWeight: 700 as const, textTransform: "uppercase" as const,
    letterSpacing: "0.8px", color: "#222", display: "block", marginBottom: "4px",
  };

  const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;

  function formatDateDisplay(dateStr: string) {
    if (!dateStr) return "Add date";
    const [year, month, day] = dateStr.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function sameDay(dateA: string, dateB: string) {
    return dateA && dateB && dateA === dateB;
  }

  function handleCalendarDaySelect(dateValue: string) {
    if (calendarTarget === "checkin") {
      setCheckIn(dateValue);
      if (checkOut && dateValue >= checkOut) setCheckOut("");
      setCalendarTarget(null);
      return;
    }
    if (calendarTarget === "checkout") {
      setCheckOut(dateValue);
      setCalendarTarget(null);
    }
  }

  function buildMonthCells() {
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const startWeekday = monthStart.getDay();
    const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
    const cells: Array<{ day: number | null; value: string | null }> = [];
    for (let i = 0; i < startWeekday; i++) cells.push({ day: null, value: null });
    for (let day = 1; day <= daysInMonth; day++) {
      const value = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      cells.push({ day, value });
    }
    while (cells.length < 42) cells.push({ day: null, value: null });
    return cells;
  }

  const monthCells = buildMonthCells();

  function guestSummary() {
    const parts: string[] = [];
    const totalGuests = adults + children;
    parts.push(`${totalGuests} guest${totalGuests !== 1 ? "s" : ""}`);
    if (infants > 0) parts.push(`${infants} infant${infants !== 1 ? "s" : ""}`);
    if (pets > 0) parts.push(`${pets} pet${pets !== 1 ? "s" : ""}`);
    return parts.join(", ");
  }

  // Stepper button component
  function StepperBtn({ onClick, disabled, children: ch }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        style={{
          width: "32px", height: "32px", borderRadius: "50%",
          border: `1px solid ${disabled ? "#EBEBEB" : "#B0B0B0"}`,
          background: "white", cursor: disabled ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: disabled ? "#EBEBEB" : "#222", transition: "all 0.15s",
        }}
        onMouseEnter={e => { if (!disabled) (e.currentTarget.style.borderColor = "#222"); }}
        onMouseLeave={e => { (e.currentTarget.style.borderColor = disabled ? "#EBEBEB" : "#B0B0B0"); }}
      >
        {ch}
      </button>
    );
  }

  function isDateBooked(dateValue: string): boolean {
    return bookedDateRanges.some(range => dateValue >= range.check_in && dateValue < range.check_out);
  }

  function renderCalendar(targetType: "checkin" | "checkout") {
    return (
      <div style={{
        position: isSmallScreen ? "fixed" : "absolute",
        top: isSmallScreen ? "50%" : "calc(100% + 10px)",
        left: isSmallScreen ? "50%" : "0",
        transform: isSmallScreen ? "translate(-50%, -50%)" : "none",
        width: isSmallScreen ? "min(330px, calc(100vw - 24px))" : "320px",
        zIndex: 80, background: "white",
        border: "1px solid #E6E6E6", borderRadius: "18px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.18)", padding: "16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid #DDDDDD", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
          <strong style={{ fontSize: "15px", color: "#222" }}>
            {new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </strong>
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid #DDDDDD", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>→</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px", marginBottom: "8px" }}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
            <div key={day} style={{ textAlign: "center", fontSize: "11px", fontWeight: 700, color: "#717171", padding: "6px 0" }}>{day}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
          {monthCells.map((cell, index) => {
            if (!cell.day || !cell.value) return <div key={`empty-${targetType}-${index}`} style={{ height: "36px" }} />;
            const value = cell.value;
            const minDate = targetType === "checkout" ? (checkIn || todayStr) : todayStr;
            const isPast = value < minDate;
            const isBooked = isDateBooked(value);
            const isSelected = targetType === "checkin" ? sameDay(value, checkIn) : sameDay(value, checkOut);
            const isOther = targetType === "checkin" ? sameDay(value, checkOut) : sameDay(value, checkIn);
            const isBetween = !!checkIn && !!checkOut && value > checkIn && value < checkOut;
            return (
              <button key={value} type="button" onClick={() => !isPast && !isBooked && handleCalendarDaySelect(value)} disabled={isPast || isBooked}
                style={{
                  height: "36px", borderRadius: "50%",
                  border: isSelected || isOther ? "1px solid #FF385C" : "1px solid transparent",
                  background: isSelected ? "#FF385C" : isBetween ? "#FEE4EA" : "transparent",
                  color: isPast || isBooked ? "#D0D0D0" : (isSelected || isOther) ? "white" : "#222",
                  fontWeight: isSelected || isOther ? 700 : 500,
                  cursor: isPast || isBooked ? "not-allowed" : "pointer",
                  transition: "all 0.15s", fontSize: "13px",
                }}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      border: "1px solid #DDDDDD", borderRadius: "12px",
      padding: "24px", boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
      position: "sticky", top: "100px", background: "white",
    }}>
      {/* Price header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "20px" }}>
        <div>
          <span style={{ fontSize: "22px", fontWeight: 700 }}>{listing.currency}{listing.price.toLocaleString("en-IN")}</span>
          <span style={{ fontSize: "16px", color: "#717171" }}> / night</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "14px" }}>
          <Star size={14} style={{ fill: "#222", stroke: "#222" }} />
          <span style={{ fontWeight: 600 }}>{listing.rating}</span>
          <span style={{ color: "#717171" }}>· {listing.reviewCount} reviews</span>
        </div>
      </div>

      {/* Date + guests inputs — Airbnb-style border box */}
      <div style={{ border: "1px solid #B0B0B0", borderRadius: "8px", overflow: "visible", marginBottom: "16px", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          {/* Check-in */}
          <div style={{ position: "relative", borderRight: "1px solid #B0B0B0" }}>
            <button type="button" aria-label="Select check-in date"
              style={{ width: "100%", padding: "12px 14px", cursor: "pointer", background: calendarTarget === "checkin" ? "#F7F7F7" : "white", textAlign: "left", border: "none", borderRadius: "8px 0 0 0", transition: "background 0.15s" }}
              onClick={() => { setCalendarTarget(calendarTarget === "checkin" ? null : "checkin"); setShowGuests(false); }}
            >
              <label style={{ ...labelStyle, cursor: "pointer" }}>Check-in</label>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Calendar size={16} color="#717171" />
                <span style={{ fontSize: "14px", color: checkIn ? "#222" : "#717171" }}>{formatDateDisplay(checkIn)}</span>
              </div>
            </button>
            {calendarTarget === "checkin" && renderCalendar("checkin")}
          </div>

          {/* Check-out */}
          <div style={{ position: "relative" }}>
            <button type="button" aria-label="Select check-out date"
              style={{ width: "100%", padding: "12px 14px", cursor: "pointer", background: calendarTarget === "checkout" ? "#F7F7F7" : "white", textAlign: "left", border: "none", borderRadius: "0 8px 0 0", transition: "background 0.15s" }}
              onClick={() => { setCalendarTarget(calendarTarget === "checkout" ? null : "checkout"); setShowGuests(false); }}
            >
              <label style={{ ...labelStyle, cursor: "pointer" }}>Checkout</label>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Calendar size={16} color="#717171" />
                <span style={{ fontSize: "14px", color: checkOut ? "#222" : "#717171" }}>{formatDateDisplay(checkOut)}</span>
              </div>
            </button>
            {calendarTarget === "checkout" && renderCalendar("checkout")}
          </div>
        </div>

        {/* Guests row */}
        <div style={{ borderTop: "1px solid #B0B0B0", position: "relative" }}>
          <button type="button" aria-label="Select guests"
            style={{ width: "100%", padding: "12px 14px", cursor: "pointer", background: showGuests ? "#F7F7F7" : "white", textAlign: "left", border: "none", borderRadius: "0 0 8px 8px", transition: "background 0.15s" }}
            onClick={(e) => { e.stopPropagation(); setShowGuests(!showGuests); setCalendarTarget(null); }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <label style={{ ...labelStyle, cursor: "pointer" }}>Guests</label>
                <p style={{ fontSize: "14px", margin: 0, color: "#222" }}>{guestSummary()}</p>
              </div>
              {showGuests ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </button>

          {/* Guest dropdown — Airbnb-style with Adults, Children, Infants, Pets */}
          {showGuests && (
            <div
              style={{
                position: "absolute", top: "calc(100% + 8px)", left: "-1px", right: "-1px",
                zIndex: 80, background: "white",
                border: "1px solid #DDDDDD", borderRadius: "12px",
                boxShadow: "0 12px 40px rgba(0,0,0,0.15)", padding: "20px 24px",
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Adults */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "16px", borderBottom: "1px solid #EBEBEB" }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "16px", margin: "0 0 2px", color: "#222" }}>Adults</p>
                  <p style={{ fontSize: "14px", color: "#717171", margin: 0 }}>Age 13+</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <StepperBtn onClick={() => setAdults(Math.max(1, adults - 1))} disabled={adults <= 1}><Minus size={14} /></StepperBtn>
                  <span style={{ fontSize: "16px", minWidth: "20px", textAlign: "center", fontWeight: 500 }}>{adults}</span>
                  <StepperBtn onClick={() => setAdults(Math.min(listing.maxGuests - children, adults + 1))} disabled={adults + children >= listing.maxGuests}><Plus size={14} /></StepperBtn>
                </div>
              </div>

              {/* Children */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid #EBEBEB" }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "16px", margin: "0 0 2px", color: "#222" }}>Children</p>
                  <p style={{ fontSize: "14px", color: "#717171", margin: 0 }}>Ages 2–12</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <StepperBtn onClick={() => setChildren(Math.max(0, children - 1))} disabled={children <= 0}><Minus size={14} /></StepperBtn>
                  <span style={{ fontSize: "16px", minWidth: "20px", textAlign: "center", fontWeight: 500 }}>{children}</span>
                  <StepperBtn onClick={() => setChildren(Math.min(listing.maxGuests - adults, children + 1))} disabled={adults + children >= listing.maxGuests}><Plus size={14} /></StepperBtn>
                </div>
              </div>

              {/* Infants */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid #EBEBEB" }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "16px", margin: "0 0 2px", color: "#222" }}>Infants</p>
                  <p style={{ fontSize: "14px", color: "#717171", margin: 0 }}>Under 2</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <StepperBtn onClick={() => setInfants(Math.max(0, infants - 1))} disabled={infants <= 0}><Minus size={14} /></StepperBtn>
                  <span style={{ fontSize: "16px", minWidth: "20px", textAlign: "center", fontWeight: 500 }}>{infants}</span>
                  <StepperBtn onClick={() => setInfants(Math.min(5, infants + 1))} disabled={infants >= 5}><Plus size={14} /></StepperBtn>
                </div>
              </div>

              {/* Pets */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "16px" }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: "16px", margin: "0 0 2px", color: "#222" }}>Pets</p>
                  <p style={{ fontSize: "14px", color: "#717171", margin: 0, textDecoration: "underline", cursor: "pointer" }}>Bringing a service animal?</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <StepperBtn onClick={() => setPets(Math.max(0, pets - 1))} disabled={pets <= 0}><Minus size={14} /></StepperBtn>
                  <span style={{ fontSize: "16px", minWidth: "20px", textAlign: "center", fontWeight: 500 }}>{pets}</span>
                  <StepperBtn onClick={() => setPets(Math.min(5, pets + 1))} disabled={pets >= 5}><Plus size={14} /></StepperBtn>
                </div>
              </div>

              {/* Info text */}
              <p style={{ fontSize: "12px", color: "#717171", marginTop: "16px", lineHeight: "1.5" }}>
                This place has a maximum of {listing.maxGuests} guests, not including infants. Pets are allowed.
              </p>

              {/* Close button */}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" onClick={() => setShowGuests(false)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "14px", fontWeight: 700, textDecoration: "underline", color: "#222", padding: "4px" }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reserve button */}
      <button
        id="booking-card-reserve"
        type="button"
        onClick={handleReserve}
        style={{
          width: "100%", borderRadius: "8px", padding: "14px", fontSize: "16px",
          marginBottom: "12px", border: "none", cursor: "pointer", fontWeight: 700,
          color: "white", fontFamily: "inherit",
          background: "linear-gradient(90deg, #FF385C 0%, #E31C5F 50%, #BD1E59 100%)",
          transition: "all 0.2s", boxShadow: "0 4px 12px rgba(255,56,92,0.25)",
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.01)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(255,56,92,0.35)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(255,56,92,0.25)"; }}
      >
        Reserve
      </button>
      <p style={{ textAlign: "center", fontSize: "14px", color: "#717171", marginBottom: "20px" }}>
        You won&apos;t be charged yet
      </p>

      {/* Auth Modal */}
      {showAuthModal && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
          onClick={() => setShowAuthModal(false)}
        >
          <div
            style={{ background: "white", borderRadius: "20px", width: "100%", maxWidth: "480px", padding: "18px 22px 22px", boxShadow: "0 24px 60px rgba(0,0,0,0.22)", border: "1px solid rgba(0,0,0,0.04)" }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px", paddingBottom: "12px", borderBottom: "1px solid #EBEBEB" }}>
              <button type="button" onClick={() => setShowAuthModal(false)} style={{ background: "none", border: "none", cursor: "pointer", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#222", fontSize: "20px" }}>×</button>
              <h3 style={{ fontSize: "15px", fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>Log in or sign up</h3>
              <div style={{ width: "32px" }} />
            </div>
            <h4 style={{ fontSize: "28px", fontWeight: 700, margin: "0 0 18px", letterSpacing: "-0.04em" }}>Welcome to Airbnb</h4>
            <form onSubmit={handleBookingLogin} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", fontWeight: 700, color: "#222", textTransform: "uppercase", letterSpacing: "0.08em" }}>Email</label>
                <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Email address" required
                  style={{ border: "1px solid #DDDDDD", borderRadius: "12px", padding: "14px 16px", fontSize: "15px", outline: "none", background: "#fff", color: "#222" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", fontWeight: 700, color: "#222", textTransform: "uppercase", letterSpacing: "0.08em" }}>Password</label>
                <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Password" required
                  style={{ border: "1px solid #DDDDDD", borderRadius: "12px", padding: "14px 16px", fontSize: "15px", outline: "none", background: "#fff", color: "#222" }}
                />
              </div>
              <button type="submit" style={{ background: "linear-gradient(90deg, #FF385C 0%, #E31C5F 100%)", color: "white", border: "none", borderRadius: "12px", padding: "14px 18px", fontSize: "16px", fontWeight: 700, cursor: "pointer", marginTop: "6px", boxShadow: "0 4px 12px rgba(255,56,92,0.28)" }}>Log in</button>
            </form>
            <div style={{ marginTop: "18px", background: "#F7F7F7", borderRadius: "12px", padding: "12px 14px", fontSize: "12px", color: "#717171", border: "1px solid #EBEBEB" }}>
              <p style={{ fontWeight: 700, margin: "0 0 4px", color: "#222" }}>Demo accounts</p>
              <p style={{ margin: "0 0 2px" }}>Guest: alex@example.com / password123</p>
              <p style={{ margin: 0 }}>Host: priya@example.com / password123</p>
            </div>
          </div>
        </div>
      )}

      {/* Price breakdown */}
      {nights > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "15px" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ textDecoration: "underline", color: "#222" }}>
              {listing.currency}{listing.price.toLocaleString("en-IN")} × {nights} night{nights > 1 ? "s" : ""}
            </span>
            <span>{listing.currency}{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ textDecoration: "underline", color: "#222" }}>Cleaning fee</span>
            <span>{listing.currency}{cleaningFee.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ textDecoration: "underline", color: "#222" }}>Airbnb service fee</span>
            <span>{listing.currency}{serviceFee.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ height: "1px", background: "#DDDDDD", margin: "4px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "16px" }}>
            <span>Total before taxes</span>
            <span>{listing.currency}{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
