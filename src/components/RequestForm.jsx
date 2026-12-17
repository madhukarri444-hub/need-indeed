import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ShieldCheck, Send } from "lucide-react";
import { db } from "../firebase";
import { INDIAN_STATES, BLOOD_GROUPS, CATEGORIES } from "../data/influencers";
import { logUserActivity } from "../utils/activity";

export default function RequestForm({ user, onSuccess, onRequireAuth }) {
  const [form, setForm] = useState({
    category: "Blood",
    bloodGroup: "O+",
    unitsNeeded: 1,
    urgency: "Critical",
    patientName: "",
    age: "",
    hospitalName: "",
    state: "Andhra Pradesh",
    city: "",
    caseNumber: "",
    uploaderRelation: "Family",
    contactPhone: "",
    replacementAccepted: true,
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth();
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const needsBloodGroup = form.category === "Blood" || form.category === "Platelets";
      await addDoc(collection(db, "requests"), {
        ...form,
        bloodGroup: needsBloodGroup ? form.bloodGroup : "",
        unitsNeeded: needsBloodGroup ? Number(form.unitsNeeded) || 1 : null,
        age: form.age ? Number(form.age) : null,
        verificationStatus: form.caseNumber.trim().length >= 3 ? "Community Verified" : "Pending Check",
        status: "Open",
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await logUserActivity(
        user.uid,
        "POST_NEED",
        `Posted ${form.category} need for ${form.patientName} at ${form.hospitalName}, ${form.city}`
      );
      setDone(true);
      setTimeout(() => {
        setDone(false);
        onSuccess?.();
      }, 1000);
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setSubmitting(false);
    }
  };

  const showBloodFields = form.category === "Blood" || form.category === "Platelets";

  return (
    <section className="card" style={{ marginTop: 16 }}>
      <div className="card-header-row">
        <ShieldCheck size={20} className="text-red" />
        <h3>Post a Verified Urgent Need</h3>
      </div>
      <p className="muted-text" style={{ marginBottom: 16 }}>
        Mandatory hospital and case/IP number details help verify genuineness so donors and influencers across India can trust and share your request.
      </p>

      <form onSubmit={handleSubmit} className="form-stack">
        <div className="form-grid">
          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={(e) => update("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Urgency</span>
            <select value={form.urgency} onChange={(e) => update("urgency", e.target.value)}>
              <option value="Critical">Critical (Immediate)</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
            </select>
          </label>

          {showBloodFields && (
            <>
              <label className="field">
                <span>Blood Group</span>
                <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Units Needed</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.unitsNeeded}
                  onChange={(e) => update("unitsNeeded", e.target.value)}
                />
              </label>
            </>
          )}
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Patient Full Name *</span>
            <input
              type="text"
              required
              placeholder="e.g. Rajeshwar Rao"
              value={form.patientName}
              onChange={(e) => update("patientName", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Patient Age</span>
            <input
              type="number"
              min={0}
              max={120}
              placeholder="e.g. 42"
              value={form.age}
              onChange={(e) => update("age", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Hospital Name *</span>
            <input
              type="text"
              required
              placeholder="e.g. King George Hospital (KGH)"
              value={form.hospitalName}
              onChange={(e) => update("hospitalName", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Case / Admission / IP No. *</span>
            <input
              type="text"
              required
              placeholder="e.g. IP-2026-4812"
              value={form.caseNumber}
              onChange={(e) => update("caseNumber", e.target.value)}
            />
          </label>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>State *</span>
            <select value={form.state} onChange={(e) => update("state", e.target.value)}>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>City / District *</span>
            <input
              type="text"
              required
              placeholder="e.g. Visakhapatnam"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Your Relation to Patient *</span>
            <input
              type="text"
              required
              placeholder="e.g. Brother / Friend / Volunteer"
              value={form.uploaderRelation}
              onChange={(e) => update("uploaderRelation", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Contact Phone Number *</span>
            <input
              type="tel"
              required
              placeholder="e.g. 9876543210"
              value={form.contactPhone}
              onChange={(e) => update("contactPhone", e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Additional Details (Optional)</span>
          <textarea
            rows={2}
            placeholder="Ward number, doctor reference, timing, or specific requirements..."
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </label>

        {showBloodFields && (
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.replacementAccepted}
              onChange={(e) => update("replacementAccepted", e.target.checked)}
            />
            <span>Hospital accepts replacement donors (any eligible blood group in exchange)</span>
          </label>
        )}

        {error && <div className="alert-error">{error}</div>}
        {done && <div className="alert-success">Request published live across India!</div>}

        <div className="btn-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} />
            {submitting ? "Publishing..." : user ? "Publish Verified Request" : "Sign In & Publish"}
          </button>
        </div>
      </form>
    </section>
  );
}