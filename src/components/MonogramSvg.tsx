export default function MonogramSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="22" />
      <path
        d="M78 52H102V74C108 60 120 51 136 51H142V76H133C113 76 102 88 102 110V152H78V52Z"
        fill="currentColor"
      />
    </svg>
  );
}
