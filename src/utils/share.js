export function buildShareText(req) {
  return [
    `🚨 URGENT ${req.category.toUpperCase()} NEED (${req.urgency})`,
    `Patient: ${req.patientName} (${req.age} yrs)`,
    req.bloodGroup ? `Blood Group: ${req.bloodGroup} | Units: ${req.unitsNeeded}` : null,
    `Hospital: ${req.hospitalName}, ${req.city}, ${req.state}`,
    `Case / IP No.: ${req.caseNumber}`,
    `Replacement Donor Accepted: ${req.replacementAccepted ? "Yes" : "No"}`,
    `Contact (${req.uploaderRelation}): ${req.contactPhone}`,
    `Shared via Need Indeed`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function getWhatsAppShareUrl(req) {
  return `https://wa.me/?text=${encodeURIComponent(buildShareText(req))}`;
}

export function getInfluencerMailtoUrl(req, recipientEmails = []) {
  const subject = `[URGENT] Verified ${req.category} Need - ${req.city}, ${req.state} (Case #${req.caseNumber})`;
  const body = buildShareText(req);
  return `mailto:${recipientEmails.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}