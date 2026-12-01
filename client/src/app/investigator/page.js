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
import { Lock } from "lucide-react";

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [mutationError, setMutationError] = useState("");

  useEffect(() => {
    document.title = "Investigator Hub · AURA Clinical Intelligence";
  }, []);

  const loadCandidates = async () => {
    setLoadingCandidates(true);
    setFetchError("");
    try {
      const response = await auraFetch("/candidates");
      const list = Array.isArray(response?.data) ? response.data : [];
      setCandidates(list);

      setSelectedPatient((prev) => {
        if (list.length === 0) return null;
        if (!prev) return list[0];
        const matched = list.find((c) => c.patientId === prev.patientId);
        return matched || list[0];
      });
    } catch (err) {
      if (err.status === 401) {
        setSession(null);
      } else if (err.status === 403) {
        setFetchError("Principal Investigator access is required to view candidate records.");
      } else {
        setFetchError(err.message || "Unable to load candidates.");
      }
    } finally {
      setLoadingCandidates(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const initSessionAndData = async () => {
      try {
        const meRes = await auraFetch("/auth/me");
        if (meRes?.success && meRes?.user) {
          setSession(meRes.user);
          await loadCandidates();
          return;
        }
      } catch {
        setSession(null);
      }
    };

    initSessionAndData();
  }, []);

  useAutoSync(() => {
    if (session) {
      loadCandidates();
    }
  }, 5000);

  const handleUpdateStatus = async (patientId, newStatus, reason) => {
    setMutationError("");
    try {
      const encodedId = encodeURIComponent(patientId);
      const result = await auraFetch(`/candidates/${encodedId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: newStatus,
          operator: "Principal Investigator",
          operatorRole: session?.role || "INVESTIGATOR",
          reason: reason || "Manual protocol review gate",
        }),
      });
      if (result.success && result.data) {
        setCandidates((prev) => prev.map((c) => (c.patientId === patientId ? result.data : c)));
        setSelectedPatient(result.data);
      }
    } catch (err) {
      setMutationError(
        err.status === 403
          ? err.message || "Principal Investigator role is required to update candidate status."
          : err.message || "Could not update candidate status."
      );
    }
  };

  const handleToggleChecklist = async (key) => {
    if (!selectedPatient) return;
    const nextVal = !selectedPatient.inclusionChecklist?.[key];
    setMutationError("");

    try {
      const encodedId = encodeURIComponent(selectedPatient.patientId);
      const result = await auraFetch(`/candidates/${encodedId}/checklist`, {
        method: "PATCH",
        body: JSON.stringify({
          key,
          value: nextVal,
          operator: "Principal Investigator",
        }),
      });
      if (result.success && result.data) {
        setCandidates((prev) =>
          prev.map((c) => (c.patientId === selectedPatient.patientId ? result.data : c))
        );
        setSelectedPatient(result.data);
      }
    } catch (err) {
      setMutationError(
        err.status === 403
          ? err.message || "Principal Investigator role is required to update eligibility checks."
          : err.message || "Could not update eligibility check."
      );
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCandidates = candidates.filter((c) => {
    if (!normalizedQuery) return true;
    return (
      c.name?.toLowerCase().includes(normalizedQuery) ||
      c.patientId?.toLowerCase().includes(normalizedQuery) ||
      c.indication?.toLowerCase().includes(normalizedQuery) ||
      c.cohort?.toLowerCase().includes(normalizedQuery) ||
      c.biomarkers?.cancerStage?.toLowerCase().includes(normalizedQuery)
    );
  });

  const isAuthenticated = mounted && Boolean(session);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {!isAuthenticated ? (
        <main className="flex-1 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-white border border-[#E7E5E4] p-6 sm:p-8 text-center space-y-4 rounded-[2px]">
            <div className="w-12 h-12 bg-[#FAF7F2] border border-[#E7E5E4] text-[#D96538] mx-auto rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#1C1917] uppercase tracking-tight font-mono">
              Sign in to view candidates
            </h1>
            <p className="text-xs text-[#57534E] leading-relaxed">
              Sign in with a Principal Investigator account to review candidate records, eligibility
              checks, and status updates.
            </p>
            <Link
              href="/login"
              className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
            >
              Sign in
            </Link>
          </div>
        </main>
      ) : (
        <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 max-w-[1720px] mx-auto w-full">
          {(fetchError || mutationError) && (
            <div className="lg:col-span-12 p-3 bg-[#FAF7F2] border border-[#D96538] text-[#D96538] text-xs rounded-[2px] flex flex-wrap items-center justify-between gap-2">
              <span>{fetchError || mutationError}</span>
              {fetchError && (
                <Link
                  href="/"
                  className="underline font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                >
                  Return to overview
                </Link>
              )}
            </div>
          )}

          <div className="w-full lg:col-span-8 flex flex-col gap-4 sm:gap-5">
            <MetricCards candidates={candidates} />
            <AnalyticsPanel candidates={candidates} />
            {loadingCandidates && candidates.length === 0 ? (
              <div className="bg-white p-6 rounded-[2px] border border-[#E7E5E4] text-xs text-[#57534E] font-mono">
                Loading candidate records...
              </div>
            ) : (
              <CandidateTable
                candidates={filteredCandidates}
                selectedPatient={selectedPatient}
                setSelectedPatient={setSelectedPatient}
              />
            )}
          </div>

          <div className="w-full lg:col-span-4">
            <PatientDossier
              patient={selectedPatient}
              currentUser={session}
              onUpdateStatus={handleUpdateStatus}
              onToggleChecklist={handleToggleChecklist}
            />
          </div>
        </main>
      )}
    </div>
  );
}