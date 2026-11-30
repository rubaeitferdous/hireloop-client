"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Sparkles,
  Trophy,
  Video,
  X,
} from "lucide-react"

import { useDashboard, ApplicationStatus, ApplicationRecord } from "@/lib/dashboard-context"

const STATUS_BADGES: Record<ApplicationStatus, { bg: string; text: string; border: string }> = {
  Applied: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/30" },
  "Under Review": { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/30" },
  Shortlisted: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/30" },
  Rejected: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30" },
  Offered: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/30" },
}

export default function SeekerApplicationsPage() {
  const { applications } = useDashboard()
  const [filterStatus, setFilterStatus] = React.useState<string>("All")
  const [selectedApp, setSelectedApp] = React.useState<ApplicationRecord | null>(null)

  const filteredApps =
    filterStatus === "All"
      ? applications
      : applications.filter((app) => app.status === filterStatus)

  // Export Applications to CSV
  const handleExportCSV = () => {
    if (applications.length === 0) return

    const headers = ["Application ID", "Job Title", "Company", "Date Applied", "Status", "Resume Attached", "Interview Schedule"]
    const rows = applications.map((a) => [
      `"${a.id}"`,
      `"${a.jobTitle}"`,
      `"${a.companyName}"`,
      `"${a.appliedAt}"`,
      `"${a.status}"`,
      `"${a.resumeUrl}"`,
      `"${a.interviewDate || "N/A"}"`,
    ])

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `my_job_applications_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Pipeline step calculator
  const getStepIndex = (status: ApplicationStatus) => {
    switch (status) {
      case "Applied":
        return 1
      case "Under Review":
        return 2
      case "Shortlisted":
        return 3
      case "Offered":
        return 4
      case "Rejected":
        return 0
      default:
        return 1
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-manrope text-2xl font-bold text-white">
            My Submitted Applications ({applications.length})
          </h1>
          <p className="text-xs sm:text-sm text-white/60">
            Real-time pipeline tracking and status milestones for every role you have applied to.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {applications.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          {/* Filter dropdown */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2 text-xs text-white focus:outline-none"
          >
            <option value="All">All Statuses ({applications.length})</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Offered">Offered</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.01] p-12 text-center">
          <FileText className="h-10 w-10 text-white/40" />
          <h3 className="mt-4 font-manrope text-base font-bold text-white">No applications match filter</h3>
          <p className="mt-1 text-xs text-white/60">Clear filter or browse open roles to submit new applications.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d12]/95 shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-white/50">
              <tr>
                <th className="py-4 px-5">Role & Company</th>
                <th className="py-4 px-4">Applied</th>
                <th className="py-4 px-4">Pipeline Status</th>
                <th className="py-4 px-4">Interview / Next Step</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredApps.map((app) => {
                const badge = STATUS_BADGES[app.status] || STATUS_BADGES.Applied

                return (
                  <tr key={app.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#16161c] p-1.5">
                          <Image
                            src={app.companyLogo}
                            alt={app.companyName}
                            width={30}
                            height={30}
                            className="max-h-6 w-auto object-contain brightness-125"
                          />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="font-manrope font-bold text-white hover:text-brand-light transition-colors text-sm text-left block"
                          >
                            {app.jobTitle}
                          </button>
                          <span className="block text-brand-light font-medium">{app.companyName}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-white/70">
                      {app.appliedAt}
                    </td>

                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${badge.bg} ${badge.text} ${badge.border}`}>
                        {app.status}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {app.interviewDate ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-300">
                          <Video className="h-3 w-3 text-purple-400" />
                          <span>Interview Scheduled</span>
                        </div>
                      ) : app.status === "Offered" ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                          <Trophy className="h-3 w-3 text-emerald-400" />
                          <span>Offer Extended!</span>
                        </div>
                      ) : (
                        <span className="text-white/40 text-[11px]">Awaiting feedback</span>
                      )}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Timeline</span>
                        </button>

                        <Link
                          href={`/jobs/${app.jobId}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-xs text-white/60 hover:text-white"
                          title="View Public Job"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Application Details & Pipeline Stepper Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-[#111118] p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedApp(null)}
              className="absolute top-5 right-5 text-white/50 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-4 border-b border-white/10 pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#161620] p-2">
                <Image
                  src={selectedApp.companyLogo}
                  alt={selectedApp.companyName}
                  width={36}
                  height={36}
                  className="max-h-8 w-auto object-contain brightness-125"
                />
              </div>
              <div>
                <h3 className="font-manrope text-xl font-bold text-white">
                  {selectedApp.jobTitle}
                </h3>
                <span className="text-xs font-semibold text-brand-light">
                  {selectedApp.companyName} • Applied {selectedApp.appliedAt}
                </span>
              </div>
            </div>

            {/* 4-Step Visual Progress Stepper */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d0d12] p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/50 block mb-4">
                Application Progress Milestones
              </span>

              {selectedApp.status === "Rejected" ? (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
                  <span className="font-bold block">Application Not Moving Forward</span>
                  <p className="mt-1 text-white/70">
                    The hiring team has decided not to advance your application for this requisition. Keep applying to other exciting roles!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {[
                    { label: "1. Applied", step: 1 },
                    { label: "2. Under Review", step: 2 },
                    { label: "3. Shortlisted", step: 3 },
                    { label: "4. Offer Extended", step: 4 },
                  ].map((s) => {
                    const currentStep = getStepIndex(selectedApp.status)
                    const isDone = currentStep >= s.step
                    const isCurrent = currentStep === s.step

                    return (
                      <div key={s.label} className="flex flex-col items-center">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                            isCurrent
                              ? "bg-brand text-white shadow-[0_0_15px_rgba(92,83,254,0.5)] ring-2 ring-brand/40"
                              : isDone
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                              : "bg-white/[0.04] text-white/40 border border-white/10"
                          }`}
                        >
                          {isDone && !isCurrent ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            s.step
                          )}
                        </div>
                        <span
                          className={`mt-2 text-[10px] sm:text-xs font-semibold ${
                            isCurrent
                              ? "text-brand-light font-bold"
                              : isDone
                              ? "text-white/90"
                              : "text-white/40"
                          }`}
                        >
                          {s.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Upcoming Interview Card (if shortlisted) */}
            {selectedApp.interviewDate && (
              <div className="mt-5 rounded-2xl border border-purple-500/40 bg-purple-500/10 p-5 text-xs text-purple-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Video className="h-5 w-5 text-purple-400 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-bold text-white text-sm">Upcoming Interview Meeting</h4>
                      <p className="mt-1 text-purple-200">
                        Date: <strong className="text-white">{selectedApp.interviewDate}</strong>
                      </p>
                      <p className="text-[11px] text-purple-300 mt-0.5">
                        Platform: {selectedApp.interviewLocation}
                      </p>
                    </div>
                  </div>

                  <a
                    href="https://meet.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2 font-semibold text-white shadow-md text-xs shrink-0 flex items-center gap-1.5"
                  >
                    <span>Join Meeting</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Job Offer Banner (if offered) */}
            {selectedApp.status === "Offered" && (
              <div className="mt-5 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 via-[#101016] to-emerald-500/15 p-5 text-xs">
                <div className="flex items-center gap-3 text-emerald-400">
                  <Trophy className="h-6 w-6 shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-base">Congratulations! Offer Received</h4>
                    <p className="text-white/70 text-xs mt-0.5">
                      {selectedApp.companyName} has extended an official employment offer for {selectedApp.jobTitle}. Check your email for paperwork!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submitted Cover Letter */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#0d0d12] p-4 text-xs">
              <span className="block font-semibold text-white/80 mb-1">Submitted Cover Letter</span>
              <p className="text-white/70 leading-relaxed italic">
                {selectedApp.coverLetter || "No cover letter provided."}
              </p>
            </div>

            {/* Attached Resume */}
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0d0d12] p-4 text-xs">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-brand-light" />
                <div>
                  <span className="font-semibold text-white block">{selectedApp.resumeUrl}</span>
                  <span className="text-[11px] text-white/40">Verified PDF Resume Attached</span>
                </div>
              </div>

              <a
                href={selectedApp.resumeUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-semibold text-white/80 hover:bg-white/[0.08] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </a>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-xl border border-white/15 px-5 py-2 text-xs font-semibold text-white hover:bg-white/[0.05]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
