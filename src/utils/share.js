export function buildShareText(req) {
  return [
    `URGENT ${req.category.toUpperCase()} NEED (${req.urgency})`,
    `Patient: ${req.patientName}${req.age ? ` (${req.age} yrs)` : ""}`,
    req.bloodGroup ? `Blood Group: ${req.bloodGroup} | Units: ${req.unitsNeeded || 1}` : null,
    `Hospital: ${req.hospitalName}, ${req.city}, ${req.state}`,
    `Case / IP No.: ${req.caseNumber}`,
    `Replacement Donor Accepted: ${req.replacementAccepted ? "Yes (Any Blood Group)" : "No"}`,
    `Contact (${req.uploaderRelation || "Family"}): ${req.contactPhone}`,
    `Verified via Need Indeed`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function getWhatsAppShareUrl(req) {
  return `https://wa.me/?text=${encodeURIComponent(buildShareText(req))}`;
}

export function getTelegramShareUrl(req) {
  return `https://t.me/share/url?text=${encodeURIComponent(buildShareText(req))}`;
}

export function getTwitterShareUrl(req) {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(buildShareText(req))}`;
}

export function getInfluencerMailtoUrl(req, recipientEmails = []) {
  const subject = `[URGENT] Verified ${req.category} Need - ${req.city}, ${req.state} (Case #${req.caseNumber})`;
  const body = buildShareText(req);
  return `mailto:${recipientEmails.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}