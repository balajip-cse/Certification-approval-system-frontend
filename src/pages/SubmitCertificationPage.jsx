import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileCheck2, Loader2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useToast } from "../context/ToastContext";
import { submitCertification } from "../services/certificationService";

const SubmitCertificationPage = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    certificateName: "",
    issuingOrganization: "",
    certificateNumber: "",
    issueDate: "",
    expiryDate: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.certificateName.trim() || formData.certificateName.trim().length < 2) {
      nextErrors.certificateName = "Certificate name is required (min 2 characters).";
    }
    if (!formData.issuingOrganization.trim() || formData.issuingOrganization.trim().length < 2) {
      nextErrors.issuingOrganization = "Issuing organization is required (min 2 characters).";
    }
    if (!formData.certificateNumber.trim() || formData.certificateNumber.trim().length < 2) {
      nextErrors.certificateNumber = "Certificate number is required (min 2 characters).";
    }
    if (!formData.issueDate) {
      nextErrors.issueDate = "Issue date is required.";
    }
    if (formData.expiryDate && formData.issueDate) {
      if (new Date(formData.expiryDate) < new Date(formData.issueDate)) {
        nextErrors.expiryDate = "Expiry date cannot be earlier than the issue date.";
      }
    }
    if (!formData.description.trim() || formData.description.trim().length < 5) {
      nextErrors.description = "Description is required (min 5 characters).";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitCertification({
        certificateName: formData.certificateName.trim(),
        issuingOrganization: formData.issuingOrganization.trim(),
        certificateNumber: formData.certificateNumber.trim(),
        issueDate: formData.issueDate,
        expiryDate: formData.expiryDate || undefined,
        description: formData.description.trim(),
      });
      showToast("Certification request submitted successfully!", "success");
      navigate("/applicant/dashboard");
    } catch (err) {
      const msg =
        err.response?.data?.message || "Failed to submit certification request.";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Submit Certification Request"
      subtitle="Provide accurate certificate details for verifier review"
    >
      <div className="max-w-3xl mx-auto space-y-5">
        <Link
          to="/applicant/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Applicant Dashboard
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Certification Details</h2>
              <p className="text-xs text-slate-500">
                All new requests start with a PENDING status until reviewed by a verifier.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="certificateName"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Certificate Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="certificateName"
                  name="certificateName"
                  type="text"
                  value={formData.certificateName}
                  onChange={handleChange}
                  placeholder="e.g., AWS Certified Solutions Architect - Associate"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.certificateName && (
                  <p className="text-xs text-red-600 mt-1">{errors.certificateName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="issuingOrganization"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Issuing Organization <span className="text-red-500">*</span>
                </label>
                <input
                  id="issuingOrganization"
                  name="issuingOrganization"
                  type="text"
                  value={formData.issuingOrganization}
                  onChange={handleChange}
                  placeholder="e.g., Amazon Web Services"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.issuingOrganization && (
                  <p className="text-xs text-red-600 mt-1">{errors.issuingOrganization}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="certificateNumber"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Certificate Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="certificateNumber"
                  name="certificateNumber"
                  type="text"
                  value={formData.certificateNumber}
                  onChange={handleChange}
                  placeholder="e.g., AWS-SAA-2026-98421"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.certificateNumber && (
                  <p className="text-xs text-red-600 mt-1">{errors.certificateNumber}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="issueDate"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Issue Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="issueDate"
                  name="issueDate"
                  type="date"
                  value={formData.issueDate}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.issueDate && (
                  <p className="text-xs text-red-600 mt-1">{errors.issueDate}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expiryDate"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Expiry Date <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.expiryDate && (
                  <p className="text-xs text-red-600 mt-1">{errors.expiryDate}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the certification scope, credential verification URL, or relevant notes for the verifier..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.description && (
                  <p className="text-xs text-red-600 mt-1">{errors.description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <Link
                to="/applicant/dashboard"
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? "Submitting..." : "Submit Certification"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubmitCertificationPage;
