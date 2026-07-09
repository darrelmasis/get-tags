import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { FileUp, Download, LayoutGrid, Type, Square } from "lucide-react"
import NameItem from "./components/NameItem";
import Button from "./components/Button";
import CardPreview from "./components/CardPreview";
import PrintLayout from "./components/PrintLayout";
import ImportNames from "./components/ImportNames";
import useLocalStorage from "./hooks/useLocalStorage";
import { FONTS, loadGoogleFont } from "./fonts";
import {
  countFilled,
  setCard,
  addToFirstEmpty,
  CARDS_PER_PAGE,
  importIntoPages,
  addPage as addPageToState,
  removeLastPage,
  clearPages,
} from "./lib/pages";

function App() {
  const [pages, setPages] = useLocalStorage("fichas-pages", [[]]);
  const [currentPage, setCurrentPage] = useState(0);
  const [showImport, setShowImport] = useState(false);
  const [fontIndex, setFontIndex] = useLocalStorage("fichas-font-v2", 1)
  const [borderRadius, setBorderRadius] = useLocalStorage("fichas-radius", 24)
  const [showBorders, setShowBorders] = useLocalStorage("fichas-borders", true)
  const [borderStyle, setBorderStyle] = useLocalStorage("fichas-border-style", "solid")
  const [sidebarOpen, setSidebarOpen] = useLocalStorage("fichas-sidebar", true)
  const [sidebarWidth, setSidebarWidth] = useLocalStorage("fichas-sidebar-width", 224)
  const printRef = useRef(null);

  const totalFilled = countFilled(pages)

  const editName = (absIndex, newName) => {
    setPages((prev) => setCard(prev, absIndex, newName))
  }

  const removeName = (absIndex) => {
    editName(absIndex, '')
  }

  const addName = (name) => {
    if (!name.trim()) return
    const value = name.trim().toUpperCase()
    const flat = pages.flat()
    let target = flat.findIndex((n) => !(n && n.trim()))
    if (target === -1) target = flat.length
    setPages((prev) => addToFirstEmpty(prev, value))
    setCurrentPage(Math.floor(target / CARDS_PER_PAGE))
  }

  const importNames = (newNames) => {
    setPages((prev) => importIntoPages(prev, newNames))
  }

  const addPage = () => {
    setPages((prev) => addPageToState(prev))
    setCurrentPage(pages.length)
  }

  const removePage = () => {
    setPages((prev) => removeLastPage(prev))
  }

  const clearAll = () => {
    if (confirm("¿Eliminar todos los nombres?")) {
      setPages(clearPages())
      setCurrentPage(0)
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape", unit: "in", format: "letter" });

    const area = document.getElementById("print-area");
    if (!area) return;

    // Capture the real rendered pages so the PDF matches the screen (WYSIWYG)
    try {
      const { default: html2canvas } = await import("html2canvas");
      const prevVisibility = area.style.visibility;
      area.style.visibility = "visible";
      try {
        const pageEls = area.querySelectorAll(".print-page");
        for (let i = 0; i < pageEls.length; i++) {
          const canvas = await html2canvas(pageEls[i], {
            scale: 2,
            backgroundColor: "#ffffff",
            logging: false,
            onclone: (clonedDoc) => {
              clonedDoc.querySelectorAll(".card.is-empty").forEach((el) => {
                el.style.border = "none";
                el.style.background = "transparent";
                el.style.boxShadow = "none";
              });
            },
          });
          if (i > 0) doc.addPage();
          doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, 11, 8.5);
        }
        doc.save("fichas.pdf");
        return;
      } finally {
        area.style.visibility = prevVisibility;
      }
    } catch (err) {
      console.error("No se pudo generar el PDF con html2canvas:", err);
    }

    // Fallback: text-only rendering
    const pagesData = pages.length ? pages : [[]];
    for (let p = 0; p < pagesData.length; p++) {
      if (p > 0) doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 3; col++) {
          const idx = row * 3 + col;
          const name = pagesData[p][idx] || "";
          if (!name) continue;
          let fontSize = 36;
          doc.setFontSize(fontSize);
          while (doc.getTextWidth(name) > 3.2 && fontSize > 10) {
            fontSize -= 1;
            doc.setFontSize(fontSize);
          }
          doc.text(name, 0.6 + col * 3.346 + 1.673, 0.4 + row * 1.575 + 0.787, {
            align: "center",
            baseline: "middle",
          });
        }
      }
    }
    doc.save("fichas.pdf");
  };

  // Reset current page if it falls outside the available pages
  useEffect(() => {
    if (currentPage >= pages.length && pages.length > 0) {
      setCurrentPage(pages.length - 1);
    }
  }, [pages, currentPage]);

  useEffect(() => {
    loadGoogleFont(FONTS[fontIndex]);
  }, [fontIndex]);

  const dragStartX = useRef(null)
  const dragStartWidth = useRef(null)
  const [dragging, setDragging] = useState(false)
  const MIN_WIDTH = 180
  const MAX_WIDTH = 420
  const COLLAPSE_THRESHOLD = 64
  const CLICK_THRESHOLD = 6

  const onNotchPointerDown = (e) => {
    e.preventDefault()
    dragStartX.current = e.clientX
    dragStartWidth.current = sidebarOpen ? sidebarWidth : 0
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const applyDrag = (clientX) => {
    const delta = clientX - dragStartX.current
    let newWidth
    if (sidebarOpen) {
      newWidth = dragStartWidth.current - delta
    } else {
      newWidth = -delta
    }
    if (newWidth <= COLLAPSE_THRESHOLD) {
      setSidebarOpen(false)
    } else {
      setSidebarOpen(true)
      setSidebarWidth(Math.min(Math.max(newWidth, MIN_WIDTH), MAX_WIDTH))
    }
  }

  const onNotchPointerMove = (e) => {
    if (dragStartX.current === null) return
    e.preventDefault()
    applyDrag(e.clientX)
  }

  const onNotchPointerUp = (e) => {
    if (dragStartX.current === null) return
    const delta = e.clientX - dragStartX.current
    if (Math.abs(delta) <= CLICK_THRESHOLD) {
      setSidebarOpen(!sidebarOpen)
    } else {
      applyDrag(e.clientX)
    }
    dragStartX.current = null
    dragStartWidth.current = null
    setDragging(false)
  }

  const onNotchPointerCancel = () => {
    dragStartX.current = null
    dragStartWidth.current = null
    setDragging(false)
  }

  const currentFont = FONTS[fontIndex];

  const RADIUS_PRESETS = [
    { label: "Recto", value: 0 },
    { label: "S", value: 8 },
    { label: "M", value: 16 },
    { label: "L", value: 24 },
    { label: "XL", value: 40 },
  ];

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
      <div className="flex flex-1 min-h-0">
        {/* Main content - Preview */}
        <main className="no-print flex-1 min-w-0 p-4 sm:p-6 flex flex-col">
          <CardPreview
            pages={pages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onEdit={editName}
            onAddName={addName}
            onPrint={handlePrint}
            canPrint={totalFilled > 0}
            onAddPage={addPage}
            onRemovePage={removePage}
            pagesLength={pages.length}
            fontFamily={currentFont.family}
            borderRadius={borderRadius}
            showBorders={showBorders}
            borderStyle={borderStyle}
          />
        </main>

        {/* Notch + Sidebar */}
        <div className="flex shrink-0">
          <div className="no-print flex items-center">
            <button
              onPointerDown={onNotchPointerDown}
              onPointerMove={onNotchPointerMove}
              onPointerUp={onNotchPointerUp}
              onPointerCancel={onNotchPointerCancel}
              className="w-4 h-20 bg-slate-100 hover:bg-slate-200 border border-slate-300 flex flex-col items-center justify-center transition-colors rounded-l-md z-10 cursor-col-resize"
              style={{ touchAction: 'none', userSelect: 'none', cursor: 'col-resize' }}
              aria-label={sidebarOpen ? "Ocultar lista de nombres" : "Mostrar lista de nombres"}
              aria-pressed={sidebarOpen}
            >
              <div className="flex flex-col gap-[3px] pointer-events-none">
                <div className="w-[3px] h-[3px] rounded-full bg-slate-500" />
                <div className="w-[3px] h-[3px] rounded-full bg-slate-500" />
                <div className="w-[3px] h-[3px] rounded-full bg-slate-500" />
              </div>
            </button>
          </div>

          {sidebarOpen && (
            <aside
              className="bg-white flex flex-col border-slate-200 shrink-0 no-print"
              style={{ width: `${sidebarWidth}px` }}
            >
              {/* Toolbar */}
              <div className="p-4 border-b border-slate-200 flex flex-col gap-4 bg-slate-50/70">

                {/* Fuente */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="font-select"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide"
                  >
                    <Type className="w-3.5 h-3.5" />
                    Fuente
                  </label>
                  <select
                    id="font-select"
                    value={fontIndex}
                    onChange={(e) => setFontIndex(Number(e.target.value))}
                    className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    {FONTS.map((f, i) => (
                      <option key={i} value={i}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Bordes */}
                <div className="flex flex-col gap-1.5">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <Square className="w-3.5 h-3.5" />
                    Bordes
                  </span>
                  <div className="flex gap-1.5">
                    {RADIUS_PRESETS.map((r) => (
                      <button
                        key={r.value}
                        onClick={() => setBorderRadius(r.value)}
                        className={`flex-1 text-xs py-1.5 rounded-md border transition-colors ${
                          borderRadius === r.value
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                        aria-pressed={borderRadius === r.value}
                        aria-label={`Bordes ${r.label}`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tipo de borde */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Tipo de borde
                  </span>
                  <div className="flex gap-1.5">
                    {[
                      { label: "Continuo", value: "solid" },
                      { label: "Discontinuo", value: "dashed" },
                    ].map((s) => (
                      <button
                        key={s.value}
                        onClick={() => setBorderStyle(s.value)}
                        disabled={!showBorders}
                        className={`flex-1 text-xs py-1.5 rounded-md border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                          borderStyle === s.value
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                        aria-pressed={borderStyle === s.value}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mostrar bordes */}
                <label className="flex items-center justify-between cursor-pointer select-none pt-0.5">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Mostrar bordes
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showBorders}
                    onClick={() => setShowBorders((v) => !v)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      showBorders ? "bg-blue-600" : "bg-slate-300"
                    }`}
                    aria-label="Mostrar u ocultar bordes de las tarjetas"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        showBorders ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </label>
              </div>

              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
                <h2 className="font-semibold text-slate-700 text-sm">
                  Nombres ({totalFilled})
                </h2>
                {totalFilled > 0 && (
                  <Button variant="danger" size="sm" onClick={clearAll}>
                    Limpiar
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto">
                {totalFilled === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-400">Vacío</p>
                  </div>
                ) : (
                  <div className="py-1 divide-y divide-slate-100">
                    {pages.flat().reduce((acc, name, index) => {
                      if (name && name.trim()) {
                        acc.items.push(
                          <NameItem
                            key={index}
                            name={name}
                            index={acc.visible}
                            onEdit={(newName) => editName(index, newName)}
                            onRemove={() => removeName(index)}
                          />
                        )
                        acc.visible++
                      }
                      return acc
                    }, { items: [], visible: 0 }).items}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-200 flex flex-col gap-2.5">
                <Button
                  onClick={() => setShowImport(true)}
                  className="!w-full !justify-center"
                  title="Importar"
                  aria-label="Importar nombres"
                >
                  <FileUp className="w-5 h-5" />
                  <span>Importar</span>
                </Button>
                <Button
                  variant="primary"
                  onClick={handleDownloadPDF}
                  disabled={totalFilled === 0}
                  className="!w-full !justify-center"
                  title="Descargar PDF"
                  aria-label="Descargar PDF"
                >
                  <Download className="w-5 h-5" />
                  <span>Descargar PDF</span>
                </Button>
              </div>
            </aside>
          )}
        </div>
      </div>

      {createPortal(
        <PrintLayout
          ref={printRef}
          pages={pages}
          fontFamily={currentFont.family}
          borderRadius={borderRadius}
          showBorders={showBorders}
          borderStyle={borderStyle}
        />,
        document.body,
      )}

      {showImport && (
        <ImportNames
          onImport={importNames}
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  );
}

export default App;
