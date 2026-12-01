"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown, RotateCcw } from "lucide-react";

export default function CandidateTable({ candidates, selectedPatient, setSelectedPatient }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [cohortFilter, setCohortFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("UPDATED");
  const [sortDir, setSortDir] = useState("desc");

  const formatTime = (candidate) => {
    const rawTime = candidate.updatedAt || candidate.lastUpdated || candidate.createdAt;
    if (!rawTime) return "Just now";

    const date = new Date(rawTime);
    if (isNaN(date.getTime())) return String(rawTime);

    const now = new Date();
    const diffSeconds = Math.floor((now - date) / 1000);

    if (diffSeconds < 60) return "Just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;

    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const getTimestampMs = (candidate) => {
    const rawTime = candidate.updatedAt || candidate.lastUpdated || candidate.createdAt;
    if (!rawTime) return 0;
    const parsed = new Date(rawTime).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const cohortOptions = useMemo(() => {
    const set = new Set(candidates.map((c) => c.cohort || "Cohort B-1: Solid Tumors (50mg)"));
    return ["ALL", ...Array.from(set)];
  }, [candidates]);

  const filteredAndSorted = useMemo(() => {
    const filtered = candidates.filter((c) => {
      const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
      const matchesCohort =
        cohortFilter === "ALL" || (c.cohort || "Cohort B-1: Solid Tumors (50mg)") === cohortFilter;
      return matchesStatus && matchesCohort;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === "NAME") {
        cmp = String(a.name || "").localeCompare(String(b.name || ""));
      } else if (sortBy === "COHORT") {
        cmp = String(a.cohort || "").localeCompare(String(b.cohort || ""));
      } else if (sortBy === "STATUS") {
        cmp = String(a.status || "").localeCompare(String(b.status || ""));
      } else {
        cmp = getTimestampMs(a) - getTimestampMs(b);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [candidates, statusFilter, cohortFilter, sortBy, sortDir]);

  const toggleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(columnKey);
      setSortDir(columnKey === "UPDATED" ? "desc" : "asc");
    }
  };

  const hasActiveFilters =
    statusFilter !== "ALL" || cohortFilter !== "ALL" || sortBy !== "UPDATED" || sortDir !== "desc";

  const resetFilters = () => {
    setStatusFilter("ALL");
    setCohortFilter("ALL");
    setSortBy("UPDATED");
    setSortDir("desc");
  };

  return (
    <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Candidate work queue
          </h3>
          <span className="text-[10px] text-[#786E5E] font-mono">
            Site US-MA-001 · Scroll horizontally if needed to reach Dossier / Open · Select a row
            to open dossier
          </span>
        </div>
        <span className="text-[11px] text-[#786E5E] font-mono bg-[#FAF7F2] border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
          Showing {filteredAndSorted.length} of {candidates.length}
        </span>
      </div>

      {/* Filters & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#E8E0D4] text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-[#786E5E]">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-2 py-1 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
            >
              <option value="ALL">All statuses</option>
              <option value="Screening">Screening</option>
              <option value="Pending">Pending</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-[11px] text-[#786E5E]">
            <span>Cohort:</span>
            <select
              value={cohortFilter}
              onChange={(e) => setCohortFilter(e.target.value)}
              className="bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-2 py-1 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
            >
              {cohortOptions.map((cohort) => (
                <option key={cohort} value={cohort}>
                  {cohort === "ALL" ? "All cohorts" : cohort}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-[#786E5E]">
            <span>Sort:</span>
            <select
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [nextBy, nextDir] = e.target.value.split(":");
                setSortBy(nextBy);
                setSortDir(nextDir);
              }}
              className="bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-2 py-1 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
            >
              <option value="UPDATED:desc">Last updated (newest)</option>
              <option value="UPDATED:asc">Last updated (oldest)</option>
              <option value="NAME:asc">Candidate (A–Z)</option>
              <option value="COHORT:asc">Cohort (A–Z)</option>
              <option value="STATUS:asc">Status (A–Z)</option>
            </select>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold text-[#D96538] hover:underline flex items-center gap-1 px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Containment Container with Scroll Cue */}
      <div className="w-full overflow-x-auto rounded-[2px] border border-[#E8E0D4]/80 relative">
        <table className="w-full min-w-[780px] text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E8E0D4] bg-[#FAF7F2] text-[#786E5E] uppercase tracking-wider font-mono text-[10px]">
              <th className="py-2.5 pl-4 pr-3 font-semibold">ID</th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort("NAME")}
                  className="inline-flex items-center gap-1 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                >
                  <span>Candidate</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort("COHORT")}
                  className="inline-flex items-center gap-1 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                >
                  <span>Cohort</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">Owner</th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort("UPDATED")}
                  className="inline-flex items-center gap-1 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                >
                  <span>Last update</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort("STATUS")}
                  className="inline-flex items-center gap-1 hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                >
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold text-right">Dossier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E0D4]/60 bg-white">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center text-xs text-[#786E5E]">
                  No candidates match the current filter.{" "}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-[#D96538] font-semibold underline ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                    >
                      Clear filters
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((c) => {
                const isSelected = selectedPatient?.patientId === c.patientId;
                const ownerLabel = "Principal Investigator";

                return (
                  <tr
                    key={c.patientId}
                    tabIndex={0}
                    onClick={() => setSelectedPatient(c)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedPatient(c);
                      }
                    }}
                    className={`cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#D96538] ${
                      isSelected
                        ? "bg-[#FAF7F2] border-l-2 border-[#D96538]"
                        : "hover:bg-[#FAF7F2]/60"
                    }`}
                  >
                    <td className="py-3 pl-4 pr-3 font-mono font-bold text-[#1C1917] whitespace-nowrap">
                      {c.patientId}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#1C1917] whitespace-nowrap">
                      {c.name || "Candidate"}
                      <span className="block text-[10px] text-[#786E5E] font-mono font-normal">
                        {c.age ? `${c.age} yrs` : "Age not listed"} · {c.gender || "Not listed"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#786E5E] whitespace-nowrap">
                      {c.cohort || "Cohort B-1: Solid Tumors (50mg)"}
                    </td>
                    <td className="py-3 px-3 text-[#1C1917] font-mono text-[11px] whitespace-nowrap">
                      {ownerLabel}
                    </td>
                    <td className="py-3 px-3 text-[#786E5E] font-mono text-[11px] whitespace-nowrap">
                      {formatTime(c)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 text-[9px] font-bold rounded-[2px] tracking-wider uppercase font-mono ${
                          c.status === "Active"
                            ? "bg-[#477955]/10 text-[#477955] border border-[#477955]/30"
                            : c.status === "Screening"
                            ? "bg-[#D96538]/10 text-[#D96538] border border-[#D96538]/30"
                            : "bg-gray-100 text-gray-700 border border-gray-200"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-xs font-semibold whitespace-nowrap">
                      <span className={isSelected ? "text-[#D96538]" : "text-[#786E5E]"}>
                        {isSelected ? "Viewing" : "Open"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}