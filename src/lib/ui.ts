/**
 * Utilitaire de construction de classes Tailwind.
 * Combine classes de base, variantes et classes personnalisées.
 */
export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(' ');
}

/** Construit les classes pour un input/select/textarea avec état d'erreur. */
export function inputClasses(error?: boolean): string {
  const base = 'h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400/70 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-950/60 dark:text-slate-100';
  return error
    ? `${base} border-error focus:outline-error`
    : `${base} border-slate-300 focus:outline-primary dark:border-slate-700`;
}
