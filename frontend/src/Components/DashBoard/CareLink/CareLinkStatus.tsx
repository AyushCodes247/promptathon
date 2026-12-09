import { CheckCircle2, Clock3 } from "lucide-react";

interface CareLinkStatusProps {
  approved: boolean;
}

const CareLinkStatus = ({ approved }: CareLinkStatusProps) => {
  return approved ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
      <CheckCircle2 size={13} />
      Connected
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
      <Clock3 size={13} />
      Awaiting approval
    </span>
  );
};

export default CareLinkStatus;
