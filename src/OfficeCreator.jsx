import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Extension, generateHTML } from '@tiptap/core'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import { getTemplateDesign, officeTemplates as templates, paragraph, templateDocument } from './officeTemplates'

const draftPrefix = 'wzxu-office-draft-v1:'
const imageSource = /^data:image\/(png|jpeg);base64,[a-z\d+/]+=*$/i
const LocalImage = Image.extend({
  parseHTML() {
    return [{ tag: 'img[src]', getAttrs: (element) => imageSource.test(element.getAttribute('src')) ? {} : false }]
  },
})
const WritingLine = Extension.create({
  name: 'officeWritingLine',
  addGlobalAttributes() {
    return [{
      types: ['paragraph'],
      attributes: {
        writingLine: {
          default: false,
          parseHTML: (element) => element.hasAttribute('data-writing-line'),
          renderHTML: ({ writingLine }) => writingLine ? { 'data-writing-line': '' } : {},
        },
      },
    }]
  },
})
const extensions = [
  StarterKit.configure({
    blockquote: false, code: false, codeBlock: false, horizontalRule: false, link: false,
    heading: { levels: [1, 2, 3] },
  }),
  TableKit,
  TaskList,
  TaskItem,
  WritingLine,
  LocalImage.configure({ allowBase64: true }),
  TextAlign.configure({ types: ['paragraph', 'heading'], alignments: ['left', 'center', 'right'] }),
]

function defaultDraft(id) {
  const template = templates[id]
  return { title: template.title ?? template.label, content: templateDocument(template.body) }
}

function initialDraft(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(draftPrefix + id))
    if (typeof saved?.title === 'string' && saved.content?.type === 'doc') return saved
  } catch {
    // The templates remain usable if browser storage is unavailable.
  }
  return defaultDraft(id)
}

const actions = [
  ['Undo', 'undo'], ['Redo', 'redo'], ['Bold', 'toggleBold', 'bold'],
  ['Italic', 'toggleItalic', 'italic'], ['Underline', 'toggleUnderline', 'underline'],
  ['Bullets', 'toggleBulletList', 'bulletList'], ['Numbering', 'toggleOrderedList', 'orderedList'],
  ['Checkboxes', 'toggleTaskList', 'taskList'],
]

function FormatControls({ editor, onImage }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => !current ? null : {
      marks: actions.slice(2).map(([, , name]) => current.isActive(name)),
      undo: current.can().undo(),
      redo: current.can().redo(),
      heading: [1, 2, 3].find((level) => current.isActive('heading', { level })) ?? 0,
      alignment: ['center', 'right'].find((value) => current.isActive({ textAlign: value })) ?? 'left',
      table: current.isActive('table'),
    },
  })
  if (!state) return null
  const keepSelection = (event) => event.preventDefault()

  return <div className="office-controls office-format" role="group" aria-label="Document formatting">
    {actions.map(([label, command, mark], index) => (
      <button key={command} type="button" onMouseDown={keepSelection}
        disabled={index < 2 ? !state[command] : undefined} aria-pressed={mark ? state.marks[index - 2] : undefined}
        onClick={() => editor.chain().focus()[command]().run()}>{label}</button>
    ))}
    <label>
      <span className="office-visually-hidden">Paragraph style</span>
      <select value={state.heading} onChange={(event) => {
        const level = Number(event.target.value)
        const chain = editor.chain().focus()
        if (level) chain.setHeading({ level }).run()
        else chain.setParagraph().run()
      }}>
        <option value="0">Normal text</option>
        <option value="1">Heading 1</option>
        <option value="2">Heading 2</option>
        <option value="3">Heading 3</option>
      </select>
    </label>
    <label>
      <span className="office-visually-hidden">Text alignment</span>
      <select value={state.alignment} onChange={(event) => editor.chain().focus().setTextAlign(event.target.value).run()}>
        <option value="left">Align left</option><option value="center">Center</option><option value="right">Align right</option>
      </select>
    </label>
    <button type="button" onMouseDown={keepSelection} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 2 }).run()}>Insert table</button>
    {state.table && <>
      <button type="button" onMouseDown={keepSelection} onClick={() => editor.chain().focus().addRowAfter().run()}>Add row</button>
      <button type="button" onMouseDown={keepSelection} onClick={() => editor.chain().focus().addColumnAfter().run()}>Add column</button>
      <button type="button" onMouseDown={keepSelection} onClick={() => editor.chain().focus().deleteTable().run()}>Delete table</button>
    </>}
    <button type="button" onMouseDown={keepSelection} onClick={onImage}>Insert image</button>
  </div>
}

