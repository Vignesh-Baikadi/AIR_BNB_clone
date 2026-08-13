"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Calendar, Minus, Plus } from "lucide-react";

const POPULAR_DESTINATIONS = [
  { city: "Goa", emoji: "🏖️" },
  { city: "Mumbai", emoji: "🏙️" },
  { city: "Bengaluru", emoji: "🌿" },
  { city: "Jaipur", emoji: "🏯" },
  { city: "Kerala", emoji: "🌴" },
  { city: "Delhi", emoji: "🕌" },
  { city: "Manali", emoji: "⛰️" },
  { city: "Pondicherry", emoji: "🌊" },
];

export default function HomeSearchBar({ thirdLabel = "Who", thirdPlaceholder = "Add guests" }: any) {
  const [where, setWhere] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(0);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [pets, setPets] = useState(0);
  
  const [activePopup, setActivePopup] = useState<"dest" | "checkin" | "checkout" | "guests" | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setActivePopup(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearch() {
    const params = new URLSearchParams();
    if (where) params.set("where", where);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    
    const total = adults + children;
    if (total > 0) params.set("guests", total.toString());
    
    router.push(`/homes?${params.toString()}`);
    setActivePopup(null);
  }

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function buildMonthCells() {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, value: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const val = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, value: val });
    }
    return cells;
  }

  function sameDay(d1: string, d2: string) { return d1 === d2 && !!d1; }

  function handleCalendarDaySelect(value: string) {
    if (activePopup === "checkin") {
      setCheckIn(value);
      if (checkOut && value >= checkOut) setCheckOut("");
      setActivePopup("checkout");
    } else if (activePopup === "checkout") {
      if (value <= checkIn) {
        setCheckIn(value);
        setCheckOut("");
      } else {
        setCheckOut(value);
        setActivePopup(null);
      }
    }
  }

  function guestSummary() {
    const parts = [];
    const totalGuests = adults + children;
    if (totalGuests > 0) parts.push(`${totalGuests} guest${totalGuests !== 1 ? "s" : ""}`);
    if (infants > 0) parts.push(`${infants} infant${infants !== 1 ? "s" : ""}`);
    if (pets > 0) parts.push(`${pets} pet${pets !== 1 ? "s" : ""}`);
    return parts.length > 0 ? parts.join(", ") : thirdPlaceholder;
  }

  function StepperBtn({ onClick, disabled, children: ch }: any) {
    return (
      <button type="button" onClick={onClick} disabled={disabled}
        style={{
          width: "32px", height: "32px", borderRadius: "50%",
          border: `1px solid ${disabled ? "#EBEBEB" : "#B0B0B0"}`,
          background: "white", cursor: disabled ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: disabled ? "#EBEBEB" : "#222", transition: "all 0.15s",
        }}
      >
        {ch}
      </button>
    );
  }

  function renderCalendar() {
    return (
      <div style={{
        position: "absolute", top: "calc(100% + 12px)", left: "0", right: "0", margin: "auto",
        width: "360px", zIndex: 100, background: "white",
        border: "1px solid #E6E6E6", borderRadius: "24px",
        boxShadow: "0 8px 28px rgba(0,0,0,0.18)", padding: "24px",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid #DDDDDD", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>←</button>
          <strong style={{ fontSize: "16px", color: "#222" }}>
            {new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </strong>
          <button type="button" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid #DDDDDD", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>→</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px", marginBottom: "8px" }}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
            <div key={day} style={{ textAlign: "center", fontSize: "12px", fontWeight: 700, color: "#717171", padding: "6px 0" }}>{day}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
          {buildMonthCells().map((cell, index) => {
            if (!cell.day || !cell.value) return <div key={`empty-${index}`} style={{ height: "40px" }} />;
            const value = cell.value;
            const minDate = activePopup === "checkout" ? (checkIn || todayStr) : todayStr;
            const isPast = value < minDate;
            const isSelected = activePopup === "checkin" ? sameDay(value, checkIn) : sameDay(value, checkOut);
            const isOther = activePopup === "checkin" ? sameDay(value, checkOut) : sameDay(value, checkIn);
            const isBetween = !!checkIn && !!checkOut && value > checkIn && value < checkOut;
            return (
              <button key={value} type="button" onClick={() => !isPast && handleCalendarDaySelect(value)} disabled={isPast}
                style={{
                  height: "40px", borderRadius: "50%",
                  border: isSelected || isOther ? "1px solid #FF385C" : "1px solid transparent",
                  background: isSelected ? "#FF385C" : isBetween ? "#FEE4EA" : "transparent",
                  color: isPast ? "#D0D0D0" : (isSelected || isOther) ? "white" : "#222",
                  fontWeight: isSelected || isOther ? 700 : 500,
                  cursor: isPast ? "not-allowed" : "pointer",
                  fontSize: "14px",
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

  const isAnyPopupOpen = activePopup !== null;

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "0px 24px 20px" }}>
      <div ref={ref} style={{ position: "relative", width: "100%", maxWidth: "850px" }}>
        
        {/* Search Bar Container */}
        <div style={{
          display: "flex", alignItems: "center",
          border: "1px solid #DDDDDD", borderRadius: "40px",
          background: isAnyPopupOpen ? "#EBEBEB" : "white",
          boxShadow: isAnyPopupOpen ? "none" : "0 3px 12px rgba(0,0,0,0.08)",
          position: "relative", zIndex: 60,
        }}>
          
          {/* Where */}
          <div
            onClick={() => setActivePopup("dest")}
            style={{
              flex: "1.2", padding: "14px 32px", borderRadius: "40px", cursor: "pointer",
              background: activePopup === "dest" ? "white" : "transparent",
              boxShadow: activePopup === "dest" ? "0 6px 20px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#222222", marginBottom: "2px" }}>Where</div>
            <input
              type="text" placeholder="Search destinations" value={where}
              onChange={e => { setWhere(e.target.value); setActivePopup("dest"); }}
              style={{ background: "none", border: "none", outline: "none", fontSize: "14px", color: where ? "#222" : "#717171", width: "100%", padding: 0 }}
            />
          </div>

          <div style={{ width: "1px", height: "32px", background: "#DDDDDD", display: activePopup === "dest" || activePopup === "checkin" ? "none" : "block" }} />

          {/* Check-in */}
          <div
            onClick={() => setActivePopup("checkin")}
            style={{
              flex: 1, padding: "14px 24px", borderRadius: "40px", cursor: "pointer",
              background: activePopup === "checkin" ? "white" : "transparent",
              boxShadow: activePopup === "checkin" ? "0 6px 20px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#222222", marginBottom: "2px" }}>Check in</div>
            <div style={{ fontSize: "14px", color: checkIn ? "#222" : "#717171" }}>
              {checkIn ? new Date(checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "Add dates"}
            </div>
          </div>

          <div style={{ width: "1px", height: "32px", background: "#DDDDDD", display: activePopup === "checkin" || activePopup === "checkout" ? "none" : "block" }} />

          {/* Check-out */}
          <div
            onClick={() => setActivePopup("checkout")}
            style={{
              flex: 1, padding: "14px 24px", borderRadius: "40px", cursor: "pointer",
              background: activePopup === "checkout" ? "white" : "transparent",
              boxShadow: activePopup === "checkout" ? "0 6px 20px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#222222", marginBottom: "2px" }}>Check out</div>
            <div style={{ fontSize: "14px", color: checkOut ? "#222" : "#717171" }}>
              {checkOut ? new Date(checkOut).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "Add dates"}
            </div>
          </div>

          <div style={{ width: "1px", height: "32px", background: "#DDDDDD", display: activePopup === "checkout" || activePopup === "guests" ? "none" : "block" }} />

          {/* Who */}
          <div
            onClick={() => setActivePopup("guests")}
            style={{
              flex: "1.2", padding: "8px 8px 8px 24px", borderRadius: "40px", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: activePopup === "guests" ? "white" : "transparent",
              boxShadow: activePopup === "guests" ? "0 6px 20px rgba(0,0,0,0.2)" : "none",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#222222", marginBottom: "2px" }}>{thirdLabel}</div>
              <div style={{ fontSize: "14px", color: (adults+children) > 0 ? "#222" : "#717171" }}>{guestSummary()}</div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); handleSearch(); }}
              style={{
                background: "#FF385C", border: "none", borderRadius: "40px",
                padding: activePopup ? "14px 24px" : "14px",
                display: "flex", alignItems: "center", gap: "8px", cursor: "pointer",
              }}
            >
              <Search size={18} color="white" strokeWidth={2.5} />
              {activePopup && <span style={{ color: "white", fontWeight: 600, fontSize: "16px" }}>Search</span>}
            </button>
          </div>
        </div>

        {/* Popups */}
        {activePopup === "dest" && (
          <div style={{
            position: "absolute", top: "calc(100% + 12px)", left: 0,
            background: "white", borderRadius: "32px", width: "400px",
            boxShadow: "0 8px 28px rgba(0,0,0,0.1)", padding: "32px", zIndex: 100,
          }}>
            <p style={{ fontSize: "14px", fontWeight: 700, color: "#222", marginBottom: "24px" }}>Suggested destinations</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {POPULAR_DESTINATIONS.filter(d => !where || d.city.toLowerCase().includes(where.toLowerCase())).map(dest => (
                <button key={dest.city} onClick={() => { setWhere(dest.city); setActivePopup("checkin"); }}
                  style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px", border: "none", background: "none", borderRadius: "12px", cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: "48px", height: "48px", background: "#F0F0F0", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>
                    {dest.emoji}
                  </div>
                  <div><p style={{ fontSize: "15px", color: "#222" }}>{dest.city}</p></div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(activePopup === "checkin" || activePopup === "checkout") && renderCalendar()}

        {activePopup === "guests" && (
          <div style={{
            position: "absolute", top: "calc(100% + 12px)", right: 0,
            background: "white", borderRadius: "32px", width: "400px",
            boxShadow: "0 8px 28px rgba(0,0,0,0.1)", padding: "32px", zIndex: 100,
          }}>
            {[
              { label: "Adults", desc: "Ages 13 or above", val: adults, set: setAdults, min: 0, max: 16 },
              { label: "Children", desc: "Ages 2–12", val: children, set: setChildren, min: 0, max: 16 },
              { label: "Infants", desc: "Under 2", val: infants, set: setInfants, min: 0, max: 5 },
              { label: "Pets", desc: "Bringing a service animal?", val: pets, set: setPets, min: 0, max: 5 },
            ].map((g, i) => (
              <div key={g.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: i === 0 ? "0 0 24px" : "24px 0", borderBottom: i === 3 ? "none" : "1px solid #EBEBEB" }}>
                <div>
                  <div style={{ fontWeight: 600, color: "#222", fontSize: "16px" }}>{g.label}</div>
                  <div style={{ color: "#717171", fontSize: "14px", marginTop: "4px" }}>{g.desc}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <StepperBtn onClick={() => g.set(g.val - 1)} disabled={g.val <= g.min}><Minus size={14} /></StepperBtn>
                  <span style={{ fontSize: "16px", minWidth: "16px", textAlign: "center", color: "#222" }}>{g.val}</span>
                  <StepperBtn onClick={() => g.set(g.val + 1)} disabled={g.val >= g.max}><Plus size={14} /></StepperBtn>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
