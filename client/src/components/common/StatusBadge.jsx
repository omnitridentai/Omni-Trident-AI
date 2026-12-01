import {
  getTenderStatusColor,
  getVendorStatusColor,
  getBidStatusColor,
} from "../../utils/helpers";

const STATUS_LABELS = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  OPEN: "Open",
  CLOSED: "Closed",
  UNDER_REVIEW: "Under Review",
  AWARDED: "Awarded",
  CANCELLED: "Cancelled",
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
  SUBMITTED: "Submitted",
  WINNING: "Winning",
  NOT_SELECTED: "Not Selected",
};

export const getStatusLabel = (status) => STATUS_LABELS[status] || status;

const StatusBadge = ({ status, type = "tender" }) => {
  const getClass = () => {
    if (type === "vendor") return getVendorStatusColor(status);
    if (type === "bid") return getBidStatusColor(status);
    return getTenderStatusColor(status);
  };

  return <span className={getClass()}>{getStatusLabel(status)}</span>;
};

export default StatusBadge;
