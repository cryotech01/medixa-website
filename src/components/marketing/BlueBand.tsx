/**
 * The Medical Blue background shared by the home hero and every inner page hero (UI brief §3, §7): one hue, lighter
 * at the top, a soft white glow and the engineering grid. Decorative only; the section that holds it sets
 * `relative isolate overflow-hidden bg-primary text-white`.
 */
export function BlueBand({ glow = '78% 38%' }: { glow?: string }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,var(--color-primary)_0%,var(--color-primary-hover)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ backgroundImage: `radial-gradient(55% 60% at ${glow}, rgb(255 255 255 / 0.14), transparent 70%)` }}
      />
      <div aria-hidden="true" className="blueprint-dark absolute inset-0 -z-10" />
    </>
  );
}
