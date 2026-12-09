
import { LoaderCircle } from "lucide-react";

export function LoadingState() {
  return (
    <div className="flex min-h-52 items-center justify-center text-slate-400">
      <LoaderCircle className="mr-2 animate-spin" size={20} />
      Loading...
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-sm text-slate-400">
      {message}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
      {message}
    </div>
  );
}
