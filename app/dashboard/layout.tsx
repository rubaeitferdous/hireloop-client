"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import { X } from "lucide-react"

import { useSession } from "@/lib/auth-client"
import { DashboardSidebar } from "@/components/DashboardSidebar"
import { DashboardHeader } from "@/components/DashboardHeader"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  // Client-side authentication check
  React.useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname || "/dashboard")}`)
    }
  }, [isPending, session, router, pathname])

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020205]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          <span className="text-xs font-mono text-white/50 tracking-wider">Verifying session...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#020205] text-foreground">
      {/* Desktop Sidebar (Fixed Left) */}
      <aside className="hidden w-64 shrink-0 lg:block border-r border-white/10">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <DashboardSidebar />
        </div>
      </aside>

      {/* Main Dynamic Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header Bar with Notifications & Role Switcher */}
        <DashboardHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {/* Mobile Sheet Menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex w-72 flex-col bg-[#08080c] shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-4 z-10 rounded-lg p-1.5 text-white/60 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="h-full overflow-y-auto">
                <DashboardSidebar onNavigate={() => setMobileMenuOpen(false)} />
              </div>
            </div>
          </div>
        )}

        {/* Main Dynamic Role Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
