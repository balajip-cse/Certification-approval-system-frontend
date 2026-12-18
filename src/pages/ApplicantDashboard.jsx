import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getMyCertifications } from "../services/certificationService";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ApplicantDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCertifications = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        const data = await getMyCertifications();
        setCertifications(data.certifications || []);
      } catch (err) {
        showToast(
          err.response?.data?.message || "Failed to load your certification requests.",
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
    return certifications.reduce(
      (acc, cert) => {
        acc.total += 1;
        if (cert.status === "PENDING") acc.pending += 1;
        else if (cert.status === "VERIFIED") acc.verified += 1;
        else if (cert.status === "REJECTED") acc.rejected += 1;
        return acc;
      },
      { total: 0, pending: 0, verified: 0, rejected: 0 }
    );
  }, [certifications]);

  return (
    <DashboardLayout
      title="Applicant Dashboard"
      subtitle="Submit and monitor your certification verification requests"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Welcome, {user?.name}</h2>
            <p className="text-blue-100 text-sm mt-1">
              Track your submitted certifications and check real-time verification remarks.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadCertifications(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-500/40 hover:bg-blue-500/60 text-white text-sm font-medium transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              to="/applicant/submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-sm font-semibold shadow-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              Submit Certification
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatsCard
            title="Total Certifications"
            value={stats.total}
            icon={Award}
            color="blue"
          />
          <StatsCard
            title="Pending Review"
            value={stats.pending}
            icon={Clock}
            color="amber"
          />
          <StatsCard
            title="Verified"
            value={stats.verified}
            icon={CheckCircle2}
            color="emerald"
          />
          <StatsCard
            title="Rejected"
            value={stats.rejected}
            icon={XCircle}
            color="red"
          />
        </div>

        {/* Certification History Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                My Certification Requests
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing all submissions linked to your account
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {certifications.length} {certifications.length === 1 ? "record" : "records"}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your certifications..." />
          ) : certifications.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">
                No certifications submitted yet
              </h4>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Submit your first certification request to have it reviewed by an authorized
                verifier.
              </p>
              <Link
                to="/applicant/submit"
                className="inline-flex items-center gap-2 mt-5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                Submit Certification
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Certificate Name</th>
                    <th className="py-3.5 px-4">Organization</th>
                    <th className="py-3.5 px-4">Certificate #</th>
                    <th className="py-3.5 px-4">Submission Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Verification Remarks</th>
                    <th className="py-3.5 px-6 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {certifications.map((cert) => (
                    <tr key={cert._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-900">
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
                      <td className="py-4 px-4 text-slate-600 max-w-xs">
                        {cert.verificationRemarks ? (
                          <span className="line-clamp-2">{cert.verificationRemarks}</span>
                        ) : (
                          <span className="text-slate-400 italic">No remarks yet</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <Link
                          to={`/certifications/${cert._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ApplicantDashboard;
