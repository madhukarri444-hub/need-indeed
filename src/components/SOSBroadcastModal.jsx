import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
  Siren,
  X,
  Share2,
  Send,
  Mail,
  Copy,
  Check,
  Download,
  ExternalLink,
} from "lucide-react";
import { db } from "../firebase";
import {
  INDIAN_STATES,
  BLOOD_GROUPS,
  CATEGORIES,
  getInfluencersForState,
} from "../data/influencers";
import {
  buildShareText,
  getWhatsAppShareUrl,
  getTelegramShareUrl,
  getTwitterShareUrl,
  getInfluencerMailtoUrl,
} from "../utils/share";
import { downloadEmergencyPoster } from "../utils/poster";
import { logUserActivity } from "../utils/activity";

export default function SOSBroadcastModal({ isOpen, onClose, user, onRequireAuth }) {
  const [step, setStep] = useState("form"); // "form" | "broadcast"
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submittedReq, setSubmittedReq] = useState(null);

  const [form, setForm] = useState({
    category: "Blood",
    bloodGroup: "O+",
    unitsNeeded: 1,
    urgency: "Critical",
    patientName: "",
    hospitalName: "",
    caseNumber: "",
    state: "Andhra Pradesh",
    city: "",
    contactPhone: "",
    uploaderRelation: "Family",
    replacementAccepted: true,
  });

  if (!isOpen) return null;

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleLaunchSOS = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        unitsNeeded: Number(form.unitsNeeded) || 1,
        verificationStatus:
          form.caseNumber.trim().length >= 3 ? "Community Verified" : "Pending Check",
        status: "Open",
        helpers: [],
      };

      // Save to Firestore if signed in
      if (user) {
        await addDoc(collection(db, "requests"), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
        await logUserActivity(
          user.uid,
          "SOS_BROADCAST",
          `Launched SOS Broadcast for ${payload.patientName} (${payload.city}, Case #${payload.caseNumber})`
        );
      }

      // Copy message immediately so user can paste into any DM or group
      const text = buildShareText(payload);
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text).catch(() => {});
        setCopied(true);
      }

      // Auto-download PNG poster for WhatsApp Status / Instagram Story
      downloadEmergencyPoster(payload);

      setSubmittedReq(payload);
      setStep("broadcast");
    } finally {
      setSaving(false);
    }
  };

  const handleNativeShare = async () => {
    if (!submittedReq) return;
    const text = buildShareText(submittedReq);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `URGENT ${submittedReq.category} NEED`,
          text,
        });
      } catch {
        // User closed share sheet
      }
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      alert("Emergency message copied! Paste it into WhatsApp, Instagram, or X.");
    }
  };

  const influencers = submittedReq ? getInfluencersForState(submittedReq.state) : [];
  const influencerEmails = influencers.map((i) => i.email);

  const resetAndClose = () => {
    setStep("form");
    setSubmittedReq(null);
    setCopied(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={resetAndClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 560, maxHeight: "92vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <Siren size={22} className="text-red" />
            <h3>
              {step === "form"
                ? "One-Click SOS Broadcast"
                : "SOS Ready — Blast to All Platforms"}
            </h3>
          </div>
          <button className="icon-btn" onClick={resetAndClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {step === "form" ? (
          <form onSubmit={handleLaunchSOS} className="form-stack">
            <p className="muted-text small">
              Enter the patient details once. Clicking <strong>Launch SOS Broadcast</strong> will
              save the request, copy the formatted message, download a WhatsApp PNG poster, and
              open your multi-platform sharing launchpad.
            </p>

            {!user && (
              <div className="alert-error" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span>Sign in to also publish live on the Request Board.</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={onRequireAuth}>
                  Sign In
                </button>
              </div>
            )}

            <div className="form-grid">
              <label className="field">
                <span>Need Category</span>
                <select value={form.category} onChange={(e) => update("category", e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              {(form.category === "Blood" || form.category === "Platelets") && (
                <label className="field">
                  <span>Blood Group</span>
                  <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </label>
              )}

              <label className="field">
                <span>Patient Name *</span>
                <input
                  required
                  placeholder="e.g. Rajeshwar Rao"
                  value={form.patientName}
                  onChange={(e) => update("patientName", e.target.value)}
                />
              </label>

              <label className="field">
                <span>Hospital Name *</span>
                <input
                  required
                  placeholder="e.g. KGH Visakhapatnam"
                  value={form.hospitalName}
                  onChange={(e) => update("hospitalName", e.target.value)}
                />
              </label>

              <label className="field">
                <span>Case / IP No. *</span>
                <input
                  required
                  placeholder="e.g. IP-2026-4812"
                  value={form.caseNumber}
                  onChange={(e) => update("caseNumber", e.target.value)}
                />
              </label>

              <label className="field">
                <span>Contact Phone *</span>
                <input
                  required
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={form.contactPhone}
                  onChange={(e) => update("contactPhone", e.target.value)}
                />
              </label>

              <label className="field">
                <span>State</span>
                <select value={form.state} onChange={(e) => update("state", e.target.value)}>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>City / District *</span>
                <input
                  required
                  placeholder="e.g. Visakhapatnam"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                />
              </label>
            </div>

            <button type="submit" className="btn btn-primary full-width" disabled={saving}>
              <Siren size={16} />
              {saving ? "Preparing Broadcast..." : "Launch SOS Broadcast Now"}
            </button>
          </form>
        ) : (
          <div className="form-stack">
            <div className="alert-success">
              Message copied to clipboard & WhatsApp PNG poster downloaded! Tap any button below to send immediately.
            </div>

            {/* Best on mobile: opens OS Share Sheet with WhatsApp, Instagram, Telegram, SMS, X */}
            <button type="button" className="btn btn-primary full-width" onClick={handleNativeShare}>
              <Share2 size={16} /> Share to All Apps (Mobile Share Sheet)
            </button>

            <div className="form-grid">
              <a
                href={getWhatsAppShareUrl(submittedReq)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp"
              >
                <Share2 size={15} /> WhatsApp Groups
              </a>
              <a
                href={getTelegramShareUrl(submittedReq)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                <Send size={15} /> Telegram
              </a>
              <a
                href={getTwitterShareUrl(submittedReq)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
              >
                Post on X (Twitter)
              </a>
              <a
                href={getInfluencerMailtoUrl(submittedReq, influencerEmails)}
                className="btn btn-outline"
              >
                <Mail size={15} /> Email {submittedReq.state} NGOs
              </a>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => downloadEmergencyPoster(submittedReq)}
              >
                <Download size={15} /> Re-download Poster
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(buildShareText(submittedReq));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied!" : "Copy Message"}
              </button>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <div className="small" style={{ fontWeight: 700, marginBottom: 6 }}>
                DM Local Volunteers & Influencers (paste copied message):
              </div>
              <div className="btn-row">
                <a
                  href="https://www.instagram.com/direct/inbox/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <ExternalLink size={12} /> Open Instagram DMs
                </a>
                <a
                  href="https://www.facebook.com/messages/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <ExternalLink size={12} /> Open Messenger
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}