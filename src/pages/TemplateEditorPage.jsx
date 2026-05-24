import {
  useEffect,
  useRef,
  useState
} from "react";

import { Rnd }
  from "react-rnd";

import * as pdfjsLib
  from "pdfjs-dist";

import {
  doc,
  setDoc,
  getDoc
} from "firebase/firestore";

import {
  db
} from "../firebase/firebase";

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

  return (

    <Rnd

      bounds="parent"

      dragGrid={[1, 1]}

      resizeGrid={[1, 1]}

      enableResizing={true}

      disableDragging={false}

      size={{

        width:

          marker.width ||

          (
            marker.field ===
            "qrcode"

              ? marker.size

              : 320
          ),

        height:

          marker.height ||

          (
            marker.field ===
            "qrcode"

              ? marker.size

              : marker.size + 40
          )

      }}

      position={{

        x:
          marker.x *
          pageSize.width,

        y:
          marker.y *
          pageSize.height

      }}

      onDragStop={(
        e,
        d
      ) => {

        let newX =
          d.x;

        let newY =
          d.y;

        const snap = 10;

        if (

          Math.abs(
            (
              d.x + 100
            ) -

            (
              pageSize.width / 2
            )
          ) < snap

        ) {

          newX =
            (
              pageSize.width / 2
            ) - 100;

        }

        if (

          Math.abs(
            (
              d.y + 20
            ) -

            (
              pageSize.height / 2
            )
          ) < snap

        ) {

          newY =
            (
              pageSize.height / 2
            ) - 20;

        }

        updateMarker(
          index,
          {

            x:
              newX /
              pageSize.width,

            y:
              newY /
              pageSize.height

          }
        );

      }}

      onResizeStop={(
        e,
        direction,
        ref,
        delta,
        position
      ) => {

        updateMarker(
          index,
          {

            width:
              parseInt(
                ref.style.width
              ),

            height:
              parseInt(
                ref.style.height
              ),

            size:

              marker.field ===
              "qrcode"

                ? parseInt(
                    ref.style.width
                  )

                : marker.size,

            x:
              position.x /
              pageSize.width,

            y:
              position.y /
              pageSize.height

          }
        );

      }}

      className="
        border-2
        border-dashed
        border-blue-500
        rounded-2xl
        overflow-hidden
        shadow-2xl
        bg-blue-950/80
      "
    >

      <div className="
        h-full
        flex
        flex-col
      ">

        <div className="
          bg-blue-700
          px-3
          py-2
          text-xs
          font-bold
          flex
          items-center
          justify-between
        ">

          <span>

            {marker.field}

          </span>

          <span>

            {
              Math.round(
                marker.x *
                pageSize.width
              )
            }

            {" , "}

            {
              Math.round(
                marker.y *
                pageSize.height
              )
            }

          </span>

        </div>
          
                <div className="
          flex-1
          p-3
          flex
          flex-col
          gap-3
        ">

          <div>

            <div className="
              text-xs
              text-gray-300
              mb-1
            ">

              Tamanho

            </div>

            <input
              type="range"
              min="8"
              max="120"
              value={marker.size}
              onChange={(e) => {

                updateMarker(
                  index,
                  {
                    size:
                      Number(
                        e.target.value
                      )
                  }
                );

              }}
              className="w-full"
            />

            <div className="
              text-center
              text-sm
              mt-1
            ">

              {marker.size}px

            </div>

          </div>

          {

            marker.field !==
            "qrcode"

            && (

              <div>

                <div className="
                  text-xs
                  text-gray-300
                  mb-1
                ">

                  Estilo

                </div>

                <select

                  value={
                    marker.fontWeight ||
                    "normal"
                  }

                  onChange={(e) => {

                    updateMarker(
                      index,
                      {
                        fontWeight:
                          e.target.value
                      }
                    );

                  }}

                  className="
                    w-full
                    bg-gray-800
                    rounded-xl
                    p-2
                  "
                >

                  <option value="normal">

                    Normal

                  </option>

                  <option value="bold">

                    Negrito

                  </option>

                </select>

              </div>

            )

          }

          <div>

            <div className="
              text-xs
              text-gray-300
              mb-1
            ">

              Preview

            </div>

            <div

              className="
                bg-white
                rounded-xl
                flex
                items-start
                justify-start
                pt-2
                pl-2
                text-black
                overflow-hidden
              "

              style={{

                width: "100%",

                height:

                  marker.field ===
                  "qrcode"

                    ? marker.size

                    : marker.size + 20,

                fontSize:

                  marker.field ===
                  "qrcode"

                    ? undefined

                    : marker.size,

                fontWeight:
                  marker.fontWeight ||
                  "normal"

              }}
            >

              {

                marker.field ===
                "fullName"

                  ? "FABIO CABRERO"

                : marker.field ===
                  "number"

                  ? "123"

                : marker.field ===
                  "callsign"

                  ? "PU2XXX"

                : marker.field ===
                  "station"

                  ? "ITU"

                : marker.field ===
                  "whatsapp"

                  ? "(11) 99999-9999"

                : marker.field ===
                  "qrcode"

                  ? "QR"

                : marker.field

              }

            </div>

          </div>

          <button

            type="button"

            onClick={() => {

              setMarkers(
                prev =>
                  prev.filter(
                    (_, i) =>
                      i !== index
                  )
              );

            }}

            className="
              bg-red-700
              hover:bg-red-600
              py-2
              rounded-xl
              font-semibold
            "
          >

            Remover Campo

          </button>

        </div>

      </div>

    </Rnd>

  );
}


