export default function EmptyState({ label = 'Tidak Ada Data', title, description, action = null }) {
  return (
    <div className="ed-card p-12 md:p-16 text-center flex flex-col items-center justify-center space-y-3">
      <p className="ed-label">{label}</p>
      <h3 className="ed-h5">{title}</h3>
      {description && <p className="text-[14px] text-softblack max-w-md">{description}</p>}
      {action && <div className="pt-4">{action}</div>}
    </div>
  );
}
