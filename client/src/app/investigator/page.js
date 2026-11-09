"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import MetricCards from "@/components/MetricCards";
import AnalyticsPanel from "@/components/AnalyticsPanel";
import CandidateTable from "@/components/CandidateTable";
import PatientDossier from "@/components/PatientDossier";
import { useAutoSync } from "@/hooks/useAutoSync";
import { auraFetch } from "@/lib/api";
import {
  Printer,
  FileText,
  Lock
} from "lucide-react";

const defaultFallbackCandidates = [
  {
    patientId: "#A-9402",
    name: "Marcus Vance",
    age: 54,
    gender: "Male",
    cohort: "Cohort B-3",
    indication: "Stage II Non-Small Cell Lung Cancer",
    vitals: { heartRate: 72, temp: "98.6°F", bp: "120/80", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: false,
    },
    biomarkers: { hba1c: 78, glucose: 45, egfr: 62 },
    status: "Screening",
    lastUpdated: "Just now",
  },
  {
    patientId: "#A-9401",
    name: "Marcus Vance",
    age: 61,
    gender: "Male",
    cohort: "Cohort B-3",
    indication: "Stage II Non-Small Cell Lung Cancer",
    vitals: { heartRate: 68, temp: "98.4°F", bp: "118/78", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: { hba1c: 82, glucose: 50, egfr: 88 },
    status: "Active",
    lastUpdated: "12m ago",
  },
];

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState(null);
  const [candidates, setCandidates] = useState(defaultFallbackCandidates);
  const [selectedPatient, setSelectedPatient] = useState(defaultFallbackCandidates[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dossierCandidate, setDossierCandidate] = useState(null);

  const handlePrintDossier = () => {
    window.print();
  };

  const loadCandidates = async () => {
    console.log("[AURA-DASHBOARD] Initializing candidate telemetry stream...");
    try {
      const response = await auraFetch("/candidates");
      if (response?.data?.length > 0) {
        console.log(`[AURA-DASHBOARD] Hydrated ${response.data.length} candidates from MongoDB.`);
        setCandidates(response.data);

        // Keep current dossier selection intact across syncs
        setSelectedPatient((prev) => {
          if (!prev) return response.data[0];
          const matched = response.data.find((c) => c.patientId === prev.patientId);
          return matched || response.data[0];
        });
      } else {
        console.warn("[AURA-DASHBOARD] Database empty. Sustaining baseline fallback candidate.");
      }
    } catch (err) {
      console.warn("[AURA-DASHBOARD] Live sync offline. Retaining baseline dataset.");
    }
  };

  // Runs once on page mount
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("aura_active_role");
    if (saved) {
      try {
        setSession(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    loadCandidates();
  }, []);

  // Auto-poll database every 5 seconds for live candidate mutations
  useAutoSync(() => {
    if (session) {
      loadCandidates();
    }
  }, 5000);

  // 21 CFR Part 11 compliant status mutation with e-signature reason
  const handleUpdateStatus = async (patientId, newStatus, reason) => {
    console.log(`[AURA-DASHBOARD] Mutation trigger: Patient [${patientId}] -> Status: [${newStatus}]`);
    try {
      const encodedId = encodeURIComponent(patientId);
      const result = await auraFetch(`/candidates/${encodedId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ 
          status: newStatus, 
          operator: session?.name || "Dr. Sarah Lin",
          operatorRole: session?.role || "Principal Investigator",
          reason: reason || "Manual protocol review gate"
        }),
      });
      if (result.success && result.data) {
        console.log("[AURA-DASHBOARD] Status mutation verified in DB & audit log:", result.data);
        setCandidates((prev) => prev.map((c) => (c.patientId === patientId ? result.data : c)));
        setSelectedPatient(result.data);
      }
    } catch (err) {
      console.error("[AURA-DASHBOARD] Status mutation failure:", err.message);
    }
  };

  const handleToggleChecklist = async (key) => {
    if (!selectedPatient) return;
    const nextVal = !selectedPatient.inclusionChecklist?.[key];
    console.log(`[AURA-DASHBOARD] Checklist toggle: [${key}] set to [${nextVal}] for ID [${selectedPatient.patientId}]`);

    try {
      const encodedId = encodeURIComponent(selectedPatient.patientId);
      const result = await auraFetch(`/candidates/${encodedId}/checklist`, {
        method: "PATCH",
        body: JSON.stringify({ 
          key, 
          value: nextVal, 
          operator: session?.name || "Dr. Sarah Lin" 
        }),
      });
      if (result.success && result.data) {
        console.log("[AURA-DASHBOARD] Checklist state committed to ledger:", result.data);
        setCandidates((prev) =>
          prev.map((c) => (c.patientId === selectedPatient.patientId ? result.data : c))
        );
        setSelectedPatient(result.data);
      }
    } catch (err) {
      console.error("[AURA-DASHBOARD] Checklist toggle failure:", err.message);
    }
  };

  const filteredCandidates = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isAuthenticated = mounted && Boolean(session);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {!isAuthenticated ? (
        <main className="flex-1 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-white border border-[#E8E0D4] p-6 sm:p-8 text-center space-y-4 rounded-[2px] shadow-sm">
            <div className="w-12 h-12 bg-[#FAF7F2] border border-[#E8E0D4] text-[#D96538] mx-auto rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#1C1917] uppercase tracking-tight font-mono">
              Clinical Workstation Locked
            </h1>
            <p className="text-xs text-[#9E9484] leading-relaxed">
              Patient dossiers, vitals telemetry, and oncological biomarker profiles are restricted to authenticated study investigators.
            </p>
            <Link
              href="/login"
              className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center uppercase tracking-wider"
            >
              Sign In via Institutional Staff Portal
            </Link>
          </div>
        </main>
      ) : (
        <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 max-w-[1720px] mx-auto w-full">
          <div className="w-full lg:col-span-8 flex flex-col gap-4 sm:gap-5">
            <MetricCards candidates={candidates} />
            <AnalyticsPanel />
            <CandidateTable
              candidates={filteredCandidates}
              selectedPatient={selectedPatient}
              setSelectedPatient={setSelectedPatient}
            />
          </div>

          <div className="w-full lg:col-span-4">
            <PatientDossier
              patient={selectedPatient}
              onUpdateStatus={handleUpdateStatus}
              onToggleChecklist={handleToggleChecklist}
            />
          </div>
        </main>
      )}
    </div>
  );
}