function DraftEditor({ template, drafts, onPrintTemplate }) {
  const [initial] = useState(() => drafts.current[template] ?? initialDraft(template))
  const [title, setTitle] = useState(initial.title)
  const titleRef = useRef(initial.title)
  const [storageFailed, setStorageFailed] = useState(false)
  const [textBox, setTextBox] = useState(false)
  const [text, setText] = useState('')
  const [exporting, setExporting] = useState(false)
  const [status, setStatus] = useState('')
  const [resetNotice, setResetNotice] = useState('')
  const picker = useRef(null)
  const resetVersion = useRef(0)

  function saveDraft(content) {
    const draft = { title: titleRef.current, content }
    drafts.current[template] = draft
    try {
      localStorage.setItem(draftPrefix + template, JSON.stringify(draft))
      setStorageFailed(false)
    } catch {
      setStorageFailed(true)
    }
  }

  const editor = useEditor({
    extensions,
    content: initial.content,
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': 'Document page', 'aria-multiline': 'true' },
      transformPastedHTML: (html) => {
        // Accept only local images handled by the editor's image schema.
        const fragment = document.createElement('template')
        fragment.innerHTML = html
        fragment.content.querySelectorAll('img').forEach((image) => {
          if (!imageSource.test(image.getAttribute('src'))) image.remove()
          else image.removeAttribute('srcset')
        })
        return fragment.innerHTML
      },
    },
    onUpdate: ({ editor: current }) => {
      setResetNotice('')
      saveDraft(current.getJSON())
    },
  })

  function resetTemplate() {
    if (!editor || !window.confirm('Reset this template to its original version? This replaces your current document and file name.')) return
    resetVersion.current++
    const original = defaultDraft(template)
    titleRef.current = original.title
    setTitle(original.title)
    editor.commands.setContent(original.content, { emitUpdate: false })
    saveDraft(editor.getJSON())
    setText('')
    setStatus('')
    setResetNotice('Template reset.')
  }

  async function saveWord() {
    setStatus('')
    setExporting(true)
    try {
      const { downloadWord } = await import('./officeWordExport')
      await downloadWord(title, editor.getJSON(), getTemplateDesign(template))
    } catch {
      setStatus('The Word file could not be downloaded. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  function insertImage(file) {
    if (!file) return
    setStatus('')
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 1024 * 1024) {
      setStatus('Choose a PNG or JPEG image up to 1 MB.')
      return
    }
    const reader = new FileReader()
    const version = resetVersion.current
    reader.onerror = () => setStatus('This image could not be opened.')
    reader.onload = () => {
      const image = new window.Image()
      image.onerror = reader.onerror
      image.onload = () => {
        if (editor.isDestroyed || version !== resetVersion.current) return
        const width = Math.min(image.naturalWidth, 560)
        const height = Math.round(image.naturalHeight * width / image.naturalWidth)
        editor.chain().focus().setImage({ src: reader.result, width, height, alt: file.name }).run()
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  return <>
    <div className="office-editor-bar">
      <label className="office-file-name">File name
        <input value={title} maxLength={150} onChange={(event) => {
          titleRef.current = event.target.value
          setTitle(event.target.value)
          setResetNotice('')
          if (editor) saveDraft(editor.getJSON())
        }} />
      </label>
      <div className="office-controls">
        <button type="button" aria-expanded={textBox} onClick={() => setTextBox(!textBox)}>Text box</button>
        <button type="button" disabled={!editor || exporting} onClick={resetTemplate}>Reset template</button>
        <button type="button" disabled={!editor} onClick={() => window.print()}>Print document</button>
        <button type="button" onClick={onPrintTemplate}>Print blank template</button>
        <button type="button" className="office-choose" disabled={!editor || exporting} onClick={saveWord}>
          {exporting ? 'Preparing Word file…' : 'Download Word (.docx)'}
        </button>
      </div>
    </div>
    <FormatControls editor={editor} onImage={() => picker.current.click()} />
    <input ref={picker} type="file" accept="image/png,image/jpeg" hidden
      onChange={(event) => { insertImage(event.target.files[0]); event.target.value = '' }} />
    <div className="office-editor-status office-note">
      <span>{storageFailed ? 'Browser storage is unavailable or full. Download a copy to keep your changes.' : 'Drafts are saved in this browser.'}</span>
      <span role="status">{resetNotice}</span>
      {status && <span role="alert">{status}</span>}
    </div>
    {textBox && <div className="office-text-box">
      <label htmlFor="office-insert-text">Plain text to insert</label>
      <textarea id="office-insert-text" rows={4} value={text} onChange={(event) => setText(event.target.value)} />
      <button type="button" disabled={!text.trim() || !editor} onClick={() => {
        const lines = text.split('\n').map(paragraph)
        const end = editor.state.selection.to
        editor.chain().focus().insertContentAt(end, lines).run()
        setText('')
      }}>Insert text</button>
    </div>}
    <div className="office-stage office-draft-sheet">
      <article className="office-paper office-print-paper">
        <EditorContent editor={editor} />
      </article>
    </div>
  </>
}

const templateGroups = Object.groupBy(Object.entries(templates), ([, template]) => template.category)

function closeTemplateMenu(menu, restoreFocus = false) {
  if (restoreFocus) menu.querySelector('summary').focus()
  menu.open = false
}

function TemplateCategories({ selected, onSelect }) {
  return <div className="office-template-categories" role="group" aria-label="Document template categories">
    {Object.entries(templateGroups).map(([category, entries]) => (
      <details key={category} name="office-template-category" className="office-template-category"
        data-active={templates[selected].category === category}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) closeTemplateMenu(event.currentTarget)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return
          event.preventDefault()
          closeTemplateMenu(event.currentTarget, true)
        }}>
        <summary>{category}<span aria-hidden="true" /></summary>
        <ul aria-label={category}>
          {entries.map(([id, { label }]) => (
            <li key={id}>
              <button type="button" aria-current={selected === id ? 'true' : undefined}
                onClick={(event) => {
                  const menu = event.currentTarget.closest('details')
                  onSelect(id)
                  closeTemplateMenu(menu, true)
                }}>{label}</button>
            </li>
          ))}
        </ul>
      </details>
    ))}
  </div>
}

