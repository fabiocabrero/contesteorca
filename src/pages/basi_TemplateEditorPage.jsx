import { useEffect, useRef, useState } from "react";

import {
  DndContext,
  useDraggable
} from "@dnd-kit/core";

import * as pdfjsLib from "pdfjs-dist";

import {
  doc,
  setDoc,
  getDoc
} from "firebase/firestore";

import { db } from "../firebase/firebase";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

function Marker({
  marker,
  index,
  updateMarker,
  setMarkers,
  pageSize
}) {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform
  } = useDraggable({
    id: marker.field
  });

  const style = {
    position: "absolute",

    left:
      (marker.x * pageSize.width) +
      (transform?.x || 0),

    top:
      (marker.y * pageSize.height) +
      (transform?.y || 0),

    zIndex: 999
  };

  return (

    <div
      ref={setNodeRef}
      style={style}
    >

      <div
        className="bg-red-600 text-white rounded shadow-xl overflow-hidden min-w-[160px]"
      >

        <div
          className="px-3 py-2 cursor-move font-semibold text-xs border-b border-red-400"
          {...listeners}
          {...attributes}
        >

          {marker.field}

        </div>

        <div className="p-2 bg-gray-900 flex items-center gap-2">

          <button
            type="button"
            onClick={(e) => {

              e.stopPropagation();

              updateMarker(
                index,
                {
                  size:
                    Math.max(
                      8,
                      marker.size - 2
                    )
                }
              );

            }}
            className="bg-gray-700 hover:bg-gray-600 w-8 h-8 rounded"
          >
            -
          </button>

          <div className="text-xs w-10 text-center">

            {marker.size}

          </div>

          <button
            type="button"
            onClick={(e) => {

              e.stopPropagation();

              updateMarker(
                index,
                {
                  size:
                    marker.size + 2
                }
              );

            }}
            className="bg-gray-700 hover:bg-gray-600 w-8 h-8 rounded"
          >
            +
          </button>

          <button
            type="button"
            onClick={(e) => {

              e.stopPropagation();

              setMarkers(
                prev =>
                  prev.filter(
                    (_, i) =>
                      i !== index
                  )
              );

            }}
            className="bg-red-800 hover:bg-red-700 px-2 py-1 rounded text-xs"
          >
            X
          </button>

        </div>

      </div>

    </div>
  );
}

