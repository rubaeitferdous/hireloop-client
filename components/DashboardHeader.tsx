"use client"

import * as React from "react"
import Link from "next/link"
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react"

import { useDashboard } from "@/lib/dashboard-context"
import { useSession } from "@/lib/auth-client"

interface DashboardHeaderProps {
  onOpenMobileMenu?: () => void
}

export function DashboardHeader({ onOpenMobileMenu }: DashboardHeaderProps) {
  const { data: session } = useSession()
  const {
    activeRole,
    setActiveRole,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDashboard()

  const [isNotifOpen, setIsNotifOpen] = React.useState(false)
  const notifRef = React.useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  // Close notifications on outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const roleLabels: Record<string, { label: string; badge: string; color: string }> = {
    seeker: {
      label: "Job Seeker Workspace",
      badge: "Candidate",
      color: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    },
    recruiter: {
      label: "Recruiter Portal",
      badge: "Employer",
      color: "border-purple-500/30 bg-purple-500/10 text-purple-400",
    },
    admin: {
      label: "Platform Admin Console",
      badge: "Superuser",
      color: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    },
  }

  const currentRoleInfo = roleLabels[activeRole] || roleLabels.seeker

  const userName =
    session?.user?.name ||
    (activeRole === "admin"
      ? "Platform Admin"
      : activeRole === "recruiter"
      ? "Elena Rostova"
      : "Alex Rivera")

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-white/10 bg-[#07070b]/85 px-4 sm:px-6 lg:px-8 backdrop-blur-xl">
      {/* Left: Mobile Toggle & Role Breadcrumb */}
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-white/80 hover:bg-white/[0.08] hover:text-white lg:hidden"
            aria-label="Open sidebar menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2">
          <span className="font-manrope text-sm font-bold text-white hidden sm:inline">
            {currentRoleInfo.label}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${currentRoleInfo.color}`}
          >
            {currentRoleInfo.badge}
          </span>
        </div>
      </div>

      {/* Right: Quick Role Switcher, Public Portal Link & Notification Center */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Role Switcher Pill */}
        <div className="hidden md:flex items-center gap-1 rounded-xl border border-white/10 bg-[#0f0f15] p-1">
          {(["seeker", "recruiter", "admin"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setActiveRole(r)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all capitalize ${
                activeRole === r
                  ? "bg-brand text-white shadow-sm"
                  : "text-white/50 hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Explore Public Jobs Link */}
        <Link
          href="/jobs"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-white/70 hover:border-white/20 hover:text-white transition-colors"
        >
          <Compass className="h-3.5 w-3.5 text-brand-light" />
          <span>Explore Jobs</span>
        </Link>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 hover:border-white/20 hover:text-white transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white ring-2 ring-[#07070b]">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-white/15 bg-[#0f0f16] p-4 shadow-2xl backdrop-blur-2xl ring-1 ring-black/50 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-manrope font-bold text-sm text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-semibold text-brand-light">
                      {unreadCount} new
                    </span>
                  )}
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11px] text-brand-light hover:underline"
                  >
                    <Check className="h-3 w-3" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="mt-3 max-h-72 overflow-y-auto space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-white/50">
                    No new notifications.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className={`group relative rounded-xl border p-3 text-xs transition-colors cursor-pointer ${
                        notif.read
                          ? "border-white/5 bg-white/[0.01] text-white/60"
                          : "border-brand/30 bg-brand/5 text-white ring-1 ring-brand/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-white group-hover:text-brand-light transition-colors">
                          {notif.title}
                        </span>
                        <span className="text-[10px] text-white/40 font-mono shrink-0">
                          {notif.time}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-white/70 leading-relaxed">
                        {notif.description}
                      </p>

                      {notif.link && (
                        <Link
                          href={notif.link}
                          onClick={() => setIsNotifOpen(false)}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-light hover:underline"
                        >
                          <span>View details</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Chip */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-brand to-purple-500 text-xs font-bold text-white shadow-sm">
            {userName[0]}
          </div>
          <span className="font-manrope text-xs font-semibold text-white hidden md:inline truncate max-w-[120px]">
            {userName}
          </span>
        </div>
      </div>
    </header>
  )
}
