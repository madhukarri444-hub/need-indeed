import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";
import {
  HeartPulse,
  PlusCircle,
  Users,
  Bookmark,
  LogIn,
  LogOut,
  Clock,
} from "lucide-react";
import { auth, db } from "./firebase";
import { INDIAN_STATES, BLOOD_GROUPS, CATEGORIES } from "./data/influencers";
import AuthModal from "./components/AuthModal";
import RequestCard from "./components/RequestCard";
import RequestForm from "./components/RequestForm";
import DonorDirectory from "./components/DonorDirectory";
import ActivityPanel from "./components/ActivityPanel";
import { logUserActivity } from "./utils/activity";
import { Siren } from "lucide-react";
import SOSBroadcastModal from "./components/SOSBroadcastModal";

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState("requests"); // "requests" | "post" | "donors" | "activity"

  const [requests, setRequests] = useState([]);
  const [stateFilter, setStateFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [bloodFilter, setBloodFilter] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [statusFilter, setStatusFilter] = useState("Open");
const [sosOpen, setSosOpen] = useState(false);
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setProfile(null);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      if (snap.exists()) setProfile(snap.data());
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    const q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleSaveSearch = async () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const label = [
      bloodFilter || "Any Group",
      categoryFilter || "All Needs",
      stateFilter ? `in ${stateFilter}` : "All India",
    ].join(" ");
    await updateDoc(doc(db, "users", user.uid), {
      savedSearches: arrayUnion({
        label,
        state: stateFilter,
        category: categoryFilter,
        bloodGroup: bloodFilter,
      }),
    });
    await logUserActivity(user.uid, "SAVED_SEARCH", `Saved search: ${label}`);
    setSaveMsg("Search saved!");
    setTimeout(() => setSaveMsg(""), 2000);
  };

  const applySavedSearch = (s) => {
    setStateFilter(s.state || "");
    setCategoryFilter(s.category || "");
    setBloodFilter(s.bloodGroup || "");
    setTab("requests");
  };

  const filteredRequests = requests.filter((r) => {
    if (stateFilter && r.state !== stateFilter) return false;
    if (categoryFilter && r.category !== categoryFilter) return false;
    if (bloodFilter && r.bloodGroup !== bloodFilter) return false;
    if (statusFilter === "Open" && r.status === "Fulfilled") return false;
if (statusFilter === "Fulfilled" && r.status !== "Fulfilled") return false;
    return true;
  });

  return (
    <>
      <header className="navbar">
        <a
  href="https://github.com/madhukarri444-hub/need-indeed"
  target="_blank"
  rel="noreferrer"
  className="btn btn-outline btn-sm"
>
  <Github size={15} /> GitHub
</a>
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-mark"><HeartPulse size={18} /></span>
            <span>Need Indeed</span>
          </div>

          <nav className="nav-tabs">
            <button
              className={`tab-btn ${tab === "requests" ? "active" : ""}`}
              onClick={() => setTab("requests")}
            >
              <HeartPulse size={15} /> Urgent Needs
            </button>
            <button
              className={`tab-btn ${tab === "post" ? "active" : ""}`}
              onClick={() => setTab("post")}
            >
              <PlusCircle size={15} /> Post a Need
            </button>
            <button
              className={`tab-btn ${tab === "donors" ? "active" : ""}`}
              onClick={() => setTab("donors")}
            >
              <Users size={15} /> Donor Directory
            </button>
            <button
              className={`tab-btn ${tab === "activity" ? "active" : ""}`}
              onClick={() => setTab("activity")}
            >
              <Clock size={15} /> Activity
            </button>
          </nav>

          <div>
            {user ? (
              <div className="btn-row">
                <span className="muted-text small">
                  {user.displayName || user.email}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => signOut(auth)}>
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setAuthOpen(true)}>
                <LogIn size={14} /> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        {tab === "requests" && (
          <>
            <section className="hero">
              <h1>Verified emergency help, when people truly need it.</h1>
              <p>
                A free, Pan-India platform connecting patients and families with blood donors, NGOs, and verified community support—built with hospital & case-number checks for real trust.
              </p>
              <div className="btn-row">
                <button className="btn btn-primary" onClick={() => setTab("post")}>
                  <PlusCircle size={16} /> Post an Urgent Need
                </button>
                <button
                  className="btn btn-outline"
                  style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.08)" }}
                  onClick={() => setTab("donors")}
                >
                  <Users size={16} /> Find a Donor
                </button>
              </div>
            </section>

            <div className="filter-bar">
              <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
                <option value="">All India (All States)</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
  <option value="Open">Active / Open Needs</option>
  <option value="Fulfilled">Fulfilled / Completed</option>
  <option value="All">All Statuses</option>
</select>

              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select value={bloodFilter} onChange={(e) => setBloodFilter(e.target.value)}>
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>

              <button className="btn btn-outline btn-sm" onClick={handleSaveSearch}>
                <Bookmark size={14} /> {saveMsg || "Save Search"}
              </button>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="empty-state">
                <h3>No urgent requests posted yet</h3>
                <p className="muted-text">
                  Be the first to post a verified blood or emergency request—it will appear live across India.
                </p>
                <button className="btn btn-primary" onClick={() => setTab("post")}>
                  Post a Need
                </button>
              </div>
            ) : (
              <div className="cards-grid">
                {filteredRequests.map((req) => (
                  <RequestCard
                    key={req.id}
                    req={req}
                    user={user}
                    onRequireAuth={() => setAuthOpen(true)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "post" && (
          <RequestForm
            user={user}
            onRequireAuth={() => setAuthOpen(true)}
            onSuccess={() => setTab("requests")}
          />
        )}

        {tab === "donors" && (
          <DonorDirectory user={user} onRequireAuth={() => setAuthOpen(true)} />
        )}

        {tab === "activity" && (
          <ActivityPanel
            user={user}
            profile={profile}
            onApplySearch={applySavedSearch}
          />
        )}
      </main>
      <footer style={{ textAlign: "center", padding: "24px 16px", color: "var(--muted)", fontSize: "0.85rem", borderTop: "1px solid var(--border)", marginTop: 32 }}>
  Built for free by Need Indeed •{" "}
  <a
    href="https://github.com/madhukarri444-hub/need-indeed"
    target="_blank"
    rel="noreferrer"
    style={{ color: "var(--red)", fontWeight: 600, textDecoration: "none" }}
  >
    View on GitHub
  </a>
</footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
        <button
  type="button"
  className="btn btn-primary"
  onClick={() => setSosOpen(true)}
  style={{
    position: "fixed",
    bottom: 20,
    right: 20,
    zIndex: 60,
    borderRadius: 999,
    padding: "14px 20px",
    boxShadow: "0 10px 25px rgba(220, 38, 38, 0.45)",
    fontSize: "0.98rem",
  }}
>
  <Siren size={18} /> SOS Broadcast
</button>

<SOSBroadcastModal
  isOpen={sosOpen}
  onClose={() => setSosOpen(false)}
  user={user}
  onRequireAuth={() => {
    setSosOpen(false);
    setAuthOpen(true);
  }}
/>
    </>
  );
}
