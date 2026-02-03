import Editor, { type Monaco } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { useCallback, useRef, useState } from 'react'

export interface EditorFile {
  path: string
  content: string
  language?: string
}

interface EditorPanelProps {
  file?: EditorFile | null
  onChange?: (content: string) => void
  onReady?: () => void
}

// Map file extensions to Monaco language identifiers
function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const languageMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    rs: 'rust',
    go: 'go',
    json: 'json',
    md: 'markdown',
    html: 'html',
    css: 'css',
    scss: 'scss',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
    sh: 'shell',
    bash: 'shell',
    sql: 'sql',
    xml: 'xml',
  }
  return languageMap[ext] || 'plaintext'
}

export default function EditorPanel({ file, onChange, onReady }: EditorPanelProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const handleEditorDidMount = useCallback(
    (editor: editor.IStandaloneCodeEditor, _monaco: Monaco) => {
      editorRef.current = editor
      setIsLoading(false)
      onReady?.()
    },
    [onReady]
  )

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value !== undefined) {
        onChange?.(value)
      }
    },
    [onChange]
  )

  // Determine language from file path or use provided language
  const language = file?.language || (file?.path ? getLanguageFromPath(file.path) : 'plaintext')

  // Show placeholder when no file is open
  if (!file) {
    return (
      <div
        className="flex items-center justify-center h-full"
        data-testid="editor-placeholder"
      >
        <div className="text-center">
          <h2 className="text-h2 text-text-bright mb-lg">GSD IDE</h2>
          <p className="text-text-secondary text-body-small">
            Open a folder or file to get started
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full relative" data-testid="editor-container">
      {isLoading && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-bg-primary z-10"
          data-testid="editor-loading"
        >
          <span className="text-text-secondary">Loading editor...</span>
        </div>
      )}
      <Editor
        height="100%"
        language={language}
        value={file.content}
        theme="vs-dark"
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 14,
          fontFamily: 'var(--font-mono)',
          lineHeight: 1.6,
          tabSize: 2,
          insertSpaces: true,
          wordWrap: 'off',
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          renderWhitespace: 'selection',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 12, bottom: 12 },
          automaticLayout: true,
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
        }}
        loading={null}
      />
    </div>
  )
}
