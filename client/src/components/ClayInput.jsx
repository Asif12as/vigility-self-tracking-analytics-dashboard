export function ClayInput({ label, className = "", ...props }) {
  return (
    <label className={`clay-field ${className}`}>
      <span className="clay-label">{label}</span>
      <input className="clay-input" {...props} />
    </label>
  );
}

export function ClaySelect({ label, className = "", children, ...props }) {
  return (
    <label className={`clay-field ${className}`}>
      <span className="clay-label">{label}</span>
      <select className="clay-select" {...props}>
        {children}
      </select>
    </label>
  );
}

