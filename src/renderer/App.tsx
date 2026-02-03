interface PanelProps {
  title: string
  children?: React.ReactNode
}

function Panel({ title, children }: PanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-md py-sm border-b border-border">
        <span className="text-caption text-text-secondary uppercase tracking-wide">
          {title}
        </span>
      </div>
      <div className="flex-1 overflow-auto p-sm">
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const platform = window.electronAPI?.platform || 'unknown'

  return (
    <div className="flex flex-col h-screen textured-bg">
      {/* Main content area: File Tree | Editor | Agent Chat */}
      <div className="flex flex-1 min-h-0">
        {/* File Tree Panel (Left) */}
        <aside className="w-[220px] border-r border-border bg-bg-elevated flex-shrink-0">
          <Panel title="Files">
            <p className="text-text-muted text-body-small">
              No folder open
            </p>
          </Panel>
        </aside>

        {/* Editor Panel (Center) */}
        <main className="flex-1 flex flex-col min-w-0 bg-bg-primary">
          <Panel title="Editor">
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h2 className="text-h2 text-text-bright mb-lg">GSD IDE</h2>
                <p className="text-text-secondary text-body-small">
                  Open a folder or file to get started
                </p>
              </div>
            </div>
          </Panel>
        </main>

        {/* Agent Chat Panel (Right) */}
        <aside className="w-[300px] border-l border-border bg-bg-elevated flex-shrink-0">
          <Panel title="Agent">
            <p className="text-text-muted text-body-small">
              AI assistant will appear here
            </p>
          </Panel>
        </aside>
      </div>

      {/* Bottom Panel: Git status and terminal */}
      <footer className="h-[140px] border-t border-border bg-bg-deep flex-shrink-0">
        <div className="flex h-full">
          {/* Git Panel */}
          <div className="flex-1 border-r border-border">
            <Panel title="Git">
              <p className="text-text-muted text-body-small">
                No repository detected
              </p>
            </Panel>
          </div>

          {/* Terminal/Output Panel */}
          <div className="flex-1">
            <Panel title="Output">
              <p className="text-text-muted text-body-small font-mono">
                Platform: {platform}
              </p>
            </Panel>
          </div>
        </div>
      </footer>
    </div>
  )
}
