import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Brand } from './foundation/ManagedMain'
import './office.css'

const OfficeCreator = lazy(() => import('./OfficeCreator'))
const formats = { docx: 'Word', xlsx: 'Excel', pdf: 'PDF' }
const maxFileSize = 25 * 1024 * 1024
const samples = {
  docx: {
    name: 'Workshop notes.docx',
    html: '<small>WZXU COMMUNITY WORKSHOP</small><h2>Workshop notes</h2><p>A quick recap from our community workshop on getting started with free creative tools.</p><h3>What we covered</h3><p>Participants tried a few tools, made a sample project, and shared what they’d like to learn next.</p><h3>Next session</h3><p>Bring one idea you’d like to turn into a small project.</p>',
  },
  xlsx: {
    name: 'Workshop supplies.xlsx',
    sheets: [
      { sheet: 'Supplies', data: [['Item', 'Qty', 'Total'], ['Notebooks', 12, '$24.00'], ['Markers', 4, '$16.00'], ['Printouts', 30, '$6.00']] },
      { sheet: 'Summary', data: [['Budget', 'Spent'], ['$60.00', '$46.00']] },
    ],
  },
  pdf: {
    name: 'Workshop agenda.pdf',
    html: '<small>WZXU COMMUNITY WORKSHOP</small><h2>Workshop agenda</h2><h3>10:00 AM · Welcome</h3><p>Meet the group and get set up.</p><h3>10:15 AM · Hands-on demo</h3><p>Build a small project together.</p><h3>11:00 AM · Open Q&A</h3><p>Share what worked and get help with next steps.</p>',
  },
}

async function readWord(file) {
  const [{ default: mammoth }, { default: purify }] = await Promise.all([
    import('mammoth/mammoth.browser.js'),
    import('dompurify'),
  ])
  const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() }, {
    externalFileAccess: false,
    convertImage: mammoth.images.imgElement(async (image) => {
      if (!/^image\/(png|jpeg|gif|webp)$/i.test(image.contentType)) return {}
      return { src: `data:${image.contentType};base64,${await image.read('base64')}` }
    }),
  })
  // Only inline raster images may keep a URL. Word links are displayed as text.
  return purify.sanitize(value, {
    ALLOWED_TAGS: ['a', 'blockquote', 'br', 'del', 'div', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'img', 'li', 'ol', 'p', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'th', 'tr', 'u', 'ul'],
    ALLOWED_ATTR: ['alt', 'colspan', 'rowspan', 'src'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  })
}

function Spreadsheet({ sheets }) {
  const [index, setIndex] = useState(0)
  const [page, setPage] = useState(0)
  if (!sheets.length) return <p className="office-empty">This workbook has no readable sheets.</p>
  const { sheet, data } = sheets[index]
  const rowsPerPage = 100
  const rows = data.slice(page * rowsPerPage, (page + 1) * rowsPerPage)
  return <div className="office-sheet">
    <div className="office-controls" role="group" aria-label="Workbook sheets">
      {sheets.map(({ sheet: name }, position) => (
        <button key={name} type="button" aria-pressed={index === position} onClick={() => { setIndex(position); setPage(0) }}>{name}</button>
      ))}
    </div>
    {rows.length ? <div className="office-table-scroll" tabIndex={0} aria-label={`${sheet} spreadsheet data`}>
      <table aria-label={sheet}><tbody>
        {rows.map((row, rowIndex) => <tr key={rowIndex}>
          <th scope="row">{page * rowsPerPage + rowIndex + 1}</th>
          {row.map((cell, column) => <td key={column}>{cell instanceof Date ? cell.toISOString().slice(0, 10) : String(cell ?? '')}</td>)}
        </tr>)}
      </tbody></table>
    </div> : <p className="office-empty">This sheet is empty.</p>}
    {data.length > rowsPerPage && <div className="office-controls">
      <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous rows</button>
      <span>{page * rowsPerPage + 1}–{Math.min((page + 1) * rowsPerPage, data.length)} of {data.length}</span>
      <button type="button" disabled={(page + 1) * rowsPerPage >= data.length} onClick={() => setPage(page + 1)}>Next rows</button>
    </div>}
  </div>
}

