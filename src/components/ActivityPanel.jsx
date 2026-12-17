import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  doc,
  updateDoc,
  arrayRemove,
} from "firebase/firestore";
import { Bookmark, Clock, Trash2, Search } from "lucide-react";
import { db } from "../firebase";

export default function ActivityPanel({ user, profile, onApplySearch }) {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "activity"),
      orderBy("createdAt", "desc"),
      limit(25)
    );
    const unsub = onSnapshot(q, (snap) => {
      setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  const removeSavedSearch = async (searchObj) => {
    if (!user) return;
    await updateDoc(doc(db, "users", user.uid), {
      savedSearches: arrayRemove(searchObj),
    });
  };

  if (!user) {
    return (
      <div className="empty-state">
        <Clock size={32} className="muted-icon" />
        <h3>Sign in to view your saved searches & activity</h3>
        <p className="muted-text">
          Every revealed donor number, posted request, and saved search is tracked here for safety and quick access.
        </p>
      </div>
    );
  }

  const savedSearches = profile?.savedSearches || [];

  return (
    <div className="two-col-grid">
      {/* Saved Searches */}
      <section className="card">
        <div className="card-header-row">
          <Bookmark size={18} className="text-red" />
          <h3>Saved Searches</h3>
        </div>
        {savedSearches.length === 0 ? (
          <p className="muted-text">
            No saved searches yet. Use the filter bar on the Request Board and click "Save Search".
          </p>
        ) : (
          <div className="stack-list">
            {savedSearches.map((s, idx) => (
              <div key={idx} className="saved-search-item">
                <div>
                  <strong>{s.label}</strong>
                  <div className="muted-text small">
                    {s.state || "All India"} • {s.category || "All Categories"}
                    {s.bloodGroup ? ` • ${s.bloodGroup}` : ""}
                  </div>
                </div>
                <div className="btn-row">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => onApplySearch(s)}
                  >
                    <Search size={14} /> Run
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => removeSavedSearch(s)}
                    aria-label="Delete saved search"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Activity Log */}
      <section className="card">
        <div className="card-header-row">
          <Clock size={18} className="text-red" />
          <h3>Recent Activity Log</h3>
        </div>
        {logs.length === 0 ? (
          <p className="muted-text">Your recent actions will appear here.</p>
        ) : (
          <div className="stack-list">
            {logs.map((log) => (
              <div key={log.id} className="activity-item">
                <span className="activity-badge">{log.type.replaceAll("_", " ")}</span>
                <div className="activity-body">
                  <span>{log.details}</span>
                  <span className="muted-text small">
                    {log.createdAt?.toDate
                      ? log.createdAt.toDate().toLocaleString()
                      : "Just now"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}