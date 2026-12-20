import { cn } from "@/lib/utils";

type Tone = "neutral" | "error" | "success" | "info";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-paper text-ink",
  error: "bg-zy-red text-paper",
  success: "bg-zy-green text-ink",
  info: "bg-zy-blue text-paper",
};

interface SpeechBubbleProps {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
  showTail?: boolean;
}

/** Balon ucapan manga: dipakai untuk error, info, dan empty state. */
export function SpeechBubble({ children, tone = "neutral", className, showTail = true }: SpeechBubbleProps) {
  return (
    <div className={cn("speech-bubble px-4 py-3 text-sm font-heading", toneClasses[tone], showTail && "mb-3", className)}>
      {children}
      {showTail && <span className="sr-only">Ekor balon</span>}
    </div>
  );
}
