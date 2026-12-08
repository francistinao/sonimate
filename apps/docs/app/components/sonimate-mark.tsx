export function SonimateMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.08}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3.4 31.96C3.52 18.96 5.56 7.76 7 7.76C9.82 7.76 10.9 56.16 13.72 56.16C16.61 56.16 17.71 14.88 20.6 14.88C23.51 14.88 24.61 46.88 27.52 46.88C30.38 46.88 31.46 21.88 34.32 21.88C37.08 21.88 38.12 38.4 40.88 38.4C43.48 38.4 44.48 28.88 47.08 28.88C49.4 28.88 50.2 31.96 52.6 31.96H59" />
      <circle cx="59" cy="31.96" r="3.08" fill="currentColor" stroke="none" />
    </svg>
  );
}
