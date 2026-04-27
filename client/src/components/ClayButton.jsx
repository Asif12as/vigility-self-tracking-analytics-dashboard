export function ClayButton({ children, className = "", ...props }) {
  return (
    <button className={`clay-button ${className}`} type="button" {...props}>
      {children}
    </button>
  );
}

