/** Small stroke icons, drawn inline so they take the text colour. */
export type IconName = "inbox" | "agent" | "check-shield" | "person" | "store" | "done" | "step" | "no" | "close" | "play" | "check" | "mic";

const paths: Record<IconName, React.ReactNode> = {
  inbox: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  agent: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </>
  ),
  "check-shield": (
    <>
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  store: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  done: <path d="M20 6L9 17l-5-5" />,
  step: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M10 9l3 3-3 3" />
    </>
  ),
  no: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M6 18L18 6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </>
  ),
};

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

/** Picks an icon for a workflow step from the words in its label. */
export function iconFor(label: string, human: boolean): IconName {
  const l = label.toLowerCase();
  if (human || /\b(you|person|human|manager|reviewer|approve|approves|approval)\b/.test(l)) return "person";
  if (/(email|mail|inbox|message|arrives|comes in|request|form|invoice|pdf|document|upload|ticket|call|lead)/.test(l)) return "inbox";
  if (/(check|verif|validat|policy|rule|match|compar|score|eval|test|review)/.test(l)) return "check-shield";
  if (/(agent|\bai\b|model|read|extract|classif|sort|draft|writ|summar|research|find|answer|build|qualif|generat)/.test(l))
    return "agent";
  if (/(crm|database|record|saved|added|update|sync|erp|quickbooks|sheet|bill|stored|logged|posted|filed)/.test(l)) return "store";
  return "step";
}
