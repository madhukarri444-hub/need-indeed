import {
  doc,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import {
  MapPin,
  Hospital,
  ShieldCheck,
  Phone,
  Share2,
  Mail,
  Send,
  Trash2,
  CheckCircle2,
  HandHeart,
  RotateCcw,
} from "lucide-react";
import { db } from "../firebase";
import {
  getWhatsAppShareUrl,
  getTelegramShareUrl,
  getTwitterShareUrl,
  getInfluencerMailtoUrl,
} from "../utils/share";
import { getInfluencersForState } from "../data/influencers";
import { logUserActivity } from "../utils/activity";
import { Download } from "lucide-react";
import { downloadEmergencyPoster } from "../utils/poster";
export default function RequestCard({ req, user, onRequireAuth }) {
  const isFulfilled = req.status === "Fulfilled";
  const isOwner = user && user.uid === req.createdBy;
  const helpers = Array.isArray(req.helpers) ? req.helpers : [];
  const hasHelped = user ? helpers.includes(user.uid) : false;

  const urgencyClass = isFulfilled
    ? "badge-week"
    : req.urgency === "Critical"
    ? "badge-critical"
    : req.urgency === "Today"
    ? "badge-today"
    : "badge-week";

  const influencers = getInfluencersForState(req.state);
  const influencerEmails = influencers.map((i) => i.email);

  const handleForwardEmail = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    await logUserActivity(
      user.uid,
      "FORWARD_EMAIL",
      `Forwarded Case #${req.caseNumber} (${req.city}) to ${req.state} influencers/NGOs`
    );
    window.location.href = getInfluencerMailtoUrl(req, influencerEmails);
  };

  const handleToggleHelp = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    const ref = doc(db, "requests", req.id);
    if (hasHelped) {
      await updateDoc(ref, { helpers: arrayRemove(user.uid) });
    } else {
      await updateDoc(ref, { helpers: arrayUnion(user.uid) });
      await logUserActivity(
        user.uid,
        "PLEDGED_HELP",
        `Offered help for ${req.patientName} (Case #${req.caseNumber}, ${req.city})`
      );
    }
  };

  const handleToggleFulfilled = async () => {
    if (!isOwner) return;
    const nextStatus = isFulfilled ? "Open" : "Fulfilled";
    await updateDoc(doc(db, "requests", req.id), { status: nextStatus });
    await logUserActivity(
      user.uid,
      nextStatus === "Fulfilled" ? "MARKED_FULFILLED" : "REOPENED_NEED",
      `${nextStatus === "Fulfilled" ? "Fulfilled" : "Reopened"} request for ${req.patientName} (Case #${req.caseNumber})`
    );
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete the request for ${req.patientName}?`)) return;
    try {
      await deleteDoc(doc(db, "requests", req.id));
      await logUserActivity(
        user.uid,
        "DELETE_NEED",
        `Deleted request for ${req.patientName} (Case #${req.caseNumber})`
      );
    } catch (err) {
      alert("Could not delete post: " + err.message);
    }
  };

  return (
    <article
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: isFulfilled ? 0.72 : 1,
        borderColor: isFulfilled ? "#bbf7d0" : "var(--border)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span className={`badge ${urgencyClass}`}>
            {isFulfilled ? (
              <>
                <CheckCircle2 size={12} /> Fulfilled
              </>
            ) : (
              req.urgency
            )}
          </span>
          <span className="badge badge-verified">
            <ShieldCheck size={12} /> {req.verificationStatus || "Pending Check"}
          </span>
        </div>
        {req.bloodGroup ? (
          <span className="blood-pill" style={{ background: isFulfilled ? "#64748b" : "var(--red)" }}>
            {req.bloodGroup}
          </span>
        ) : (
          <span className="badge" style={{ background: "#f1f5f9" }}>{req.category}</span>
        )}
      </div>

      <div>
        <h3 style={{ fontSize: "1.08rem" }}>
          {req.patientName}
          {req.age ? (
            <span className="muted-text" style={{ fontWeight: 400 }}> ({req.age} yrs)</span>
          ) : null}
        </h3>
        <div className="muted-text small" style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
          <Hospital size={14} /> {req.hospitalName} • <strong>Case #{req.caseNumber}</strong>
        </div>
        <div className="muted-text small" style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
          <MapPin size={14} /> {req.city}, {req.state}
          {req.unitsNeeded ? ` • ${req.unitsNeeded} unit(s)` : ""}
        </div>
      </div>

      {req.replacementAccepted && !isFulfilled && (req.category === "Blood" || req.category === "Platelets") && (
        <div className="small" style={{ color: "#15803d", background: "#f0fdf4", padding: "6px 10px", borderRadius: 8 }}>
          Replacement donor accepted (any eligible blood group)
        </div>
      )}

      {req.notes && <p className="muted-text small">{req.notes}</p>}

      {/* Live Response Counter */}
      <div className="small" style={{ display: "flex", alignItems: "center", gap: 6, color: helpers.length > 0 ? "#15803d" : "var(--muted)" }}>
        <HandHeart size={14} />
        <span>
          {helpers.length === 0
            ? "No responses yet — be the first to help"
            : `${helpers.length} ${helpers.length === 1 ? "person" : "people"} offered to help`}
        </span>
      </div>

      <div className="btn-row" style={{ marginTop: "auto", paddingTop: 8, borderTop: "1px solid #f1f5f9" }}>
        {!isFulfilled && (
          <>
          <button
  type="button"
  className="btn btn-outline btn-sm"
  onClick={() => downloadEmergencyPoster(req)}
  title="Download PNG poster for WhatsApp Status / Groups"
>
  <Download size={13} /> Poster
</button>
            <button
              type="button"
              className={`btn btn-sm ${hasHelped ? "btn-whatsapp" : "btn-outline"}`}
              onClick={handleToggleHelp}
            >
              <HandHeart size={13} /> {hasHelped ? "Pledged to Help" : "I Can Help"}
            </button>
            <a href={`tel:${req.contactPhone}`} className="btn btn-primary btn-sm">
              <Phone size={13} /> Call
            </a>
            <a
              href={getWhatsAppShareUrl(req)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <Share2 size={13} /> WhatsApp
            </a>
            <a
              href={getTelegramShareUrl(req)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
              title="Share on Telegram"
            >
              <Send size={13} />
            </a>
            <a
              href={getTwitterShareUrl(req)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
              title="Share on X"
            >
              X
            </a>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleForwardEmail}
              title={`Forward to ${influencers.length} ${req.state} volunteer/NGO email(s)`}
            >
              <Mail size={13} /> Email NGOs
            </button>
          </>
        )}

        {isOwner && (
          <>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ color: isFulfilled ? "var(--text)" : "#15803d", borderColor: isFulfilled ? "var(--border)" : "#bbf7d0" }}
              onClick={handleToggleFulfilled}
            >
              {isFulfilled ? (
                <>
                  <RotateCcw size={13} /> Reopen
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} /> Mark Fulfilled
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ color: "#dc2626", borderColor: "#fecaca" }}
              onClick={handleDelete}
              title="Delete your post"
            >
              <Trash2 size={13} /> Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}