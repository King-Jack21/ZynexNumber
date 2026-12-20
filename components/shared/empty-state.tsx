import { SpeechBubble } from "@/components/shared/speech-bubble";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/** Ilustrasi placeholder manga: panel kosong dengan speed line + tanda (!). */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <svg viewBox="0 0 160 120" className="h-32 w-44" role="img" aria-label="Ilustrasi kosong">
        <rect x="8" y="8" width="144" height="104" rx="12" fill="#FFF8E7" stroke="#000" strokeWidth="4" />
        <g stroke="#000" strokeWidth="3" strokeLinecap="square">
          <line x1="24" y1="30" x2="64" y2="30" />
          <line x1="24" y1="42" x2="52" y2="42" />
          <line x1="24" y1="54" x2="70" y2="54" />
          <line x1="24" y1="66" x2="46" y2="66" />
        </g>
        <circle cx="116" cy="52" r="22" fill="#FFD93D" stroke="#000" strokeWidth="4" />
        <text x="116" y="62" textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize="28" fill="#000">?</text>
      </svg>
      <SpeechBubble>
        <p className="font-display text-base">{title}</p>
        {description ? <p className="mt-1 font-body text-xs opacity-80">{description}</p> : null}
      </SpeechBubble>
      {action}
    </div>
  );
}
