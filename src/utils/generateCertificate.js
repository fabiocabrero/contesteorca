import jsPDF from "jspdf";
import QRCode from "qrcode";

async function loadImageAsBase64(url) {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function getParticipantValue(participant, fieldId) {
  const map = {
    nome: participant.fullName || participant.name || "",
    fullName: participant.fullName || participant.name || "",
    callsign: participant.callsign || "",
    station: participant.station || "",
  };
  return map[fieldId] || "";
}

export async function generateCertificate(participant, template) {
  if (!template?.backgroundUrl) {
    alert("Template do certificado não configurado. Contate o administrador.");
    return;
  }

  try {
    const bgBase64 = await loadImageAsBase64(template.backgroundUrl);

    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = bgBase64;
    });

    const W = template.naturalWidth || img.naturalWidth;
    const H = template.naturalHeight || img.naturalHeight;
    const isLandscape = W > H;

    const pdf = new jsPDF({
      orientation: isLandscape ? "landscape" : "portrait",
      unit: "px",
      format: [W, H],
      hotfixes: ["px_scaling"],
    });

    const ext = bgBase64.includes("image/png") ? "PNG" : "JPEG";
    pdf.addImage(bgBase64, ext, 0, 0, W, H);

    // Campos de texto
    for (const field of template.fields) {
      if (!field.visible) continue;
      if (field.id === "qrcode") continue;

      const value = getParticipantValue(participant, field.id);
      if (!value) continue;

      const x = (field.x / 100) * W;
      const y = (field.y / 100) * H;

      pdf.setFontSize(field.fontSize);
      pdf.setTextColor(field.color || "#000000");
      pdf.setFont(field.fontFamily || "helvetica", field.bold ? "bold" : "normal");
      pdf.text(value, x, y, { align: field.align || "center", baseline: "middle" });
    }

    // QR Code
    const qrField = template.fields.find((f) => f.id === "qrcode" && f.visible);
    if (qrField) {
      const certUrl = `${window.location.origin}/certificado/${participant.number}`;
      const qrDataUrl = await QRCode.toDataURL(certUrl, {
        width: 256,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      });

      const size = qrField.size || 80;
      const x = (qrField.x / 100) * W - size / 2;
      const y = (qrField.y / 100) * H - size / 2;

      pdf.addImage(qrDataUrl, "PNG", x, y, size, size);
    }

    pdf.save(`certificado-${participant.callsign || participant.number}.pdf`);

    return true;
  } catch (error) {
    console.error("Erro ao gerar certificado:", error);
    alert("Erro ao gerar o certificado. Tente novamente.");
    return false;
  }
}