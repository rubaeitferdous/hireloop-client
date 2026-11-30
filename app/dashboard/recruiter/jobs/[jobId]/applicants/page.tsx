"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react"

import { useDashboard, ApplicationStatus, ApplicationRecord } from "@/lib/dashboard-context"
import { mockJobs } from "@/lib/mock-data"

const STATUS_OPTIONS: ApplicationStatus[] = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Offered",
  "Rejected",
]

const STATUS_BADGES: Record<ApplicationStatus, string> = {
  Applied: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Under Review": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Shortlisted: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  Offered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
}

export default function JobApplicantsPage() {
  const params = useParams()
  const jobId = params?.jobId as string

  const {
    applications,
    updateApplicantStatus,
    updateApplicationNotes,
    scheduleInterview,
    recruiterJobs,
  } = useDashboard()

  const [emailAlertToast, setEmailAlertToast] = React.useState<string | null>(null)
  const [selectedApplicant, setSelectedApplicant] = React.useState<ApplicationRecord | null>(null)
  const [candidateNotes, setCandidateNotes] = React.useState("")
  const [isScheduleOpen, setIsScheduleOpen] = React.useState(false)
  const [interviewDate, setInterviewDate] = React.useState("Dec 5, 2026 at 2:00 PM EST")
  const [interviewLink, setInterviewLink] = React.useState("Google Meet (meet.google.com/hlo-hire-talk)")

  const job = recruiterJobs.find((j) => j.id === jobId) || mockJobs[0]
  const jobApplicants = applications.filter((a) => a.jobId === jobId)

  const handleStatusChange = (
    appId: string,
    applicantName: string,
    applicantEmail: string,
    newStatus: ApplicationStatus
  ) => {
    updateApplicantStatus(appId, newStatus)
    setEmailAlertToast(
      `Email dispatched to ${applicantName} (${applicantEmail}): Status updated to "${newStatus}".`
    )
    if (selectedApplicant && selectedApplicant.id === appId) {
      setSelectedApplicant((prev) => (prev ? { ...prev, status: newStatus } : null))
    }
    setTimeout(() => setEmailAlertToast(null), 5000)
  }

  const handleOpenCandidateModal = (app: ApplicationRecord) => {
    setSelectedApplicant(app)
    setCandidateNotes(app.notes || "")
    setIsScheduleOpen(false)
  }

  const handleSaveNotes = () => {
    if (!selectedApplicant) return
    updateApplicationNotes(selectedApplicant.id, candidateNotes)
    setSelectedApplicant((prev) => (prev ? { ...prev, notes: candidateNotes } : null))
    setEmailAlertToast("Internal interviewer notes saved.")
    setTimeout(() => setEmailAlertToast(null), 3000)
  }

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedApplicant) return
    scheduleInterview(selectedApplicant.id, interviewDate, interviewLink)
    setSelectedApplicant((prev) =>
      prev
        ? {
            ...prev,
            status: "Shortlisted",
            interviewDate,
            interviewLocation: interviewLink,
          }
        : null
    )
    setIsScheduleOpen(false)
    setEmailAlertToast(`Interview invite dispatched to ${selectedApplicant.seekerEmail}!`)
    setTimeout(() => setEmailAlertToast(null), 5000)
  }

  // Export Applicants CSV
  const handleExportCSV = () => {
    if (jobApplicants.length === 0) return

    const headers = ["Application ID", "Candidate Name", "Email", "Applied Date", "Status", "Resume", "Notes", "Interview Date"]
    const rows = jobApplicants.map((a) => [
      `"${a.id}"`,
      `"${a.seekerName}"`,
      `"${a.seekerEmail}"`,
      `"${a.appliedAt}"`,
      `"${a.status}"`,
      `"${a.resumeUrl}"`,
      `"${(a.notes || "").replace(/"/g, '""')}"`,
      `"${a.interviewDate || ""}"`,
    ])

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `applicants_${job.id}_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/dashboard/recruiter/jobs"
          className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Manage Jobs</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="font-space-mono text-xs uppercase tracking-wider text-brand-light">
              Candidate Pipeline
            </span>
            <h1 className="font-manrope text-2xl font-bold text-white mt-1">
              Applicants for: {job.title}
            </h1>
            <p className="text-xs text-white/50">
              {job.companyName} • {job.location} • {job.salary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {jobApplicants.length > 0 && (
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Candidates</span>
              </button>
            )}

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2 text-xs">
              <Users className="h-4 w-4 text-brand-light" />
              <span className="font-bold text-white font-space-mono">{jobApplicants.length}</span>
              <span className="text-white/60">Candidates in review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Email Alert Banner */}
      {emailAlertToast && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-400">
          <Mail className="h-4 w-4 shrink-0" />
          <span>{emailAlertToast}</span>
        </div>
      )}

      {/* Applicants Table */}
      {jobApplicants.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.01] p-12 text-center">
          <Users className="h-10 w-10 text-white/40" />
          <h3 className="mt-4 font-manrope text-base font-bold text-white">No applications received yet</h3>
          <p className="mt-1 text-xs text-white/60">
            Once job seekers submit applications for this role, they will appear here with instant resume review.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d12]/95 shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-white/50">
              <tr>
                <th className="py-4 px-5">Candidate Name</th>
                <th className="py-4 px-4">Contact Email</th>
                <th className="py-4 px-4">Applied</th>
                <th className="py-4 px-4">Resume / Notes</th>
                <th className="py-4 px-5 text-right">Review & Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/80">
              {jobApplicants.map((app) => (
                <tr key={app.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-xs font-bold text-white">
                        {app.seekerName[0]}
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => handleOpenCandidateModal(app)}
                          className="font-manrope font-bold text-white hover:text-brand-light text-sm text-left"
                        >
                          {app.seekerName}
                        </button>
                        {app.coverLetter && (
                          <span className="text-[11px] text-white/45 italic line-clamp-1 max-w-[200px] block">
                            &ldquo;{app.coverLetter}&rdquo;
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-mono text-white/70">
                    {app.seekerEmail}
                  </td>

                  <td className="py-4 px-4 text-white/60">
                    {app.appliedAt}
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-1 text-[11px] text-white/70">
                        <FileText className="h-3 w-3 text-brand-light" />
                        <span className="truncate max-w-[120px]">{app.resumeUrl}</span>
                      </span>
                      {app.notes && (
                        <span className="inline-flex items-center rounded-full bg-purple-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-purple-300">
                          Notes
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-5 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(
                            app.id,
                            app.seekerName,
                            app.seekerEmail,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none bg-[#121218] ${STATUS_BADGES[app.status]}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#121218] text-white">
                            {opt}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleOpenCandidateModal(app)}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors"
                      >
                        Review
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Candidate Review Modal */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-[#111118] p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedApplicant(null)}
              className="absolute top-5 right-5 text-white/50 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Candidate Header */}
            <div className="flex items-start gap-4 border-b border-white/10 pb-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand to-purple-500 text-lg font-bold text-white shadow-lg">
                {selectedApplicant.seekerName[0]}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-manrope text-xl font-bold text-white">
                    {selectedApplicant.seekerName}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      STATUS_BADGES[selectedApplicant.status]
                    }`}
                  >
                    {selectedApplicant.status}
                  </span>
                </div>
                <p className="text-xs text-white/60 font-mono mt-0.5">
                  {selectedApplicant.seekerEmail} • Applied {selectedApplicant.appliedAt}
                </p>
              </div>
            </div>

            {/* Quick Status Stepper */}
            <div className="mt-5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-white/50 mb-2">
                Pipeline Status Progression
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedApplicant.id,
                        selectedApplicant.seekerName,
                        selectedApplicant.seekerEmail,
                        status
                      )
                    }
                    className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                      selectedApplicant.status === status
                        ? "border-brand bg-brand text-white shadow-md shadow-brand/30"
                        : "border-white/10 bg-white/[0.02] text-white/60 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Cover Letter */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#0d0d12] p-4 text-xs">
              <span className="block font-semibold text-white/80 mb-1">Candidate Statement / Cover Letter</span>
              <p className="text-white/70 leading-relaxed italic">
                {selectedApplicant.coverLetter || "No cover letter submitted for this role."}
              </p>
            </div>

            {/* Resume Section */}
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0d0d12] p-4 text-xs">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-brand-light" />
                <div>
                  <span className="font-semibold text-white block">
                    {selectedApplicant.resumeUrl || "candidate_resume_2026.pdf"}
                  </span>
                  <span className="text-[11px] text-white/40">Verified PDF Resume • 2.4 MB</span>
                </div>
              </div>

              <a
                href={selectedApplicant.resumeUrl || "#"}
                target="_blank"
                rel="noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] border border-white/10 px-3.5 py-1.5 font-semibold text-white/90 hover:bg-white/[0.1] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
            </div>

            {/* Scheduled Interview Banner (if any) */}
            {selectedApplicant.interviewDate && (
              <div className="mt-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4 text-xs text-purple-300 flex items-start gap-3">
                <Video className="h-4 w-4 mt-0.5 shrink-0 text-purple-400" />
                <div>
                  <span className="font-bold text-white block">Interview Scheduled</span>
                  <span className="text-[11px] text-purple-200">
                    {selectedApplicant.interviewDate} via {selectedApplicant.interviewLocation}
                  </span>
                </div>
              </div>
            )}

            {/* Interview Scheduler Form Accordion */}
            {isScheduleOpen ? (
              <form onSubmit={handleConfirmSchedule} className="mt-4 rounded-2xl border border-brand/40 bg-brand/5 p-4 text-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-brand-light" />
                    <span>Set Interview Meeting</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsScheduleOpen(false)}
                    className="text-white/50 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label className="block text-white/70 mb-1">Date & Time</label>
                  <input
                    type="text"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2 text-white focus:outline-none focus:border-brand"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white/70 mb-1">Meeting Link / Room</label>
                  <input
                    type="text"
                    value={interviewLink}
                    onChange={(e) => setInterviewLink(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2 text-white focus:outline-none focus:border-brand"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-brand py-2 font-semibold text-white shadow-md hover:bg-brand/90"
                >
                  Confirm & Send Calendar Invite
                </button>
              </form>
            ) : (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(true)}
                  className="w-full rounded-2xl border border-brand/30 bg-brand/10 py-2.5 text-xs font-semibold text-brand-light hover:bg-brand/15 transition-colors flex items-center justify-center gap-2"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Schedule Interview with Candidate</span>
                </button>
              </div>
            )}

            {/* Recruiter Internal Notes */}
            <div className="mt-4 space-y-2 text-xs">
              <label className="block font-semibold text-white/80">
                Interviewer Private Notes (Recruiter Eyes Only)
              </label>
              <textarea
                value={candidateNotes}
                onChange={(e) => setCandidateNotes(e.target.value)}
                rows={3}
                placeholder="Add evaluation remarks, salary expectations, technical strengths..."
                className="w-full rounded-xl border border-white/10 bg-[#0d0d12] p-3 text-white placeholder:text-white/30 focus:outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-1.5 font-semibold text-white hover:bg-white/[0.1]"
              >
                Save Candidate Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
