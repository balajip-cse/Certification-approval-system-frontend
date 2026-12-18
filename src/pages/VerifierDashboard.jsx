import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import DecisionModal from "../components/DecisionModal";
import LoadingSpinner from "../components/LoadingSpinner";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  getAllCertifications,
  submitVerificationDecision,
} from "../services/certificationService";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const VerifierDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [allCertifications, setAllCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalState, setModalState] = useState({
    isOpen: false,
    decision: null,
    certification: null,
  });
  const [isDeciding, setIsDeciding] = useState(false);

  const loadCertifications = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const data = await getAllCertifications();
        setAllCertifications(data.certifications || []);
      } catch (err) {
        showToast(
          err.response?.data?.message || "Failed to load certification requests.",
          "error"
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadCertifications(false);
  }, [loadCertifications]);

  const stats = useMemo(() => {
    return allCertifications.reduce(
      (acc, cert) => {
        acc.total += 1;
        if (cert.status === "PENDING") acc.pending += 1;
        else if (cert.status === "VERIFIED") acc.verified += 1;
        else if (cert.status === "REJECTED") acc.rejected += 1;
        return acc;
      },
      { total: 0, pending: 0, verified: 0, rejected: 0 }
    );
  }, [allCertifications]);

  const filteredCertifications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allCertifications.filter((cert) => {
      const matchesStatus = statusFilter === "ALL" || cert.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        cert.certificateName?.toLowerCase().includes(query) ||
        cert.issuingOrganization?.toLowerCase().includes(query) ||
        cert.certificateNumber?.toLowerCase().includes(query) ||
        cert.applicant?.name?.toLowerCase().includes(query) ||
        cert.applicant?.email?.toLowerCase().includes(query)
      );
    });
  }, [allCertifications, statusFilter, searchQuery]);

  const openDecisionModal = (certification, decision) => {
    if (certification.status !== "PENDING") return;
    setModalState({
      isOpen: true,
      decision,
      certification,
    });
  };

  const closeDecisionModal = () => {
    if (isDeciding) return;
    setModalState({ isOpen: false, decision: null, certification: null });
  };

  const handleConfirmDecision = async (remarks) => {
    const { certification, decision } = modalState;
    if (!certification || !decision) return;

    setIsDeciding(true);
    try {
      const data = await submitVerificationDecision(certification._id, {
        decision,
        remarks,
      });

      setAllCertifications((prev) =>
        prev.map((item) =>
          item._id === certification._id ? data.certification : item
        )
      );

      showToast(
        `Certification ${decision.toLowerCase()} successfully.`,
        "success"
      );
      setModalState({ isOpen: false, decision: null, certification: null });
    } catch (err) {
      const status = err.response?.status;
      const msg =
        err.response?.data?.message || "Failed to process verification decision.";
      showToast(msg, "error");
      if (status === 409) {
        setModalState({ isOpen: false, decision: null, certification: null });
        loadCertifications(true);
      }
    } finally {
      setIsDeciding(false);
    }
  };

  return (
    <DashboardLayout
      title="Verifier Dashboard"
      subtitle="Review, verify, or reject submitted certification requests"
    >
      <div className="space-y-6">
        {/* Welcome / Actions Bar */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Welcome, {user?.name}</h2>
            <p className="text-blue-100 text-sm mt-1">
              Each pending request can be verified or rejected exactly once.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadCertifications(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-sm font-semibold shadow-xs transition-colors self-start sm:self-auto disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Queue
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatsCard
            title="Total Requests"
            value={stats.total}
            icon={Award}
            color="blue"
          />
          <StatsCard
            title="Pending Requests"
            value={stats.pending}
            icon={Clock}
            color="amber"
          />
          <StatsCard
            title="Verified Requests"
            value={stats.verified}
            icon={CheckCircle2}
            color="emerald"
          />
          <StatsCard
            title="Rejected Requests"
            value={stats.rejected}
            icon={XCircle}
            color="red"
          />
        </div>

        {/* Requests Table & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                All Certification Requests
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {filteredCertifications.length} of {allCertifications.length} total requests
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applicant, certificate, org..."
                  className="pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading certification queue..." />
          ) : filteredCertifications.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">
                No matching certification requests
              </h4>
              <p className="text-sm text-slate-500 mt-1">
                {allCertifications.length === 0
                  ? "No applicants have submitted certifications yet."
                  : "Try adjusting your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Applicant</th>
                    <th className="py-3.5 px-4">Certificate</th>
                    <th className="py-3.5 px-4">Issuing Organization</th>
                    <th className="py-3.5 px-4">Certificate #</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredCertifications.map((cert) => {
                    const isPending = cert.status === "PENDING";
                    return (
                      <tr key={cert._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-6">
                          <p className="font-semibold text-slate-900">
                            {cert.applicant?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {cert.applicant?.email || "—"}
                          </p>
                        </td>
                        <td className="py-4 px-4 font-medium text-slate-900">
                          {cert.certificateName}
                        </td>
                        <td className="py-4 px-4 text-slate-600">{cert.issuingOrganization}</td>
                        <td className="py-4 px-4 font-mono text-xs text-slate-700">
                          {cert.certificateNumber}
                        </td>
                        <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                          {formatDate(cert.createdAt)}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <StatusBadge status={cert.status} />
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/certifications/${cert._id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Review
                            </Link>
                            <button
                              type="button"
                              disabled={!isPending}
                              onClick={() => openDecisionModal(cert, "VERIFIED")}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              VERIFY
                            </button>
                            <button
                              type="button"
                              disabled={!isPending}
                              onClick={() => openDecisionModal(cert, "REJECTED")}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              REJECT
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <DecisionModal
        isOpen={modalState.isOpen}
        decision={modalState.decision}
        certification={modalState.certification}
        isSubmitting={isDeciding}
        onConfirm={handleConfirmDecision}
        onClose={closeDecisionModal}
      />
    </DashboardLayout>
  );
};

export default VerifierDashboard;
