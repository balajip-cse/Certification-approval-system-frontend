import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X, XCircle } from "lucide-react";

const DecisionModal = ({
  isOpen,
  decision,
  certification,
  initialRemarks = "",
  isSubmitting = false,
  onConfirm,
  onClose,
}) => {
  const [remarks, setRemarks] = useState(initialRemarks);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setRemarks(initialRemarks || "");
      setError("");
    }
  }, [isOpen, initialRemarks, certification?._id, decision]);

  if (!isOpen || !certification) return null;

  const isVerify = decision === "VERIFIED";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isVerify && !remarks.trim()) {
      setError("Please provide remarks explaining the reason for rejection.");
      return;
    }
    setError("");
    onConfirm(remarks.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            {isVerify ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
            <h3 className="text-lg font-semibold text-slate-900">
              {isVerify ? "Confirm Certification Verification" : "Confirm Certification Rejection"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm space-y-1">
            <p className="font-semibold text-slate-900">{certification.certificateName}</p>
            <p className="text-slate-600">
              Applicant: <span className="font-medium">{certification.applicant?.name || "N/A"}</span>{" "}
              ({certification.applicant?.email || "N/A"})
            </p>
            <p className="text-slate-500 text-xs">
              Certificate #{certification.certificateNumber} • {certification.issuingOrganization}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              This action is <strong>final and irreversible</strong>. Once marked as{" "}
              <span className="font-semibold">{decision}</span>, this certification cannot be
              modified again.
            </p>
          </div>

          <div>
            <label
              htmlFor="verification-remarks"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Verification Remarks{" "}
              {!isVerify ? (
                <span className="text-red-500">*</span>
              ) : (
                <span className="text-slate-400 font-normal">(optional)</span>
              )}
            </label>
            <textarea
              id="verification-remarks"
              rows={3}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (error) setError("");
              }}
              placeholder={
                isVerify
                  ? "Enter verification notes (e.g., Credentials verified with issuing body)..."
                  : "Enter reason for rejection..."
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isSubmitting}
            />
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                isVerify
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isVerify ? "Confirm Verify" : "Confirm Reject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DecisionModal;
