/** A paragraph of the constitution's own text, set apart from the interface by its typeface. */
export function ConstitutionProse({ children, className = '' }: { children: string; className?: string }) {
  return (
    <p className={`max-w-[68ch] font-serif text-[1.075rem] leading-[1.7] whitespace-pre-line ${className}`}>
      {children}
    </p>
  );
}