function PdfPreview({ file }) {
  const [pdf, setPdf] = useState(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [error, setError] = useState('')
  const canvas = useRef(null)

  useEffect(() => {
    let active = true
    let task
    async function open() {
      try {
        const [pdfjs, worker, data] = await Promise.all([
          import('pdfjs-dist/legacy/build/pdf.mjs'),
          import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
          file.arrayBuffer(),
        ])
        if (!active) return
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default
        task = pdfjs.getDocument({ data, isEvalSupported: false, useWasm: false })
        const document = await task.promise
        if (active) setPdf(document)
      } catch (failure) {
        if (active) setError(failure.name === 'PasswordException' ? 'This PDF is password protected.' : 'This PDF could not be opened.')
      }
    }
    open()
    return () => {
      active = false
      task?.destroy().catch(() => {})
    }
  }, [file])

  useEffect(() => {
    if (!pdf || !canvas.current) return
    const target = canvas.current
    let active = true
    let render
    async function draw() {
      try {
        const pdfPage = await pdf.getPage(page)
        if (!active) return
        const natural = pdfPage.getViewport({ scale: 1 })
        const scale = Math.min(900 * zoom / natural.width, 8192 / natural.height)
        const viewport = pdfPage.getViewport({ scale })
        const buffer = document.createElement('canvas')
        buffer.width = Math.ceil(viewport.width)
        buffer.height = Math.ceil(viewport.height)
        render = pdfPage.render({ canvas: buffer, viewport })
        await render.promise
        if (!active) return
        target.width = buffer.width
        target.height = buffer.height
        target.getContext('2d').drawImage(buffer, 0, 0)
        setError('')
      } catch {
        if (active) setError('This page could not be displayed.')
      }
    }
    draw()
    return () => {
      active = false
      render?.cancel()
    }
  }, [pdf, page, zoom])

  if (!pdf) return <p className="office-empty" role={error ? 'alert' : 'status'}>{error || 'Opening PDF…'}</p>
  return <div className="office-pdf">
    <div className="office-controls">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}>‹</button>
      <span aria-live="polite">Page {page} of {pdf.numPages}</span>
      <button type="button" aria-label="Next page" disabled={page === pdf.numPages} onClick={() => setPage(page + 1)}>›</button>
      <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.25)}>−</button>
      <span>{zoom * 100}%</span>
      <button type="button" aria-label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(zoom + 0.25)}>+</button>
    </div>
    {error && <p className="office-empty" role="alert">{error}</p>}
    <div className="office-pdf-scroll" tabIndex={0} aria-label="PDF preview">
      <canvas ref={canvas} style={{ width: `${zoom * 100}%` }} role="img" aria-label={`PDF page ${page}`} />
    </div>
  </div>
}