export default function
TemplateEditorPage() {

  const canvasRef =
    useRef(null);

  const [pdfBase64,
    setPdfBase64] =
      useState("");

  const [markers,
    setMarkers] =
      useState([]);

  const [selectedField,
    setSelectedField] =
      useState("");

  const [pageSize,
    setPageSize] =
      useState({

        width: 900,
        height: 1200

      });

  useEffect(() => {

    loadTemplate();

  }, []);

  async function
  loadTemplate() {

    try {

      const ref = doc(

        db,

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

        setMarkers(
          loaded
        );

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

      console.error(
        error
      );

    }
  }

  async function
  renderPdf(base64) {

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

      console.error(
        error
      );

    }
  }


  
    function
  handlePdfUpload(
    event
  ) {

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

        setPdfBase64(
          base64
        );

        await renderPdf(
          base64
        );

      };

    reader.readAsDataURL(
      file
    );
  }

  function
  addMarker() {

    if (!selectedField) {

      alert(
        "Selecione um campo."
      );

      return;

    }

    const marker = {

      field:
        selectedField,

      x: 0.2,
      y: 0.2,

      size:

        selectedField ===
        "qrcode"

          ? 140

          : 32,

      width:

        selectedField ===
        "qrcode"

          ? 140

          : 320,

      height:

        selectedField ===
        "qrcode"

          ? 140

          : 80,

      fontWeight:
        "normal"

    };

    setMarkers((prev) => [

      ...prev.filter(
        (m) =>
          m.field !==
          selectedField
      ),

      marker

    ]);

  }

  function
  updateMarker(
    index,
    data
  ) {

    const updated =
      [...markers];

    updated[index] = {

      ...updated[index],

      ...data

    };

    setMarkers(
      updated
    );

  }

  async function
  saveTemplate() {

    try {

      const layout = {};

      markers.forEach((m) => {

        layout[m.field] = {

          x: m.x,
          y: m.y,

          size:
            m.size,

          width:
            m.width,

          height:
            m.height,

          fontWeight:
            m.fontWeight ||
            "normal"

        };

      });

      await setDoc(

        doc(
          db,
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

      console.error(
        error
      );

      alert(
        "Erro ao salvar template"
      );

    }
  }

  return (

    <div className="
      min-h-screen
      bg-gray-900
      text-white
      p-6
    ">

      <h1 className="
        text-4xl
        font-bold
        mb-6
      ">

        Editor Profissional
        de Certificado

      </h1>

      <div className="
        bg-gray-800
        p-6
        rounded-3xl
        mb-6
      ">

        <input
          type="file"
          accept="application/pdf"
          onChange={handlePdfUpload}
          className="mb-6"
        />

        <div className="
          flex
          flex-wrap
          gap-3
          mb-4
        ">

          {[
            "fullName",
            "number",
            "station",
            "callsign",
            "whatsapp",
            "qrcode"
          ].map((field) => (

            <button

              key={field}

              type="button"

              onClick={() =>
                setSelectedField(field)
              }

              className={`
                px-5
                py-3
                rounded-2xl
                font-semibold

                ${

                  selectedField === field

                    ? "bg-blue-600"

                    : "bg-gray-700 hover:bg-gray-600"

                }
              `}
            >

              {field}

            </button>

          ))}

          <button

            type="button"

            onClick={addMarker}

            className="
              bg-green-600
              hover:bg-green-700
              px-5
              py-3
              rounded-2xl
              font-semibold
            "
          >

            Adicionar Campo

          </button>

        </div>

      </div>

      <div className="
        bg-gray-800
        p-6
        rounded-3xl
        overflow-auto
      ">

        <div

          className="
            relative
            inline-block
            border-4
            border-blue-600
            shadow-2xl
          "

          style={{

            width:
              pageSize.width,

            height:
              pageSize.height

          }}
        >

          <canvas
            ref={canvasRef}
            className="
              rounded-xl
              bg-white
            "
          />

          {markers.map(
            (
              marker,
              index
            ) => (

            <Marker

              key={marker.field}

              marker={marker}

              index={index}

              updateMarker={
                updateMarker
              }

              setMarkers={
                setMarkers
              }

              pageSize={
                pageSize
              }

            />

          ))}

        </div>

      </div>

      <div className="mt-6">

        <button

          type="button"

          onClick={saveTemplate}

          className="
            bg-green-600
            hover:bg-green-700
            px-8
            py-4
            rounded-2xl
            font-bold
            text-lg
          "
        >

          Salvar Template

        </button>

      </div>

    </div>

  );
}
