"use client";
import { X, SlidersHorizontal, Search } from "lucide-react";
import { useState } from "react";

const PROPERTY_TYPES = [
  { id: "all", label: "All types" },
  { id: "apartment", label: "Apartment" },
  { id: "villa", label: "Villa" },
  { id: "cottage", label: "Cottage" },
  { id: "bungalow", label: "Bungalow" },
  { id: "cabin", label: "Cabin" },
  { id: "treehouse", label: "Treehouse" },
  { id: "houseboat", label: "Houseboat" },
  { id: "tent", label: "Tent" },
  { id: "penthouse", label: "Penthouse" },
];

interface FilterModalProps {
  priceRange: [number, number];
  propertyType: string;
  onApply: (range: [number, number], type: string) => void;
  onClose: () => void;
}

export default function FilterModal({ priceRange, propertyType, onApply, onClose }: FilterModalProps) {
  const [range, setRange] = useState<[number, number]>(priceRange);
  const [type, setType] = useState(propertyType);

  return (
    <div 
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        animation: "fadeIn 0.2s ease-out",
      }}
      onClick={onClose}
    >
      <div 
        style={{
          background: "white",
          borderRadius: "12px",
          maxWidth: "560px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "24px",
          position: "relative",
          animation: "slideUp 0.3s ease-out",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "24px",
          paddingBottom: "16px",
          borderBottom: "1px solid #EBEBEB",
        }}>
          <button 
            onClick={onClose} 
            style={{
              padding: "8px",
              border: "none",
              background: "none",
              cursor: "pointer",
              borderRadius: "50%",
              transition: "background 0.15s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "#F7F7F7")}
            onMouseLeave={e => (e.currentTarget.style.background = "none")}
          >
            <X size={20} style={{ color: "#222222" }} />
          </button>
          <h2 style={{
            fontSize: "16px",
            fontWeight: 600,
            color: "#222222",
            margin: 0,
          }}>
            Filters
          </h2>
          <div style={{ width: "36px" }} />
        </div>

        {/* Price range */}
        <div style={{ marginBottom: "28px" }}>
          <h3 style={{
            fontSize: "18px",
            fontWeight: 600,
            color: "#222222",
            marginBottom: "4px",
          }}>
            Price range
          </h3>
          <p style={{
            fontSize: "14px",
            color: "#717171",
            marginBottom: "20px",
          }}>
            Nightly prices before fees
          </p>
          
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}>
            <span style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#222222",
            }}>
              ₹{range[0].toLocaleString("en-IN")}
            </span>
            <span style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#222222",
            }}>
              ₹{range[1].toLocaleString("en-IN")}
            </span>
          </div>
          
          {/* Custom range slider */}
          <div style={{ position: "relative", width: "100%", height: "6px", marginBottom: "20px" }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "6px",
              background: "#DDDDDD",
              borderRadius: "3px",
            }} />
            <div style={{
              position: "absolute",
              top: 0,
              left: `${(range[0] / 20000) * 100}%`,
              width: `${((range[1] - range[0]) / 20000) * 100}%`,
              height: "6px",
              background: "#222222",
              borderRadius: "3px",
            }} />
            <input
              type="range"
              min={0}
              max={20000}
              step={500}
              value={range[0]}
              onChange={e => {
                const val = parseInt(e.target.value);
                if (val < range[1]) {
                  setRange([val, range[1]]);
                }
              }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "6px",
                WebkitAppearance: "none",
                background: "transparent",
                cursor: "pointer",
                zIndex: 2,
              }}
            />
            <input
              type="range"
              min={0}
              max={20000}
              step={500}
              value={range[1]}
              onChange={e => {
                const val = parseInt(e.target.value);
                if (val > range[0]) {
                  setRange([range[0], val]);
                }
              }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "6px",
                WebkitAppearance: "none",
                background: "transparent",
                cursor: "pointer",
                zIndex: 2,
              }}
            />
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}>
            <div style={{
              border: "1px solid #DDDDDD",
              borderRadius: "8px",
              padding: "12px 16px",
              transition: "border-color 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#222222")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "#DDDDDD")}
            >
              <div style={{
                fontSize: "12px",
                color: "#717171",
                marginBottom: "4px",
              }}>
                Min price
              </div>
              <input
                type="number"
                value={range[0]}
                onChange={e => setRange([parseInt(e.target.value) || 0, range[1]])}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  fontSize: "16px",
                  fontWeight: 500,
                  color: "#222222",
                  background: "transparent",
                  padding: 0,
                }}
              />
            </div>
            <div style={{
              border: "1px solid #DDDDDD",
              borderRadius: "8px",
              padding: "12px 16px",
              transition: "border-color 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#222222")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "#DDDDDD")}
            >
              <div style={{
                fontSize: "12px",
                color: "#717171",
                marginBottom: "4px",
              }}>
                Max price
              </div>
              <input
                type="number"
                value={range[1]}
                onChange={e => setRange([range[0], parseInt(e.target.value) || 20000])}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  fontSize: "16px",
                  fontWeight: 500,
                  color: "#222222",
                  background: "transparent",
                  padding: 0,
                }}
              />
            </div>
          </div>
        </div>

        <div style={{
          height: "1px",
          background: "#EBEBEB",
          margin: "20px 0",
        }} />

        {/* Property type */}
        <div style={{ marginBottom: "24px" }}>
          <h3 style={{
            fontSize: "18px",
            fontWeight: 600,
            color: "#222222",
            marginBottom: "16px",
          }}>
            Property type
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "8px",
          }}>
            {PROPERTY_TYPES.map(pt => (
              <button
                key={pt.id}
                onClick={() => setType(pt.id)}
                style={{
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: type === pt.id ? "2px solid #222222" : "1px solid #DDDDDD",
                  background: type === pt.id ? "#F7F7F7" : "white",
                  fontSize: "14px",
                  fontWeight: type === pt.id ? 600 : 400,
                  color: type === pt.id ? "#222222" : "#717171",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  textAlign: "left",
                }}
                onMouseEnter={e => {
                  if (type !== pt.id) {
                    e.currentTarget.style.borderColor = "#BBBBBB";
                    e.currentTarget.style.background = "#FAFAFA";
                  }
                }}
                onMouseLeave={e => {
                  if (type !== pt.id) {
                    e.currentTarget.style.borderColor = "#DDDDDD";
                    e.currentTarget.style.background = "white";
                  }
                }}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          height: "1px",
          background: "#EBEBEB",
          margin: "20px 0",
        }} />

        {/* Actions */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "8px",
        }}>
          <button
            onClick={() => { setRange([0, 20000]); setType("all"); }}
            style={{
              fontSize: "14px",
              fontWeight: 600,
              color: "#222222",
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
              padding: "8px 4px",
              transition: "color 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "#717171")}
            onMouseLeave={e => (e.currentTarget.style.color = "#222222")}
          >
            Clear all
          </button>
          <button
            onClick={() => onApply(range, type)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "14px 32px",
              borderRadius: "8px",
              border: "none",
              background: "#FF385C",
              color: "white",
              fontSize: "16px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#E31C5F"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#FF385C"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <Search size={18} />
            Show results
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px) scale(0.98);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        /* Custom range slider styling */
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: white;
          border: 2px solid #222222;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          transition: all 0.15s;
          z-index: 3;
          position: relative;
        }
        input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: white;
          border: 2px solid #222222;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
        }
        input[type="range"]::-moz-range-thumb:hover {
          transform: scale(1.1);
        }
        input[type="range"]:focus {
          outline: none;
        }
        /* Hide number input spinners */
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
        @media (max-width: 640px) {
          .modal-content {
            max-width: 100% !important;
            margin: 16px;
            padding: 20px !important;
          }
          .property-types-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}