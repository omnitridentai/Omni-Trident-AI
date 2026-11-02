import { format, formatDistanceToNow, isPast, differenceInSeconds, differenceInMinutes, differenceInHours, differenceInDays } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'dd MMM yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'dd MMM yyyy, h:mm a');
};

export const formatRelative = (date) => {
  if (!date) return '—';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatCurrency = (amount, currency = 'NPR') => {
  if (amount == null) return '—';
  return `${currency} ${Number(amount).toLocaleString('en-IN')}`;
};

export const getTimeRemaining = (endDate) => {
  if (!endDate) return null;
  const end = new Date(endDate);
  if (isPast(end)) return null;

  const totalSeconds = differenceInSeconds(end, new Date());
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

export const isDeadlinePassed = (date) => {
  if (!date) return false;
  return isPast(new Date(date));
};

export const getTenderStatusColor = (status) => {
  const map = {
    DRAFT: 'badge-draft',
    PUBLISHED: 'badge-published',
    OPEN: 'badge-open',
    CLOSED: 'badge-closed',
    UNDER_REVIEW: 'badge-review',
    AWARDED: 'badge-awarded',
    CANCELLED: 'badge-cancelled',
  };
  return map[status] || 'badge-draft';
};

export const getVendorStatusColor = (status) => {
  const map = {
    PENDING: 'badge-pending',
    APPROVED: 'badge-approved',
    REJECTED: 'badge-rejected',
    SUSPENDED: 'badge-suspended',
  };
  return map[status] || 'badge-pending';
};

export const getBidStatusColor = (status) => {
  const map = {
    SUBMITTED: 'badge-submitted',
    UNDER_REVIEW: 'badge-review',
    WINNING: 'badge-winning',
    NOT_SELECTED: 'badge-not-selected',
  };
  return map[status] || 'badge-submitted';
};

export const truncate = (str, n = 80) => {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '...' : str;
};

export const getErrorMessage = (error) => {
  return error?.response?.data?.message || error?.message || 'An unexpected error occurred.';
};

export const PRODUCT_CATEGORIES = [
  'Surgical Supplies',
  'PPE',
  'Disposables',
  'IV Consumables',
  'Wound Care',
  'Diagnostics',
  'Pharmaceuticals',
  'Medical Equipment',
  'Laboratory Supplies',
  'Orthopaedic Supplies',
  'Radiology Supplies',
  'Dental Supplies',
  'Cleaning & Disinfection',
  'Other',
];

export const NEPAL_PROVINCES = [
  'Koshi Province',
  'Madhesh Province',
  'Bagmati Province',
  'Gandaki Province',
  'Lumbini Province',
  'Karnali Province',
  'Sudurpashchim Province',
];