export default function TemplateEditorPage() {

  const canvasRef =
    useRef(null);

  const [pdfBase64, setPdfBase64] =
    useState("");

  const [markers, setMarkers] =
    useState([]);

  const [selectedField, setSelectedField] =
    useState("");

  const [pageSize, setPageSize] =
    useState({
      width: 900,
      height: 1200
    });

  const fields = [
    {
      label: "Nome Completo",
      value: "fullName"
    },
    {
      label: "Numeral",
      value: "number"
    },
    {
      label: "Estação",
      value: "station"
    },
    {
      label: "Indicativo",
      value: "callsign"
    },
    {
      label: "WhatsApp",
      value: "whatsapp"
    },
    {
      label: "QR Code",
      value: "qrcode"
    }
  ];

  useEffect(() => {

    loadTemplate();

  }, []);

  async function loadTemplate() {

    try {

      const ref = doc(
        db,
        "artifacts",
        "projorca-a6834",
        "public",
        "data",
        "settings",
        "certificateTemplate"
      );

      const snap =
        await getDoc(ref);

      if (!snap.exists()) {
        return;
      }

      const data =
        snap.data();

      if (data.layout) {

        const loaded =
          Object.entries(
            data.layout
          ).map(
            ([field, value]) => ({
              field,
              ...value
            })
          );

        setMarkers(loaded);
      }

      if (
        data.pdfBase64 &&
        data.pdfBase64.length > 100
      ) {

        setPdfBase64(
          data.pdfBase64
        );

        await renderPdf(
          data.pdfBase64
        );
      }

    } catch (error) {

      console.error(error);

    }
  }

  async function renderPdf(base64) {

    try {

      if (!base64) {
        return;
      }

      const base64Data =
        base64.split(",")[1];

      if (!base64Data) {
        return;
      }

      const binaryString =
        atob(base64Data);

      const bytes =
        Uint8Array.from(
          binaryString,
          (char) =>
            char.charCodeAt(0)
        );

      const loadingTask =
        pdfjsLib.getDocument({
          data: bytes
        });

      const pdf =
        await loadingTask.promise;

      const page =
        await pdf.getPage(1);

      const scale = 1.5;

      const viewport =
        page.getViewport({
          scale,
          rotation: 0
        });

      const canvas =
        canvasRef.current;

      if (!canvas) {
        return;
      }

      const context =
        canvas.getContext("2d");

      canvas.width =
        viewport.width;

      canvas.height =
        viewport.height;

      setPageSize({
        width:
          viewport.width,

        height:
          viewport.height
      });

      context.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      await page.render({
        canvasContext:
          context,

        viewport
      }).promise;

    } catch (error) {

      console.error(error);

    }
  }

  function handlePdfUpload(event) {

    const file =
      event.target.files[0];

    if (!file) {
      return;
    }

    const reader =
      new FileReader();

    reader.onload =
      async function(e) {

        const base64 =
          e.target.result;

        setPdfBase64(base64);

        await renderPdf(base64);
      };

    reader.readAsDataURL(file);
  }

  function handleCanvasClick(event) {

    if (!selectedField) {

      alert(
        "Selecione um campo."
      );

      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) /
      rect.width;

    const y =
      (event.clientY - rect.top) /
      rect.height;

    const marker = {
      field: selectedField,
      x,
      y,
      size: 18
    };

    setMarkers((prev) => [

      ...prev.filter(
        (m) =>
          m.field !== selectedField
      ),

      marker

    ]);
  }

  function updateMarker(
    index,
    data
  ) {

    const updated =
      [...markers];

    updated[index] = {
      ...updated[index],
      ...data
    };

    setMarkers(updated);
  }

  function handleDragEnd(event) {

    const {
      active,
      delta
    } = event;

    setMarkers((prev) =>
      prev.map((marker) => {

        if (
          marker.field !== active.id
        ) {
          return marker;
        }

        return {

          ...marker,

          x:
            marker.x +
            (
              delta.x /
              pageSize.width
            ),

          y:
            marker.y +
            (
              delta.y /
              pageSize.height
            )

        };

      })
    );
  }

  async function saveTemplate() {

    try {

      const layout = {};

      markers.forEach((m) => {

        layout[m.field] = {
          x: m.x,
          y: m.y,
          size: m.size
        };

      });

      await setDoc(

        doc(
          db,
          "artifacts",
          "projorca-a6834",
          "public",
          "data",
          "settings",
          "certificateTemplate"
        ),

        {
          layout,
          pdfBase64,
          updatedAt:
            new Date()
        }

      );

      alert(
        "Template salvo!"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Erro ao salvar template"
      );

    }
  }

  return (

    <div className="min-h-screen bg-gray-900 text-white p-6">

      <h1 className="text-3xl font-bold mb-6">

        Editor de Certificado

      </h1>

      <div className="bg-gray-800 p-6 rounded-2xl mb-6">

        <input
          type="file"
          accept="application/pdf"
          onChange={handlePdfUpload}
          className="mb-6"
        />

        <div className="flex flex-wrap gap-3">

          {fields.map((field) => (

            <button
              key={field.value}
              type="button"
              onClick={() =>
                setSelectedField(
                  field.value
                )
              }
              className={`px-4 py-2 rounded-xl transition ${
                selectedField === field.value
                  ? "bg-blue-600"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {field.label}
            </button>

          ))}

        </div>

      </div>

      <div className="bg-gray-800 p-6 rounded-2xl overflow-auto">

        <DndContext
          onDragEnd={handleDragEnd}
        >

          <div
            className="relative inline-block border border-gray-700"
            style={{
              width: pageSize.width,
              height: pageSize.height
            }}
            onClick={handleCanvasClick}
          >

            <canvas
              ref={canvasRef}
              className="rounded-xl bg-white"
            />

            {markers.map(
              (marker, index) => (

              <Marker
                key={marker.field}
                marker={marker}
                index={index}
                updateMarker={updateMarker}
                setMarkers={setMarkers}
                pageSize={pageSize}
              />

            ))}

          </div>

        </DndContext>

      </div>

      <div className="mt-6">

        <button
          type="button"
          onClick={saveTemplate}
          className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold"
        >
          Salvar Template
        </button>

      </div>

    </div>
  );
}