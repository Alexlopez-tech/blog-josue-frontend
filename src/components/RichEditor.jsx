import { useEffect, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Placeholder from '@tiptap/extension-placeholder'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'

const lowlight = createLowlight(common)
const LANGS = ['plaintext', 'python', 'javascript', 'typescript', 'java', 'csharp', 'cpp', 'go', 'rust',
  'sql', 'bash', 'json', 'yaml', 'xml', 'css', 'php', 'kotlin', 'swift']

function Btn({ onClick, active, title, children, disabled }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`min-w-[2rem] rounded-lg px-2 py-1 font-mono text-xs transition disabled:opacity-30 ${
        active ? 'bg-cyan-500/25 text-neon' : 'text-slate-300 hover:bg-cyan-500/10 hover:text-sky'
      }`}
    >
      {children}
    </button>
  )
}

const Sep = () => <span className="mx-1 h-5 w-px bg-white/10" />

export default function RichEditor({ value, onChange, placeholder = 'Escribe aquí…' }) {
  const [, force] = useState(0)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      Highlight,
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: 'plaintext' }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    onTransaction: () => force((n) => n + 1),
  })

  // sync external value changes (e.g. after loading from the API)
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(value || '', false)
    }
  }, [value, editor])

  if (!editor) return null
  const c = () => editor.chain().focus()
  const inCode = editor.isActive('codeBlock')

  const setLink = () => {
    const prev = editor.getAttributes('link').href
    const url = window.prompt('URL del enlace (vacío para quitar)', prev || 'https://')
    if (url === null) return
    url === '' ? c().unsetLink().run() : c().extendMarkRange('link').setLink({ href: url }).run()
  }
  const addImage = () => {
    const url = window.prompt('URL de la imagen')
    if (url) c().setImage({ src: url }).run()
  }

  return (
    <div className="cyber-panel overflow-hidden">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-white/10 bg-abyss/90 p-2 backdrop-blur">
        <select
          className="field !w-auto !py-1 text-xs"
          value={
            [1, 2, 3].find((l) => editor.isActive('heading', { level: l })) || 0
          }
          onChange={(e) => {
            const l = Number(e.target.value)
            l ? c().toggleHeading({ level: l }).run() : c().setParagraph().run()
          }}
        >
          <option value={0}>Párrafo</option>
          <option value={1}>Título 1</option>
          <option value={2}>Título 2</option>
          <option value={3}>Título 3</option>
        </select>
        <Sep />
        <Btn title="Negrita" active={editor.isActive('bold')} onClick={() => c().toggleBold().run()}><b>B</b></Btn>
        <Btn title="Cursiva" active={editor.isActive('italic')} onClick={() => c().toggleItalic().run()}><i>I</i></Btn>
        <Btn title="Subrayado" active={editor.isActive('underline')} onClick={() => c().toggleUnderline().run()}><u>U</u></Btn>
        <Btn title="Tachado" active={editor.isActive('strike')} onClick={() => c().toggleStrike().run()}><s>S</s></Btn>
        <Btn title="Resaltar" active={editor.isActive('highlight')} onClick={() => c().toggleHighlight().run()}>▮</Btn>
        <Btn title="Código en línea" active={editor.isActive('code')} onClick={() => c().toggleCode().run()}>{'<>'}</Btn>
        <Sep />
        <Btn title="Izquierda" active={editor.isActive({ textAlign: 'left' })} onClick={() => c().setTextAlign('left').run()}>⇤</Btn>
        <Btn title="Centro" active={editor.isActive({ textAlign: 'center' })} onClick={() => c().setTextAlign('center').run()}>↔</Btn>
        <Btn title="Derecha" active={editor.isActive({ textAlign: 'right' })} onClick={() => c().setTextAlign('right').run()}>⇥</Btn>
        <Btn title="Justificar" active={editor.isActive({ textAlign: 'justify' })} onClick={() => c().setTextAlign('justify').run()}>☰</Btn>
        <Sep />
        <Btn title="Lista" active={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()}>• —</Btn>
        <Btn title="Lista numerada" active={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()}>1.</Btn>
        <Btn title="Cita" active={editor.isActive('blockquote')} onClick={() => c().toggleBlockquote().run()}>❝</Btn>
        <Btn title="Separador" onClick={() => c().setHorizontalRule().run()}>―</Btn>
        <Sep />
        <Btn title="Enlace" active={editor.isActive('link')} onClick={setLink}>🔗</Btn>
        <Btn title="Imagen" onClick={addImage}>🖼</Btn>
        <Sep />
        <Btn title="Bloque de código" active={inCode} onClick={() => c().toggleCodeBlock().run()}>{'{ }'}</Btn>
        {inCode && (
          <select
            className="field !w-auto !py-1 text-xs"
            value={editor.getAttributes('codeBlock').language || 'plaintext'}
            onChange={(e) => c().updateAttributes('codeBlock', { language: e.target.value }).run()}
          >
            {LANGS.map((l) => <option key={l}>{l}</option>)}
          </select>
        )}
        <Sep />
        <Btn title="Deshacer" disabled={!editor.can().undo()} onClick={() => c().undo().run()}>↶</Btn>
        <Btn title="Rehacer" disabled={!editor.can().redo()} onClick={() => c().redo().run()}>↷</Btn>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
