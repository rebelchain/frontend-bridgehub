const STATUS_STYLES = {
  APPROVED: 'bg-ink text-white',
  CONFIRMED: 'bg-ink text-white',
  PAID: 'bg-ink text-white',
  PENDING: 'bg-terracotta text-white',
  PENDING_PAYMENT: 'bg-terracotta text-white',
  REJECTED: 'bg-stone text-ink border border-line',
  CANCELLED: 'bg-stone text-softblack border border-line',
  EXPIRED: 'bg-stone text-softblack border border-line',
  REFUNDED: 'bg-paper text-ink border border-ink',
  ADMIN: 'bg-terracotta text-white',
  VENDOR: 'bg-ink text-white',
  CUSTOMER: 'bg-stone text-ink',
};

const STATUS_LABELS = {
  APPROVED: 'Approved',
  PENDING: 'Pending Review',
  REJECTED: 'Rejected',
  PENDING_PAYMENT: 'Awaiting Payment',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-stone text-ink';
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-block rounded-none px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] ${style} ${className}`}
    >
      {label}
    </span>
  );
}
