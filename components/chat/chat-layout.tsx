"use client"

import type * as React from "react"

export function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen overflow-hidden">
      <main className="h-full overflow-hidden">{children}</main>
    </div>
  )
}
