import { CheckCircle2, Clock, XCircle } from "lucide-react";

const STATUS_CONFIG = {
  PENDING: {
    label: "PENDING",
    classes: "bg-amber-100 text-amber-800 border-amber-200",
    Icon: Clock,
  },
  VERIFIED: {
    label: "VERIFIED",
    classes: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  REJECTED: {
    label: "REJECTED",
    classes: "bg-red-100 text-red-800 border-red-200",
    Icon: XCircle,
  },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