export default function OfficePage() {
  const [preview, setPreview] = useState({ ...samples.docx, format: 'docx', sample: true })
  const [status, setStatus] = useState('')
  const [dragging, setDragging] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [mode, setMode] = useState('view')
  const [editorOpened, setEditorOpened] = useState(false)
  const request = useRef(0)
  const picker = useRef(null)

  useEffect(() => {
    document.title = 'WZXU Office | Wulfzx.Underground'
    return () => { request.current++ }
  }, [])

  function showSample(format) {
    request.current++
    setStatus('')
    setPreview({ ...samples[format], format, sample: true })
  }

  async function openFile(file) {
    if (!file) return
    const id = ++request.current
    const format = file.name.split('.').pop().toLowerCase()
    if (!Object.hasOwn(formats, format)) {
      setStatus('Choose a Word (.docx), Excel (.xlsx), or PDF file.')
      return
    }
    if (!file.size || file.size > maxFileSize) {
      setStatus(file.size ? 'Choose a file that is 25 MB or smaller.' : 'This file is empty. Choose another file.')
      return
    }
    setStatus('Opening file…')
    try {
      const next = { name: file.name, format, id }
      if (format === 'docx') {
        next.html = await readWord(file)
      } else if (format === 'xlsx') {
        const { default: readExcelFile } = await import('read-excel-file/browser')
        next.sheets = await readExcelFile(file)
      } else {
        next.file = file
      }
      if (id !== request.current) return
      setPreview(next)
      setStatus('')
    } catch {
      if (id === request.current) setStatus(`This ${formats[format]} file could not be opened. It may be damaged or password protected.`)
    }
  }

  return <div className="office-page" data-mode={mode}>
    <header className="office-chrome">
      <a href={`${import.meta.env.BASE_URL}main/`} className="office-brand" aria-label="WZXU home"><Brand /></a>
      <span>Apps / Office</span>
    </header>
    <main className="office-main" data-reading={mode === 'view' && expanded}>
      <h1>WZXU Office</h1>
      <p className="office-intro">Open Word, Excel, and PDF files or create a document in your browser.</p>
      <div className="office-controls office-mode" role="group" aria-label="Office workspace">
        <button type="button" aria-pressed={mode === 'view'} onClick={() => setMode('view')}>View files</button>
        <button type="button" aria-pressed={mode === 'create'} onClick={() => { setEditorOpened(true); setMode('create') }}>Create a document</button>
      </div>
      <div className="office-workspace" data-expanded={expanded} hidden={mode !== 'view'}>
        <section className="office-import" aria-label="Open a document" hidden={expanded}>
          <div className="office-drop" data-dragging={dragging}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
            onDrop={(event) => { event.preventDefault(); setDragging(false); openFile(event.dataTransfer.files[0]) }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 16H6a4 4 0 1 1 1-7.9 6 6 0 0 1 11.7 1A3.5 3.5 0 0 1 18 16h-2M12 21V12m-3 3 3-3 3 3" />
            </svg>
            <h2>Drop a file here</h2>
            <button className="office-choose" type="button" onClick={() => picker.current.click()}>Choose a file</button>
            <input ref={picker} type="file" hidden accept=".docx,.xlsx,.pdf"
              onChange={(event) => { openFile(event.target.files[0]); event.target.value = '' }} />
            <span className="office-note">DOCX · XLSX · PDF · Up to 25 MB</span>
          </div>
          <p className="office-note">Your file stays on your device.</p>
          <p className="office-status" role="status">{status}</p>
          <div className="office-samples">
            <h2>Try a sample</h2>
            <div className="office-controls" role="group" aria-label="Sample files">
              {Object.entries(formats).map(([format, label]) => (
                <button key={format} type="button" aria-pressed={Boolean(preview.sample && preview.format === format)}
                  onClick={() => showSample(format)}>{label}</button>
              ))}
            </div>
          </div>
        </section>
        <section className="office-viewer" aria-label="File preview">
          <div className="office-viewer-bar">
            <strong aria-live="polite">{preview.name}</strong>
            <div className="office-controls">
              <span>{preview.sample ? 'Sample preview' : `${formats[preview.format]} preview`}</span>
              <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                {expanded ? 'Exit expanded view' : 'Expand preview'}
              </button>
            </div>
          </div>
          <div className="office-stage">
            {preview.sheets ? <Spreadsheet key={preview.id ?? preview.name} sheets={preview.sheets} />
              : preview.file ? <PdfPreview key={preview.id} file={preview.file} />
                : <article className="office-paper" dangerouslySetInnerHTML={{ __html: preview.html || '<p>This document has no readable content.</p>' }} />}
          </div>
          <footer>{preview.format === 'docx' && !preview.sample ? 'Read-only · Word formatting may vary' : 'Read-only viewer'}</footer>
        </section>
      </div>
      {editorOpened && <div className="office-create" hidden={mode !== 'create'}>
        <Suspense fallback={<p role="status">Opening document editor…</p>}><OfficeCreator /></Suspense>
      </div>}
    </main>
  </div>
}