export default function OfficeCreator() {
  const [selected, setSelected] = useState('blank')
  const [blankPrint, setBlankPrint] = useState(null)
  const drafts = useRef({})
  const design = getTemplateDesign(selected)

  function printTemplate() {
    const html = generateHTML(templateDocument(templates[selected].body), extensions)
    flushSync(() => setBlankPrint(html))
    try {
      window.print()
    } finally {
      setBlankPrint(null)
    }
  }

  return <section className="office-viewer office-create-preview" aria-label="Document editor"
    data-print-template={blankPrint !== null} data-document-family={design.family} data-template={selected}
    style={{
      '--document-accent': `#${design.accent}`,
      '--document-tint': `#${design.tint}`,
      '--document-rule': `#${design.rule}`,
      '--document-title-font': design.titleFont,
    }}>
    <div className="office-editor-templates">
      <h2>WZXU Documents</h2>
      <TemplateCategories selected={selected} onSelect={setSelected} />
    </div>
    <DraftEditor key={selected} template={selected} drafts={drafts} onPrintTemplate={printTemplate} />
    {blankPrint !== null && <div className="office-stage office-clean-sheet">
      <article className="office-paper office-print-paper">
        <div className="tiptap" dangerouslySetInnerHTML={{ __html: blankPrint }} />
      </article>
    </div>}
  </section>
}
