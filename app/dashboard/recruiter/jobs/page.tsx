"use client"

import * as React from "react"
import Link from "next/link"
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
  X,
} from "lucide-react"

import { useDashboard } from "@/lib/dashboard-context"
import { Job } from "@/lib/mock-data"

export default function RecruiterManageJobsPage() {
  const { myCompany, recruiterJobs, updateJob, deleteJob, toggleJobClose, recruiterPlan, applications } = useDashboard()

  const companyJobs = recruiterJobs.filter((j) => myCompany && j.companyId === myCompany.id)
  const activeCount = companyJobs.filter((j) => j.status !== "Closed").length
  const isLimitReached = activeCount >= recruiterPlan.activeJobsLimit

  // Edit Job State
  const [editingJob, setEditingJob] = React.useState<Job | null>(null)
  const [editFormData, setEditFormData] = React.useState({
    title: "",
    salary: "",
    location: "",
    jobType: "Full-time",
    experienceLevel: "Senior",
    deadline: "",
    status: "Active" as "Active" | "Closed" | "Draft",
  })
  const [editSuccessToast, setEditSuccessToast] = React.useState<string | null>(null)

  const handleOpenEdit = (job: Job) => {
    setEditingJob(job)
    setEditFormData({
      title: job.title,
      salary: job.salary,
      location: job.location,
      jobType: job.jobType,
      experienceLevel: job.experienceLevel,
      deadline: job.deadline,
      status: (job.status || "Active") as "Active" | "Closed" | "Draft",
    })
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingJob) return

    updateJob(editingJob.id, {
      title: editFormData.title,
      salary: editFormData.salary,
      location: editFormData.location,
      jobType: editFormData.jobType as Job["jobType"],
      experienceLevel: editFormData.experienceLevel as Job["experienceLevel"],
      deadline: editFormData.deadline,
      status: editFormData.status,
    })

    setEditSuccessToast(`Job posting "${editFormData.title}" updated successfully!`)
    setEditingJob(null)
    setTimeout(() => setEditSuccessToast(null), 4000)
  }

  const handleDelete = (jobId: string, title: string) => {
    if (confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      deleteJob(jobId)
    }
  }

  // Export to CSV
  const handleExportCSV = () => {
    if (companyJobs.length === 0) return

    const headers = ["Job ID", "Title", "Company", "Location", "Type", "Salary", "Status", "Applicants", "Posted Date", "Deadline"]
    const rows = companyJobs.map((j) => {
      const applicantCount = applications.filter((a) => a.jobId === j.id).length
      return [
        `"${j.id}"`,
        `"${j.title.replace(/"/g, '""')}"`,
        `"${j.companyName}"`,
        `"${j.location}"`,
        `"${j.jobType}"`,
        `"${j.salary}"`,
        `"${j.status}"`,
        applicantCount,
        `"${j.postedAt}"`,
        `"${j.deadline}"`,
      ]
    })

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `hireloop_jobs_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-manrope text-2xl font-bold text-white">Manage Job Postings ({companyJobs.length})</h1>
          <p className="text-xs sm:text-sm text-white/60">
            Publish, close, edit, and review applicants across all your active hiring requisitions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {companyJobs.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          <Link
            href="/dashboard/recruiter/jobs/new"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-md transition-all ${
              isLimitReached
                ? "bg-white/10 cursor-not-allowed opacity-50"
                : "bg-brand hover:bg-brand/90 hover:shadow-[0_0_20px_rgba(92,83,254,0.4)]"
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Post New Job</span>
          </Link>
        </div>
      </div>

      {/* Edit Success Toast */}
      {editSuccessToast && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{editSuccessToast}</span>
        </div>
      )}

      {/* Plan Quota Meter Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d0d12]/95 p-4 text-xs">
        <div>
          <span className="text-white/60">
            Active Job Capacity ({recruiterPlan.name} Plan):
          </span>
          <span className="font-bold text-white ml-1.5 font-space-mono">
            {activeCount} / {recruiterPlan.activeJobsLimit} active
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-36 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-brand rounded-full transition-all"
              style={{ width: `${Math.min((activeCount / recruiterPlan.activeJobsLimit) * 100, 100)}%` }}
            />
          </div>
          <Link href="/dashboard/recruiter/billing" className="text-brand-light font-semibold hover:underline">
            Upgrade Plan
          </Link>
        </div>
      </div>

      {/* Table */}
      {companyJobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.01] p-12 text-center">
          <Briefcase className="h-10 w-10 text-white/40" />
          <h3 className="mt-4 font-manrope text-base font-bold text-white">No job postings created yet</h3>
          <p className="mt-1 text-xs text-white/60">Create your first role to start collecting top candidates.</p>
          <Link
            href="/dashboard/recruiter/jobs/new"
            className="mt-5 rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white shadow-md hover:bg-brand/90"
          >
            Post a Job
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d12]/95 shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-white/50">
              <tr>
                <th className="py-4 px-5">Job Title</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Applicants</th>
                <th className="py-4 px-4">Posted</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/80">
              {companyJobs.map((job) => {
                const isClosed = job.status === "Closed"
                const appCount = applications.filter((a) => a.jobId === job.id).length

                return (
                  <tr key={job.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-manrope font-bold text-white hover:text-brand-light transition-colors text-sm"
                      >
                        {job.title}
                      </Link>
                      <span className="block text-[11px] text-white/50 font-mono">{job.salary} • {job.location}</span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          !isClosed
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-white/10 text-white/50 border border-white/10"
                        }`}
                      >
                        {!isClosed ? "Active" : "Closed"}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <Link
                        href={`/dashboard/recruiter/jobs/${job.id}/applicants`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand-light hover:underline"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>{appCount} applicants</span>
                      </Link>
                    </td>

                    <td className="py-4 px-4 text-white/60">
                      {job.postedAt}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/recruiter/jobs/${job.id}/applicants`}
                          title="View Applicants"
                          className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(job)}
                          title="Edit Job Details"
                          className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 hover:text-brand-light"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleJobClose(job.id)}
                          title={isClosed ? "Reopen Job" : "Close Job"}
                          className="rounded-lg border border-white/10 p-2 text-white/70 hover:bg-white/5 hover:text-white"
                        >
                          {isClosed ? <ToggleRight className="h-3.5 w-3.5 text-emerald-400" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(job.id, job.title)}
                          title="Delete Job"
                          className="rounded-lg border border-white/10 p-2 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/20 bg-[#121218] p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setEditingJob(null)}
              className="absolute top-5 right-5 text-white/50 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-manrope text-xl font-bold text-white">Edit Job Posting</h3>
            <p className="mt-1 text-xs text-white/60">
              Update compensation, location, or requisition deadline for this opening.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block text-white/70 font-semibold mb-1">Job Title</label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Compensation</label>
                  <input
                    type="text"
                    value={editFormData.salary}
                    onChange={(e) => setEditFormData({ ...editFormData, salary: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white/70 font-semibold mb-1">Location</label>
                  <input
                    type="text"
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Job Type</label>
                  <select
                    value={editFormData.jobType}
                    onChange={(e) => setEditFormData({ ...editFormData, jobType: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white/70 font-semibold mb-1">Experience Level</label>
                  <select
                    value={editFormData.experienceLevel}
                    onChange={(e) => setEditFormData({ ...editFormData, experienceLevel: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                  >
                    <option value="Entry">Entry</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Lead</option>
                    <option value="Principal">Principal</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/70 font-semibold mb-1">Application Deadline</label>
                  <input
                    type="text"
                    value={editFormData.deadline}
                    onChange={(e) => setEditFormData({ ...editFormData, deadline: e.target.value })}
                    placeholder="e.g. Dec 31, 2026"
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-white/70 font-semibold mb-1">Publishing Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as any })}
                    className="w-full rounded-xl border border-white/10 bg-[#0d0d12] px-3.5 py-2.5 text-white focus:outline-none focus:border-brand"
                  >
                    <option value="Active">Active (Public)</option>
                    <option value="Closed">Closed</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-white/70 hover:bg-white/[0.04]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-5 py-2 font-semibold text-white shadow-md hover:bg-brand/90"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
