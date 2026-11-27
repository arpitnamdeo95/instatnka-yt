"use client";

import React, { useState } from "react";
import { Download, Search, CalendarPlus } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState([
    {
      id: "s1",
      name: "Rahul Kumar",
      email: "rahul@example.com",
      phone: "+91 9876543210",
      status: "Active Trial",
      endsAt: "2026-12-04",
    },
    {
      id: "s2",
      name: "Priya Sharma",
      email: "priya@example.com",
      phone: "+91 9123456789",
      status: "Paid Yearly",
      endsAt: "2027-11-26",
    },
  ]);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const extendDays = (id: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "Extended (+7d)" } : s
      )
    );
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Students & Access
          </h1>
          <p className="text-sm text-slate-500">
            Search students, check trial/paid status, and extend access manually.
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Expiry</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{s.phone}</td>
                  <td className="px-5 py-4">
                    <Badge variant={s.status.includes("Paid") ? "success" : "teal"}>
                      {s.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{s.endsAt}</td>
                  <td className="px-5 py-4 text-right">
                    <Button variant="outline" size="sm" onClick={() => extendDays(s.id)}>
                      <CalendarPlus className="h-3.5 w-3.5" /> +7 Days
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
