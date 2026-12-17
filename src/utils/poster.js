export function downloadEmergencyPoster(req) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, height);

  // Top Red Banner
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 0, width, 240);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`URGENT ${String(req.category || "BLOOD").toUpperCase()} NEED`, width / 2, 105);

  ctx.font = "600 30px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillStyle = "#fecaca";
  ctx.fillText(`Priority: ${req.urgency || "Critical"}  •  Verified Case`, width / 2, 165);

  // Main White Card
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(70, 290, width - 140, 820, 28);
  ctx.fill();
  ctx.stroke();

  // Blood Group / Category Badge
  const badgeText = req.bloodGroup ? `${req.bloodGroup}` : req.category;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.roundRect(width / 2 - 140, 340, 280, 120, 24);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 72px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, width / 2, 425);

  // Patient Details
  ctx.textAlign = "left";
  const left = 130;
  let y = 550;

  const drawRow = (label, value) => {
    ctx.fillStyle = "#64748b";
    ctx.font = "600 28px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText(label, left, y);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 36px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    const text = String(value || "-");
    const clipped = text.length > 34 ? text.slice(0, 34) + "..." : text;
    ctx.fillText(clipped, left, y + 48);
    y += 112;
  };

  drawRow("PATIENT", `${req.patientName}${req.age ? ` (${req.age} yrs)` : ""}`);
  drawRow("HOSPITAL", req.hospitalName);
  drawRow("LOCATION", `${req.city}, ${req.state}`);
  drawRow("CASE / IP NO.", `#${req.caseNumber}`);

  // Replacement Donor Note
  if (req.replacementAccepted && (req.category === "Blood" || req.category === "Platelets")) {
    ctx.fillStyle = "#f0fdf4";
    ctx.beginPath();
    ctx.roundRect(left, y - 20, width - 260, 74, 16);
    ctx.fill();

    ctx.fillStyle = "#15803d";
    ctx.font = "bold 28px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Replacement Donor Accepted (Any Blood Group)", width / 2, y + 27);
  }

  // Contact Bar
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(70, 1140, width - 140, 130, 22);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 26px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText(`CALL / WHATSAPP (${req.uploaderRelation || "Family"})`, width / 2, 1188);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 50px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText(req.contactPhone || "See Need Indeed", width / 2, 1244);

  // Footer
  ctx.fillStyle = "#64748b";
  ctx.font = "600 24px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText("Generated via Need Indeed  •  Please share to save a life", width / 2, 1315);

  // Trigger Download
  const link = document.createElement("a");
  const safeName = String(req.patientName || "request").replace(/[^a-z0-9]/gi, "_").toLowerCase();
  link.download = `need-indeed-${safeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}