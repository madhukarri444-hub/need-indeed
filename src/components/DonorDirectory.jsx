import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, setDoc, serverTimestamp } from "firebase/firestore";
import {
  Eye,
  Phone,
  MessageCircle,
  UserPlus,
  Lock,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { db } from "../firebase";
import { BLOOD_GROUPS, INDIAN_STATES } from "../data/influencers";
import { VERIFIED_HELPLINES } from "../data/verifiedHelplines";
import { logUserActivity } from "../utils/activity";
import ExternalDonorSearch from "./ExternalDonorSearch";
function maskPhone(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length < 6) return "•••••";
  return `${digits.slice(0, 5)} •••••`;
}

const HELPLINE_CATEGORIES = [
  "All",
  ...Array.from(new Set(VERIFIED_HELPLINES.map((h) => h.category))),
];

const EXTERNAL_PORTALS = [
  {
    name: "e-RaktKosh (Govt. Live Blood Stock)",
    url: "https://eraktkosh.mohfw.gov.in/",
  },
  {
    name: "Friends2Support (Search Donors)",
    url: "https://www.friends2support.org/",
  },
  {
    name: "BloodConnect",
    url: "https://www.bloodconnect.org/",
  },
];

export default function DonorDirectory({ user, onRequireAuth }) {
  const [donors, setDonors] = useState([]);
  const [stateFilter, setStateFilter] = useState("");
  const [bloodFilter, setBloodFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [helplineCategory, setHelplineCategory] = useState("All");
  const [revealedIds, setRevealedIds] = useState({});
  const [showRegister, setShowRegister] = useState(false);

  const [donorForm, setDonorForm] = useState({
    name: user?.displayName || "",
    bloodGroup: "O+",
    state: "Andhra Pradesh",
    city: "",
    phone: "",
    lastDonated: "",
    available: true,
    publicConsent: false,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!user) {
      setDonors([]);
      return;
    }
    const q = query(collection(db, "donors"));
    const unsub = onSnapshot(q, (snap) => {
      setDonors(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  const handleReveal = async (donor) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setRevealedIds((prev) => ({ ...prev, [donor.id]: true }));
    await logUserActivity(
      user.uid,
      "REVEAL_NUMBER",
      `Viewed contact for donor ${donor.name} (${donor.bloodGroup}, ${donor.city})`
    );
  };

  const handleRegisterDonor = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!donorForm.publicConsent) return;
    setSaving(true);
    setMsg("");
    try {
      await setDoc(doc(db, "donors", user.uid), {
        ...donorForm,
        updatedAt: serverTimestamp(),
      });
      await setDoc(
        doc(db, "users", user.uid),
        {
          isDonor: true,
          bloodGroup: donorForm.bloodGroup,
          state: donorForm.state,
          city: donorForm.city,
          phone: donorForm.phone,
          available: donorForm.available,
          lastDonated: donorForm.lastDonated,
          publicConsent: true,
        },
        { merge: true }
      );
      await logUserActivity(
        user.uid,
        "DONOR_REGISTERED",
        `Registered as ${donorForm.bloodGroup} donor in ${donorForm.city}`
      );
      setMsg("You are now listed in the public donor directory!");
      setShowRegister(false);
    } finally {
      setSaving(false);
    }
  };

  const filteredHelplines =
    helplineCategory === "All"
      ? VERIFIED_HELPLINES
      : VERIFIED_HELPLINES.filter((h) => h.category === helplineCategory);

  const filteredDonors = donors.filter((d) => {
    if (stateFilter && d.state !== stateFilter) return false;
    if (bloodFilter && d.bloodGroup !== bloodFilter) return false;
    if (cityFilter && !d.city?.toLowerCase().includes(cityFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ marginTop: 16 }}>
      {/* Verified Official Helplines */}
      <section className="card" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={20} className="text-red" />
            <h3>Verified Official Helplines (No Login Needed)</h3>
          </div>
          <select
            value={helplineCategory}
            onChange={(e) => setHelplineCategory(e.target.value)}
            style={{
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "6px 10px",
              fontSize: "0.86rem",
            }}
          >
            {HELPLINE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="cards-grid" style={{ marginTop: 0 }}>
          {filteredHelplines.map((h) => (
            <div
              key={h.id}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 10,
                padding: 12,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                <span className="badge badge-verified">{h.category}</span>
                <span className="muted-text small">{h.coverage}</span>
              </div>
              <strong style={{ fontSize: "0.95rem" }}>{h.name}</strong>
              <span className="muted-text small">Source: {h.verifiedSource}</span>
              <div className="btn-row" style={{ marginTop: 4 }}>
                <a href={`tel:${h.phone}`} className="btn btn-primary btn-sm">
                  <Phone size={12} /> {h.phone}
                </a>
                {h.altPhone && (
                  <a href={`tel:${h.altPhone}`} className="btn btn-outline btn-sm">
                    <Phone size={12} /> {h.altPhone}
                  </a>
                )}
                {h.website && (
                  <a
                    href={h.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <ExternalLink size={12} /> Portal
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid var(--border)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span className="muted-text small" style={{ fontWeight: 600 }}>
            Live External Donor Portals:
          </span>
          {EXTERNAL_PORTALS.map((portal) => (
            <a
              key={portal.name}
              href={portal.url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
            >
              <ExternalLink size={12} /> {portal.name}
            </a>
          ))}
        </div>
      </section>

      {/* Registered Opt-In Donors */}
      <div className="filter-bar">
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
          <option value="">All States</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select value={bloodFilter} onChange={(e) => setBloodFilter(e.target.value)}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search city / district..."
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
        />

        <button
          className="btn btn-primary btn-sm"
          onClick={() => (user ? setShowRegister((v) => !v) : onRequireAuth())}
        >
          <UserPlus size={14} /> {showRegister ? "Close Form" : "Register as Donor"}
        </button>
      </div>

      {msg && (
        <div className="alert-success" style={{ marginTop: 12 }}>
          {msg}
        </div>
      )}

      {showRegister && user && (
        <form onSubmit={handleRegisterDonor} className="card form-stack" style={{ marginTop: 14 }}>
          <h3>Opt-In Public Donor Registration</h3>
          <div className="form-grid">
            <label className="field">
              <span>Full Name *</span>
              <input
                required
                value={donorForm.name}
                onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Blood Group *</span>
              <select
                value={donorForm.bloodGroup}
                onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>State *</span>
              <select
                value={donorForm.state}
                onChange={(e) => setDonorForm({ ...donorForm, state: e.target.value })}
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>City / District *</span>
              <input
                required
                placeholder="e.g. Visakhapatnam"
                value={donorForm.city}
                onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Phone Number *</span>
              <input
                required
                type="tel"
                placeholder="e.g. 9876543210"
                value={donorForm.phone}
                onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Last Donated Date</span>
              <input
                type="date"
                value={donorForm.lastDonated}
                onChange={(e) => setDonorForm({ ...donorForm, lastDonated: e.target.value })}
              />
            </label>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={donorForm.available}
              onChange={(e) => setDonorForm({ ...donorForm, available: e.target.checked })}
            />
            <span>I am currently available to donate</span>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              required
              checked={donorForm.publicConsent}
              onChange={(e) => setDonorForm({ ...donorForm, publicConsent: e.target.checked })}
            />
            <span>
              I agree to display my name, blood group, city, and phone number to signed-in users on Need Indeed for emergency contact.
            </span>
          </label>

          <div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Donor Profile"}
            </button>
          </div>
        </form>
      )}

      {!user ? (
        <div className="empty-state">
          <Lock size={32} className="muted-icon" />
          <h3>Sign in to view registered donor contacts</h3>
          <p className="muted-text">
            Verified official helplines above are always public. Individual donor phone numbers are only visible to signed-in users to prevent spam.
          </p>
          <button className="btn btn-primary" onClick={onRequireAuth}>
            Sign In / Create Account
          </button>
        </div>
      ) : filteredDonors.length === 0 ? (
        <div className="empty-state">
          <h3>No registered donors match these filters yet</h3>
          <p className="muted-text">
            Try clearing a filter or register yourself as the first donor here.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Donor</th>
                <th>Group</th>
                <th>Location</th>
                <th>Status</th>
                <th>Contact</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonors.map((donor) => {
                const isRevealed = revealedIds[donor.id];
                const cleanPhone = String(donor.phone || "").replace(/\D/g, "");
                return (
                  <tr key={donor.id}>
                    <td>
                      <strong>{donor.name}</strong>
                      {donor.lastDonated && (
                        <div className="muted-text small">Last donated: {donor.lastDonated}</div>
                      )}
                    </td>
                    <td>
                      <span className="blood-pill">{donor.bloodGroup}</span>
                    </td>
                    <td>
                      {donor.city}, {donor.state}
                    </td>
                    <td>
                      <span className={`badge ${donor.available ? "badge-verified" : "badge-today"}`}>
                        {donor.available ? "Available Now" : "Recently Donated"}
                      </span>
                    </td>
                    <td>
                      {isRevealed ? (
                        <div className="btn-row">
                          <span style={{ fontWeight: 600 }}>{donor.phone}</span>
                          <a href={`tel:${cleanPhone}`} className="btn btn-primary btn-sm">
                            <Phone size={12} /> Call
                          </a>
                          <a
                            href={`https://wa.me/91${cleanPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-whatsapp btn-sm"
                          >
                            <MessageCircle size={12} /> WhatsApp
                          </a>
                        </div>
                      ) : (
                        <div className="btn-row">
                          <span className="muted-text">{maskPhone(donor.phone)}</span>
                          <button className="btn btn-outline btn-sm" onClick={() => handleReveal(donor)}>
                            <Eye size={13} /> Show Number
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ExternalDonorSearch />
 </div>

  );
}