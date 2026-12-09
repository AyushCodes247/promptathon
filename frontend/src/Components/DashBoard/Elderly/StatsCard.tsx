import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
}

const StatsCard = ({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className="rounded-xl bg-blue-500/10 p-3">
          <Icon className="h-5 w-5 text-blue-400" />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-semibold text-white">
        {value}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
};

export default StatsCard;