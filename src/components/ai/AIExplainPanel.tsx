'use client'

import { X, Bot } from 'lucide-react'
import { useUIStore } from '@/store/ui-store'
import AIStreamingText from './AIStreamingText'

export default function AIExplainPanel() {
  const { aiPanelOpen, aiPanelSetupId, closeAIPanel } = useUIStore()

  if (!aiPanelOpen || !aiPanelSetupId) return null

  return (
    <div className="flex flex-col w-80 border-l border-border bg-card h-full overflow-hidden shrink-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold">AI Analysis</h3>
        </div>
        <button onClick={closeAIPanel}>
          <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <AIStreamingText key={aiPanelSetupId} setupId={aiPanelSetupId} />
      </div>
      <div className="px-4 py-2 border-t border-border">
        <p className="text-[10px] text-muted-foreground">
          Powered by Claude claude-sonnet-4-6. Not financial advice.
        </p>
      </div>
    </div>
  )
}
