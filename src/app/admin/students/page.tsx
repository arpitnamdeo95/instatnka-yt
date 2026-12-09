"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Search,
  CalendarPlus,
  RefreshCw,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface StudentRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "student" | "partner" | "admin";
  accessStatus: string;
  expiresAt: string | null;
  completedParts: number;
  lastSignInAt: string | null;
  createdAt: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadStudents = () => {
    setLoading(true);
    fetch("/api/admin/students")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setStudents(d.students || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadStudents);
    return () => cancelAnimationFrame(raf);
  }, []);

  const extendAccess = async (student: StudentRow, extraDays: number) => {
    setBusyId(student.id);
    try {
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extend_access", studentId: student.id, extraDays }),
      });
      if (res.ok) {
        const label = extraDays === 365 ? "1 full year" : `${extraDays} days`;
        showNotice("ok", `Added ${label} of course access for ${student.name}.`);
        loadStudents();
      } else {
        showNotice("err", "Could not update course access. Please try again.");
      }
    } catch {
      showNotice("err", "Network error while updating access.");
    } finally {
      setBusyId(null);
    }
  };

  const revokeAccess = async (student: StudentRow) => {
    setBusyId(student.id);
    try {
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revoke_access", studentId: student.id }),
      });
      if (res.ok) {
        setConfirmRevokeId(null);
        showNotice("ok", `Course access removed for ${student.name}.`);
        loadStudents();
      } else {
        showNotice("err", "Could not remove course access.");
      }
    } catch {
      showNotice("err", "Network error while removing access.");
    } finally {
      setBusyId(null);
    }
  };

  const updateRole = async (student: StudentRow, role: string) => {
    setBusyId(student.id);
    try {
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_role", studentId: student.id, role }),
      });
      if (res.ok) {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === student.id ? { ...s, role: role as StudentRow["role"] } : s
          )
        );
        showNotice("ok", `${student.name} is now set as ${role}.`);
      } else {
        showNotice("err", "Could not change user role.");
      }
    } catch {
      showNotice("err", "Network error while changing role.");
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const header = "Name,Email,Phone,Role,Access Status,Expires At,Lessons Completed,Created At";
    const rows = filtered.map(
      (s) =>
        `"${s.name}","${s.email}","${s.phone}","${s.role}","${s.accessStatus}","${s.expiresAt || ""}",${s.completedParts},"${s.createdAt}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_students.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = students.filter((s) => {
    const matchesSearch =
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "enrolled" && s.accessStatus === "Enrolled") ||
      (statusFilter === "free" && s.accessStatus === "Free Preview") ||
      (statusFilter === "admin" && s.role === "admin");
    return matchesSearch && matchesStatus;
  });

  const enrolledCount = students.filter((s) => s.accessStatus === "Enrolled").length;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#141B5E] dark:text-white">
            Students &amp; Course Access
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            See everyone who signed up, check their progress, and give or remove course access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadStudents} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Download Excel (CSV)
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-2xl border p-4 text-sm font-semibold flex items-center gap-2.5 ${
            notice.type === "ok"
              ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-200"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {!configured && (
        <Card className="p-4 border-amber-300 bg-amber-50 text-xs text-amber-900">
          Database is not connected yet. Connect Supabase in <code>.env.local</code> to manage students.
        </Card>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Total Signed Up</p>
          <p className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white mt-1">
            {students.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Have Full Course</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">{enrolledCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Free Users Only</p>
          <p className="font-serif text-2xl font-bold text-[#141B5E] dark:text-white mt-1">
            {students.length - enrolledCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Admins &amp; Partners</p>
          <p className="font-serif text-2xl font-bold text-violet-600 mt-1">
            {students.filter((s) => s.role !== "student").length}
          </p>
        </Card>
      </div>

      {/* Plain-English Guide Tip */}
      <div className="rounded-2xl bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 px-4 py-3 text-xs text-violet-900 dark:text-violet-200 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>How buttons work:</strong> Click <strong>+30 Days</strong> to add 1 extra month,{" "}
          <strong>Give 1 Year</strong> to unlock the full course for free (or for direct UPI payments), and{" "}
          <strong>Remove Access</strong> to turn off a student&apos;s access anytime.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student by name, email, or phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#161229] text-sm text-[#181A1F] dark:text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: "all", label: "All Users" },
            { id: "enrolled", label: "Paid Students" },
            { id: "free", label: "Free Users" },
            { id: "admin", label: "Admins" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#6D28D9] text-white"
                  : "bg-white dark:bg-[#161229] text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F5FB] dark:bg-white/5 border-b border-black/[0.06] dark:border-white/10 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Account Type</th>
                <th className="px-5 py-3.5">Course Access</th>
                <th className="px-5 py-3.5">Progress</th>
                <th className="px-5 py-3.5">Valid Until</th>
                <th className="px-5 py-3.5 text-right">Give / Remove Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Loading student accounts...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No students match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const isBusy = busyId === s.id;
                  const isConfirming = confirmRevokeId === s.id;
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-[#FAF9FE] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#141B5E] dark:text-white">{s.name}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                        {s.phone !== "—" && (
                          <p className="text-[11px] font-mono text-slate-400">{s.phone}</p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={s.role}
                          disabled={isBusy}
                          onChange={(e) => updateRole(s, e.target.value)}
                          className="rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0E0B1A] px-2.5 py-1.5 text-xs font-bold text-[#141B5E] dark:text-white"
                        >
                          <option value="student">Student</option>
                          <option value="partner">Partner</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            s.accessStatus === "Enrolled"
                              ? "success"
                              : s.accessStatus === "Refunded"
                              ? "danger"
                              : "amber"
                          }
                        >
                          {s.accessStatus === "Enrolled"
                            ? "Full Access"
                            : s.accessStatus === "Refunded"
                            ? "Refunded"
                            : "Free Only"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs font-mono text-slate-600 dark:text-slate-300">
                        {s.completedParts} lessons done
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {s.expiresAt ? new Date(s.expiresAt).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => extendAccess(s, 30)}
                            className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-white/10 border border-black/10 dark:border-white/15 hover:border-violet-500 px-3 py-1.5 text-xs font-bold text-[#141B5E] dark:text-white transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <CalendarPlus className="h-3.5 w-3.5 text-violet-600" /> +30 Days
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => extendAccess(s, 365)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#6D28D9] hover:bg-violet-700 text-white px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Give 1 Year
                          </button>

                          {s.accessStatus === "Enrolled" &&
                            (isConfirming ? (
                              <div className="inline-flex items-center gap-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 p-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => revokeAccess(s)}
                                  className="rounded-lg bg-rose-600 text-white px-2.5 py-1 text-xs font-bold hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                                >
                                  Yes, Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRevokeId(null)}
                                  className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRevokeId(s.id)}
                                className="inline-flex items-center gap-1 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Remove Access
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
