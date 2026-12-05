"use client";

import React, { useEffect, useState } from "react";
import { Download, Search, CalendarPlus, RefreshCw, ShieldAlert } from "lucide-react";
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
  const [toast, setToast] = useState("");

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

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const extendAccess = async (studentId: string, extraDays: number) => {
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "extend_access", studentId, extraDays }),
    });
    if (res.ok) {
      flash(`Granted/extended +${extraDays} days of course access!`);
      loadStudents();
    } else {
      flash("Could not update access.");
    }
  };

  const revokeAccess = async (studentId: string) => {
    if (!window.confirm("Revoke active course access for this user?")) return;
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke_access", studentId }),
    });
    if (res.ok) {
      flash("Course access revoked.");
      loadStudents();
    }
  };

  const updateRole = async (studentId: string, role: string) => {
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_role", studentId, role }),
    });
    if (res.ok) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId ? { ...s, role: role as StudentRow["role"] } : s
        )
      );
      flash(`Role updated to ${role}.`);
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
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Students &amp; Course Access
          </h1>
          <p className="text-sm text-muted">
            Live registered accounts from Supabase Auth &amp; Profiles. Grant, extend, or revoke course access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadStudents} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {toast && (
        <Card className="p-3 bg-peacock/10 border-peacock/30 text-xs font-semibold text-peacock">
          {toast}
        </Card>
      )}

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to manage live students.
        </Card>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted">Total Accounts</p>
          <p className="font-serif text-2xl font-bold text-forest mt-1">{students.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Enrolled (Active)</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">{enrolledCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Free Preview</p>
          <p className="font-serif text-2xl font-bold text-forest mt-1">
            {students.length - enrolledCount}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Admins / Partners</p>
          <p className="font-serif text-2xl font-bold text-peacock mt-1">
            {students.filter((s) => s.role !== "student").length}
          </p>
        </Card>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-forest/20 bg-cream-2 text-sm text-ink focus:outline-none focus:border-forest"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: "all", label: "All" },
            { id: "enrolled", label: "Enrolled" },
            { id: "free", label: "Free Preview" },
            { id: "admin", label: "Admins" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-forest text-white"
                  : "bg-cream-2 text-forest/80 border border-forest/15"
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
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Access</th>
                <th className="px-5 py-3.5">Progress</th>
                <th className="px-5 py-3.5">Expiry</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    Loading live student accounts...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-cream">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-forest">{s.name}</p>
                      <p className="text-xs text-muted">{s.email}</p>
                      {s.phone !== "—" && (
                        <p className="text-[11px] font-mono text-muted">{s.phone}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={s.role}
                        onChange={(e) => updateRole(s.id, e.target.value)}
                        className="rounded-lg border border-forest/20 bg-cream px-2 py-1 text-xs font-semibold text-forest"
                      >
                        <option value="student">student</option>
                        <option value="partner">partner</option>
                        <option value="admin">admin</option>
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
                        {s.accessStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs font-mono text-forest">
                      {s.completedParts} parts done
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {s.expiresAt ? new Date(s.expiresAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => extendAccess(s.id, 30)}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" /> +30d
                        </Button>
                        <Button
                          variant="teal"
                          size="sm"
                          onClick={() => extendAccess(s.id, 365)}
                        >
                          +1 Yr
                        </Button>
                        {s.accessStatus === "Enrolled" && (
                          <button
                            type="button"
                            onClick={() => revokeAccess(s.id)}
                            className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Revoke access"
                          >
                            <ShieldAlert className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
