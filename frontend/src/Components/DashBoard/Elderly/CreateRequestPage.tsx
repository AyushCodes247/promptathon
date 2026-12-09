import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MapPin, Send, ClipboardList } from "lucide-react";
import axios from "axios";

import {
  createRequestSchema,
  type CreateRequestValues,
} from "./request.schema";

import { requestApi } from "./request.api";

const CreateRequestPage = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateRequestValues>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      taskType: "",
      area: "",
      privateAddress: "",
    },
  });

  const onSubmit = async (values: CreateRequestValues) => {
    setServerError(null);

    try {
      await requestApi.createRequest(values);
      navigate("/elderly/dashboard");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.message ||
            "Unable to create your request. Please try again.",
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6 text-white md:p-10">
      <button
        type="button"
        onClick={() => navigate("/elderly/dashboard")}
        className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <section>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <ClipboardList size={24} />
        </div>

        <h1 className="text-3xl font-bold">Request Assistance</h1>

        <p className="mt-2 text-slate-400">
          Tell us what help you need. A caregiver can review your request before
          a volunteer is assigned.
        </p>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Type of assistance
          </label>

          <input
            {...register("taskType")}
            placeholder="e.g. Grocery shopping, household help"
            className={inputClass}
          />

          {errors.taskType && (
            <p className="mt-2 text-sm text-red-400">
              {errors.taskType.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Area / Locality
          </label>

          <input
            {...register("area")}
            placeholder="Enter your area or locality"
            className={inputClass}
          />

          {errors.area && (
            <p className="mt-2 text-sm text-red-400">{errors.area.message}</p>
          )}
        </div>

        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium">
            <MapPin size={16} className="text-blue-400" />
            Complete address
          </label>

          <textarea
            {...register("privateAddress")}
            rows={4}
            placeholder="Enter your complete address. This is private information."
            className={`${inputClass} resize-none`}
          />

          <p className="mt-2 text-xs text-slate-500">
            Your complete address is shared only with authorized caregivers and
            relevant parties.
          </p>

          {errors.privateAddress && (
            <p className="mt-2 text-sm text-red-400">
              {errors.privateAddress.message}
            </p>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send size={18} />
          {isSubmitting ? "Submitting..." : "Submit Request"}
        </button>
      </form>
    </main>
  );
};

export default CreateRequestPage;
