import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Hash,
  Lock,
  User,
  XCircle,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import DecisionModal from "../components/DecisionModal";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getDashboardPathByRole } from "../routes/ProtectedRoute";
import {
  getCertificationById,
  submitVerificationDecision,
} from "../services/certificationService";

const formatDate = (value, includeTime = false) => {
  if (!value) return "—";
  const options = includeTime
    ? { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
    : { year: "numeric", month: "short", day: "numeric" };
  return new Date(value).toLocaleDateString("en-US", options);
};

const CertificationDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [certification, setCertification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remarksInput, setRemarksInput] = useState("");

  const [modalState, setModalState] = useState({
    isOpen: false,
    decision: null,
  });
  const [isDeciding, setIsDeciding] = useState(false);

  const dashboardPath = getDashboardPathByRole(user?.role);

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCertificationById(id);
      setCertification(data.certification);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Unable to load certification details.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleConfirmDecision = async (modalRemarks) => {
    if (!certification || !modalState.decision) return;
    setIsDeciding(true);
    try {
      const data = await submitVerificationDecision(certification._id, {
        decision: modalState.decision,
        remarks: modalRemarks,
      });
      setCertification(data.certification);
      showToast(
        `Certification ${modalState.decision.toLowerCase()} successfully.`,
        "success"
      );
      setModalState({ isOpen: false, decision: null });
    } catch (err) {
      const status = err.response?.status;
      const msg =
        err.response?.data?.message || "Failed to process verification decision.";
      showToast(msg, "error");
      if (status === 409) {
        setModalState({ isOpen: false, decision: null });
        loadDetails();
      }
    } finally {
      setIsDeciding(false);
    }
  };

  const isVerifier = user?.role === "VERIFIER";
  const isPending = certification?.status === "PENDING";

  return (
    <DashboardLayout
      title="Certification Details"
      subtitle="Full credential record and verification audit history"
    >
      <div className="max-w-4xl mx-auto space-y-5">
        <Link
          to={dashboardPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            <LoadingSpinner label="Loading certification details..." />
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <p className="text-red-600 font-semibold">{error}</p>
            <Link
              to={dashboardPath}
              className="inline-flex items-center justify-center mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium"
            >
              Return to Dashboard
            </Link>
          </div>
        ) : (
          certification && (
            <div className="space-y-6">
              {/* Header Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-100">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {certification.certificateName}
                      </h2>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Issued by {certification.issuingOrganization}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={certification.status} />
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <Hash className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Certificate Number
                      </p>
                      <p className="font-mono font-semibold text-slate-900 mt-0.5">
                        {certification.certificateNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Issuing Organization
                      </p>
                      <p className="font-medium text-slate-900 mt-0.5">
                        {certification.issuingOrganization}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">Issue Date</p>
                      <p className="font-medium text-slate-900 mt-0.5">
                        {formatDate(certification.issueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">Expiry Date</p>
                      <p className="font-medium text-slate-900 mt-0.5">
                        {certification.expiryDate
                          ? formatDate(certification.expiryDate)
                          : "No Expiration"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">Applicant</p>
                      <p className="font-medium text-slate-900 mt-0.5">
                        {certification.applicant?.name || "N/A"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {certification.applicant?.email || ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Submitted On
                      </p>
                      <p className="font-medium text-slate-900 mt-0.5">
                        {formatDate(certification.createdAt, true)}
                      </p>
                    </div>
                  </div>

                  <div className="sm:col-span-2 flex items-start gap-3 pt-2 border-t border-slate-100">
                    <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">Description</p>
                      <p className="text-slate-700 mt-1 whitespace-pre-line leading-relaxed">
                        {certification.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Verification Status / Audit Trail Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Verification Audit Trail
                </h3>

                {isPending ? (
                  <p className="text-sm text-slate-500">
                    This request is currently <strong>PENDING</strong> review by an authorized
                    verifier.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">Decision</p>
                      <div className="mt-1">
                        <StatusBadge status={certification.status} />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Processed By
                      </p>
                      <p className="font-medium text-slate-900 mt-1">
                        {certification.verifiedBy?.name || "Verifier"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {certification.verifiedBy?.email || ""}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Decision Timestamp
                      </p>
                      <p className="font-medium text-slate-900 mt-1">
                        {formatDate(certification.verifiedAt, true)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase">
                        Verification Remarks
                      </p>
                      <p className="text-slate-700 mt-1">
                        {certification.verificationRemarks || "No remarks provided."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Verifier Decision Controls */}
                {isVerifier && (
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    {isPending ? (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="review-remarks"
                            className="block text-sm font-medium text-slate-700 mb-1.5"
                          >
                            Verifier Remarks (pre-fills confirmation dialog)
                          </label>
                          <textarea
                            id="review-remarks"
                            rows={2}
                            value={remarksInput}
                            onChange={(e) => setRemarksInput(e.target.value)}
                            placeholder="Optional notes for approval, or required reason if rejecting..."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setModalState({ isOpen: true, decision: "VERIFIED" })
                            }
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            VERIFY Certification
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setModalState({ isOpen: true, decision: "REJECTED" })
                            }
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            REJECT Certification
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>
                            Decision locked. Processed requests cannot be verified or rejected
                            again.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white opacity-40 cursor-not-allowed"
                          >
                            VERIFY
                          </button>
                          <button
                            type="button"
                            disabled
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white opacity-40 cursor-not-allowed"
                          >
                            REJECT
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>

      <DecisionModal
        isOpen={modalState.isOpen}
        decision={modalState.decision}
        certification={certification}
        initialRemarks={remarksInput}
        isSubmitting={isDeciding}
        onConfirm={handleConfirmDecision}
        onClose={() => {
          if (!isDeciding) setModalState({ isOpen: false, decision: null });
        }}
      />
    </DashboardLayout>
  );
};

export default CertificationDetailsPage;
