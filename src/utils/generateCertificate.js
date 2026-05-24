import {
  PDFDocument,
  rgb,
  StandardFonts
} from "pdf-lib";

import QRCode from "qrcode";

import {
  doc,
  getDoc
} from "firebase/firestore";

import { db } from "../firebase/firebase";

export async function generateCertificate(data) {

  try {

    const templateRef = doc(
      db,
      "settings",
      "certificateTemplate"
    );

    const templateSnap =
      await getDoc(templateRef);

    if (!templateSnap.exists()) {

      alert(
        "Template não configurado."
      );

      return;
    }

    const template =
      templateSnap.data();

    const layout =
      template.layout || {};

    const pdfBase64 =
      template.pdfBase64;

    if (!pdfBase64) {

      alert(
        "PDF base não encontrado."
      );

      return;
    }

    const base64Data =
      pdfBase64.split(",")[1];

    const binaryString =
      atob(base64Data);

    const bytes =
      Uint8Array.from(
        binaryString,
        (char) =>
          char.charCodeAt(0)
      );

    const existingPdfBytes =
      bytes.buffer;

    const pdfDoc =
      await PDFDocument.load(
        existingPdfBytes
      );

    const pages =
      pdfDoc.getPages();

    const page =
      pages[0];

    const font =
      await pdfDoc.embedFont(
        StandardFonts.Helvetica
      );

    Object.entries(layout)
      .forEach(
        ([field, config]) => {

        if (
          field === "qrcode"
        ) {
          return;
        }

        const value =
          data[field];

        if (!value) {
          return;
        }

        page.drawText(
          String(value),
          {
            x:
              config.x *
              page.getWidth(),

            y:
              page.getHeight() -
              (
                config.y *
                page.getHeight()
              ),

            size:
              config.size || 18,

            font,

            color: rgb(
              0,
              0,
              0
            )
          }
        );

      });

    if (layout.qrcode) {

      const qrUrl =
        `${window.location.origin}/certificado/${data.number}`;

      const qrImage =
        await QRCode.toDataURL(
          qrUrl
        );

      const qrBase64 =
        qrImage.split(",")[1];

      const qrBinary =
        atob(qrBase64);

      const qrBytes =
        Uint8Array.from(
          qrBinary,
          (char) =>
            char.charCodeAt(0)
        );

      const qrEmbed =
        await pdfDoc.embedPng(
          qrBytes
        );

      page.drawImage(
        qrEmbed,
        {
          x:
            layout.qrcode.x *
            page.getWidth(),

          y:
            page.getHeight() -
            (
              layout.qrcode.y *
              page.getHeight()
            ) -
            100,

          width:
            layout.qrcode.size || 100,

          height:
            layout.qrcode.size || 100
        }
      );
    }

    const pdfBytes =
      await pdfDoc.save();

    const blob =
      new Blob(
        [pdfBytes],
        {
          type:
            "application/pdf"
        }
      );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      `certificado-${data.number}.pdf`;

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    URL.revokeObjectURL(url);

  } catch (error) {

    console.error(error);

    alert(
      "Erro ao gerar certificado"
    );
  }
}