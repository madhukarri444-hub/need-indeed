import { useState } from "react";
import { ExternalLink, Search, ShieldCheck, Copy, Check } from "lucide-react";
import { BLOOD_GROUPS, INDIAN_STATES } from "../data/influencers";

const PORTALS = [
  {
    id: "eraktkosh",
    name: "e-RaktKosh (Govt. of India)",
    badge: "Live Blood Stock",
    description:
      "Official Ministry of Health portal showing real-time blood unit availability across government & IRCS blood banks.",
    url: "https://eraktkosh.mohfw.gov.in/BLDAHIMS/bloodbank/stockAvailability.cnt",
  },
  {
    id: "friends2support",
    name: "Friends2Support",
    badge: "Individual Donors",
    description:
      "One of India's largest volunteer blood donor networks—filter by country, state, district, city, and blood group directly on their site.",
    url: "https://www.friends2support.org/",
  },
  {
    id: "bloodconnect",
    name: "BloodConnect Foundation",
    badge: "NGO Coordination",
    description:
      "Youth-led NGO helpline that coordinates emergency blood requests and donation camps across major Indian cities.",
    url: "https://www.bloodconnect.org/",
  },
  {
    id: "ircs",
    name: "Indian Red Cross Society",
    badge: "Official Network",
    description:
      "Find official Red Cross blood centres and 24×7 emergency contact desks nationwide.",
    url: "https://www.indianredcross.org/",
  },
];

export default function ExternalDonorSearch() {
  const [state, setState] = useState("Andhra Pradesh");
  const [city, setCity] = useState("Visakhapatnam");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [copied, setCopied] = useState(false);

  const searchSummary = `${bloodGroup} blood donor in ${city || "any city"}, ${state}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(searchSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="card" style={{ marginTop: 18 }}>
      <div className="card-header-row" style={{ marginBottom: 6 }}>
        <Search size={19} className="text-red" />
        <h3>Search Live National Donor Databases</h3>
      </div>
      <p className="muted-text small" style={{ marginBottom: 14 }}>
        Need a donor in another city or rare blood group? Pick your filters below, copy the quick search label if needed, and open any verified national portal directly—no scraping, always live and up to date.
      </p>

      {/* Quick Filter Selector */}
      <div className="filter-bar" style={{ marginBottom: 14 }}>
        <select value={state} onChange={(e) => setState(e.target.value)}>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="City / District (e.g. Visakhapatnam)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>

        <button type="button" className="btn btn-outline btn-sm" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy Search Query"}
        </button>
      </div>

      {/* Portal Cards */}
      <div className="cards-grid" style={{ marginTop: 0 }}>
        {PORTALS.map((portal) => (
          <div
            key={portal.id}
            style={{
              border: "1px solid var(--border)",
              borderRadius: 10,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <strong style={{ fontSize: "0.96rem" }}>{portal.name}</strong>
              <span className="badge badge-verified">
                <ShieldCheck size={11} /> {portal.badge}
              </span>
            </div>
            <p className="muted-text small" style={{ flex: 1 }}>
              {portal.description}
            </p>
            <div className="btn-row">
              <a
                href={portal.url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                <ExternalLink size={13} /> Open Portal
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}