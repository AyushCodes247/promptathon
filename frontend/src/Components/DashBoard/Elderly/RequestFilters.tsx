
import { Search } from "lucide-react";
import type { RequestStatus } from "./request.api";

export type RequestFilter = "all" | RequestStatus;

interface RequestFiltersProps {
  activeFilter: RequestFilter;
  onFilterChange: (filter: RequestFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  counts: Record<RequestFilter, number>;
}

const filters: { label: string; value: RequestFilter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const RequestFilters = ({
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  counts,
}: RequestFiltersProps) => {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = activeFilter === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => onFilterChange(filter.value)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "border-blue-500 bg-blue-600 text-white"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              {filter.label}

              <span
                className={`rounded-md px-1.5 py-0.5 text-xs ${
                  active
                    ? "bg-white/15 text-white"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {counts[filter.value]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by task type or area..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900/60 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
        />
      </div>
    </section>
  );
};

export default RequestFilters;
