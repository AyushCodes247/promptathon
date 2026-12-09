
import { Mail, UserRound, UserMinus } from "lucide-react";
import type { CareLink } from "./care-link.api";
import CareLinkStatus from "./CareLinkStatus";

interface CaregiverCardProps {
  link: CareLink;
  onRemove: (caregiverId: string) => void;
  isRemoving: boolean;
}

const CaregiverCard = ({
  link,
  onRemove,
  isRemoving,
}: CaregiverCardProps) => {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
            <UserRound size={23} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-white">
              {link.caregiverName || "Caregiver"}
            </h3>

            <p className="mt-1 truncate text-xs text-slate-500">
              ID: {link.caregiverId}
            </p>
          </div>
        </div>

        <CareLinkStatus approved={link.approved} />
      </div>

      {link.caregiverEmail && (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-400">
          <Mail size={15} />
          {link.caregiverEmail}
        </p>
      )}

      {link.createdAt && (
        <p className="mt-3 text-xs text-slate-500">
          Connection requested{" "}
          {new Date(link.createdAt).toLocaleDateString("en-IN")}
        </p>
      )}

      <div className="mt-5 border-t border-slate-800 pt-4">
        <button
          type="button"
          disabled={isRemoving}
          onClick={() => onRemove(link.caregiverId)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserMinus size={15} />
          {isRemoving ? "Removing..." : "Remove connection"}
        </button>
      </div>
    </article>
  );
};

export default CaregiverCard;
