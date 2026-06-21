import { useState, useEffect, useRef, useCallback } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

const DEFAULT_FIELDS = [
  {
    id: "nome",
    label: "Nome do Operador",
    x: 50, y: 45,
    fontSize: 48,
    color: "#000000",
    fontFamily: "helvetica",
    bold: false,
    align: "center",
    visible: true,
  },
  {
    id: "callsign",
    label: "Indicativo",
    x: 50, y: 55,
    fontSize: 36,
    color: "#000000",
    fontFamily: "helvetica",
    bold: true,
    align: "center",
    visible: true,
  },
  {
    id: "station",
    label: "Estação",
    x: 50, y: 63,
    fontSize: 28,
    color: "#000000",
    fontFamily: "helvetica",
    bold: false,
    align: "center",
    visible: true,
  },
  {
    id: "qrcode",
    label: "QR Code",
    x: 88, y: 82,
    fontSize: 0,
    color: "#000000",
    fontFamily: "helvetica",
    bold: false,
    align: "center",
    visible: true,
    size: 100,
  },
];

export default function TemplateEditorPage() {
  const [backgroundUrl, setBackgroundUrl] = useState(null);
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [displaySize, setDisplaySize] = useState({ w: 0, h: 0 });
  const [fields, setFields] = useState(DEFAULT_FIELDS);
  const [selectedId, setSelectedId] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const editorRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);

  // Load existing template
  useEffect(() => {
    async function load() {
      try {
        const snap = await getDoc(doc(db, "settings", "certificate-template"));
        if (snap.exists()) {
          const data = snap.data();
          if (data.backgroundUrl) setBackgroundUrl(data.backgroundUrl);
          if (data.fields) setFields(data.fields);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Track image display size with ResizeObserver
  useEffect(() => {
    if (!imgRef.current) return;
    const observer = new ResizeObserver(() => {
      if (imgRef.current) {
        setDisplaySize({
          w: imgRef.current.offsetWidth,
          h: imgRef.current.offsetHeight,
        });
      }
    });
    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [backgroundUrl]);

  const scale = naturalSize.w > 0 ? displaySize.w / naturalSize.w : 1;

  async function handleUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  setUploading(true);
  try {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("key", "1291cd7ee67a86047c8c3adfe3478389"); // ← cole sua key aqui

    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!data.success) throw new Error("Falha no upload");

    setBackgroundUrl(data.data.url);
  } catch (err) {
    console.error(err);
    alert("Erro ao fazer upload da imagem.");
  } finally {
    setUploading(false);
  }
}
  

  async function handleSave() {
    if (!backgroundUrl) {
      alert("Faça upload do fundo do certificado primeiro.");
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "certificate-template"), {
        backgroundUrl,
        naturalWidth: naturalSize.w,
        naturalHeight: naturalSize.h,
        fields,
      });
      alert("Template salvo com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar template: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  // Drag logic
  const handleMouseDown = useCallback((e, fieldId) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(fieldId);
    setDragging(fieldId);
    const field = fields.find((f) => f.id === fieldId);
    dragRef.current = {
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startFieldX: field.x,
      startFieldY: field.y,
    };
  }, [fields]);

  const handleMouseMove = useCallback((e) => {
    if (!dragging || !dragRef.current || !editorRef.current) return;
    const rect = editorRef.current.getBoundingClientRect();
    const { startMouseX, startMouseY, startFieldX, startFieldY } = dragRef.current;
    const dx = ((e.clientX - startMouseX) / rect.width) * 100;
    const dy = ((e.clientY - startMouseY) / rect.height) * 100;
    const newX = Math.max(0, Math.min(100, startFieldX + dx));
    const newY = Math.max(0, Math.min(100, startFieldY + dy));
    setFields((prev) =>
      prev.map((f) => (f.id === dragging ? { ...f, x: newX, y: newY } : f))
    );
  }, [dragging]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    dragRef.current = null;
  }, []);

  const updateField = (id, key, value) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, [key]: value } : f)));
  };

  const selectedField = fields.find((f) => f.id === selectedId);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center text-2xl">
        Carregando template...
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col overflow-hidden">

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-gray-800 border-b border-gray-700 shrink-0">
        <div>
          <h1 className="text-xl font-bold">Editor de Certificado</h1>
          <p className="text-gray-400 text-xs mt-0.5">
            Arraste os campos para posicioná-los. O preview é fiel ao PDF final.
          </p>
        </div>
        <div className="flex gap-3">
          <label
            className={`cursor-pointer px-4 py-2 rounded-xl font-semibold text-sm transition ${
              uploading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {uploading ? "Enviando..." : "📁 Upload Fundo (PNG)"}
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl font-semibold text-sm disabled:opacity-50 transition"
          >
            {saving ? "Salvando..." : "💾 Salvar Template"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">

        {/* Editor canvas */}
        <div
          className="flex-1 bg-gray-950 overflow-auto flex items-center justify-center p-6"
          onClick={() => setSelectedId(null)}
        >
          {!backgroundUrl ? (
            <div className="text-center text-gray-500">
              <div className="text-6xl mb-4">🖼️</div>
              <p className="text-xl font-semibold mb-2">Nenhum fundo carregado</p>
              <p className="text-sm">Faça upload de uma imagem PNG para começar a editar</p>
            </div>
          ) : (
            <div
              ref={editorRef}
              className="relative inline-block select-none"
              style={{ cursor: dragging ? "grabbing" : "default" }}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <img
                ref={imgRef}
                src={backgroundUrl}
                alt="Fundo do certificado"
                draggable={false}
                className="block shadow-2xl"
                style={{
                  maxWidth: "100%",
                  maxHeight: "calc(100vh - 140px)",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
                onLoad={(e) => {
                  setNaturalSize({
                    w: e.target.naturalWidth,
                    h: e.target.naturalHeight,
                  });
                  setDisplaySize({
                    w: e.target.offsetWidth,
                    h: e.target.offsetHeight,
                  });
                }}
              />

              {/* Field overlays */}
              {fields
                .filter((f) => f.visible)
                .map((field) => {
                  const isSelected = selectedId === field.id;
                  const isQR = field.id === "qrcode";
                  const previewFontSize = Math.max(8, field.fontSize * scale);
                  const qrPreviewSize = (field.size || 100) * scale;

                  return (
                    <div
                      key={field.id}
                      className={`absolute cursor-grab active:cursor-grabbing`}
                      style={{
                        left: `${field.x}%`,
                        top: `${field.y}%`,
                        transform: "translate(-50%, -50%)",
                        zIndex: 10,
                        outline: isSelected
                          ? "2px solid #3b82f6"
                          : "1px dashed rgba(255,255,255,0.3)",
                        outlineOffset: "3px",
                        borderRadius: "2px",
                      }}
                      onMouseDown={(e) => handleMouseDown(e, field.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(field.id);
                      }}
                    >
                      {isQR ? (
                        <div
                          style={{
                            width: qrPreviewSize,
                            height: qrPreviewSize,
                            background: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: Math.max(8, 10 * scale),
                            color: "#000",
                            fontFamily: "monospace",
                          }}
                        >
                          QR
                        </div>
                      ) : (
                        <div
                          style={{
                            fontSize: previewFontSize,
                            color: field.color,
                            fontFamily: field.fontFamily === "times" ? "serif" : field.fontFamily === "courier" ? "monospace" : "sans-serif",
                            fontWeight: field.bold ? "bold" : "normal",
                            textAlign: field.align,
                            whiteSpace: "nowrap",
                            lineHeight: 1,
                            padding: `${2 * scale}px ${4 * scale}px`,
                          }}
                        >
                          {field.label}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Properties panel */}
        <div className="w-72 bg-gray-800 border-l border-gray-700 flex flex-col overflow-hidden shrink-0">

          {/* Field list */}
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Campos</h2>
            <div className="space-y-1">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition ${
                    selectedId === field.id
                      ? "bg-blue-600"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                  onClick={() => setSelectedId(field.id)}
                >
                  <span className="text-sm font-medium">{field.label}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateField(field.id, "visible", !field.visible);
                    }}
                    className="text-lg leading-none opacity-70 hover:opacity-100"
                    title={field.visible ? "Ocultar" : "Mostrar"}
                  >
                    {field.visible ? "👁" : "🚫"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Selected field properties */}
          <div className="flex-1 overflow-y-auto p-4">
            {!selectedField ? (
              <p className="text-gray-500 text-sm text-center mt-8">
                Clique em um campo para editar suas propriedades
              </p>
            ) : (
              <div>
                <h3 className="font-bold text-blue-400 mb-4">{selectedField.label}</h3>

                {/* Position info */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-gray-700 rounded-lg p-2 text-center">
                    <div className="text-xs text-gray-400">X</div>
                    <div className="text-sm font-mono">{selectedField.x.toFixed(1)}%</div>
                  </div>
                  <div className="bg-gray-700 rounded-lg p-2 text-center">
                    <div className="text-xs text-gray-400">Y</div>
                    <div className="text-sm font-mono">{selectedField.y.toFixed(1)}%</div>
                  </div>
                </div>

                {selectedField.id === "qrcode" ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Tamanho no PDF (px)
                      </label>
                      <input
                        type="number"
                        min={40}
                        max={300}
                        value={selectedField.size || 100}
                        onChange={(e) =>
                          updateField(selectedId, "size", Number(e.target.value))
                        }
                        className="w-full bg-gray-700 rounded-lg p-2 text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Tamanho da Fonte (px no PDF)
                      </label>
                      <input
                        type="number"
                        min={8}
                        max={200}
                        value={selectedField.fontSize}
                        onChange={(e) =>
                          updateField(selectedId, "fontSize", Number(e.target.value))
                        }
                        className="w-full bg-gray-700 rounded-lg p-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Cor</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={selectedField.color}
                          onChange={(e) =>
                            updateField(selectedId, "color", e.target.value)
                          }
                          className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <input
                          type="text"
                          value={selectedField.color}
                          onChange={(e) =>
                            updateField(selectedId, "color", e.target.value)
                          }
                          className="flex-1 bg-gray-700 rounded-lg p-2 text-sm font-mono"
                          maxLength={7}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Fonte</label>
                      <select
                        value={selectedField.fontFamily}
                        onChange={(e) =>
                          updateField(selectedId, "fontFamily", e.target.value)
                        }
                        className="w-full bg-gray-700 rounded-lg p-2 text-sm"
                      >
                        <option value="helvetica">Helvetica (Sans-serif)</option>
                        <option value="times">Times New Roman (Serif)</option>
                        <option value="courier">Courier (Monospace)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Alinhamento
                      </label>
                      <div className="flex gap-1">
                        {["left", "center", "right"].map((a) => (
                          <button
                            key={a}
                            onClick={() => updateField(selectedId, "align", a)}
                            className={`flex-1 py-1.5 rounded-lg text-sm transition ${
                              selectedField.align === a
                                ? "bg-blue-600"
                                : "bg-gray-700 hover:bg-gray-600"
                            }`}
                          >
                            {a === "left" ? "⬅" : a === "center" ? "↔" : "➡"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedField.bold}
                        onChange={(e) =>
                          updateField(selectedId, "bold", e.target.checked)
                        }
                        className="w-4 h-4 accent-blue-500"
                      />
                      <span className="text-sm">Negrito</span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Natural size info */}
          {naturalSize.w > 0 && (
            <div className="p-3 border-t border-gray-700 text-xs text-gray-500 text-center">
              Imagem: {naturalSize.w} × {naturalSize.h}px
            </div>
          )}
        </div>
      </div>
    </div>
  );
}