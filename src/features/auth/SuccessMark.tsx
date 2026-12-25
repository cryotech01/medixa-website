/** A tick that draws itself when a step has worked (UI brief §9). The heading beside it says the same in words. */
export function SuccessMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      fill="none"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="success-mark mb-6 size-14 stroke-success"
    >
      <circle cx="28" cy="28" r="25" pathLength="1" />
      <path d="M17.5 28.5l7.5 7.5 14-15" pathLength="1" />
    </svg>
  );
}
