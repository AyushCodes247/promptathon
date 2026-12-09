import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, ShieldCheck, AlertCircle } from "lucide-react";
import axios from "axios";

import { careLinkApi } from "./care-link.api";

const ConnectCaregiverPage = () => {
  const navigate = useNavigate();

  const [caregiverId, setCaregiverId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const id = caregiverId.trim();

    if (!id) {
      setError("Please enter the caregiver's profile ID.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await careLinkApi.createCareLink(id);
      navigate("/elderly/caregivers", {
        replace: true,
        state: {
          message: "Connection request sent successfully.",
        },
      });
    } catch (err) {
      console.error("Unable to send care link:", err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to send the connection request.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6 text-white md:p-8">
      <Link
        to="/elderly/caregivers"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to Caregivers
      </Link>

      <section>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <UserPlus size={24} />
        </div>

        <h1 className="text-3xl font-bold">Connect with a Caregiver</h1>

        <p className="mt-2 text-slate-400">
          Enter the profile ID shared by your caregiver to send a connection
          request.
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
      >
        <div>
          <label
            htmlFor="caregiverId"
            className="mb-2 block text-sm font-medium"
          >
            Caregiver Profile ID
          </label>

          <input
            id="caregiverId"
            value={caregiverId}
            onChange={(event) => setCaregiverId(event.target.value)}
            placeholder="Enter caregiver UUID"
            autoComplete="off"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
          />
        </div>

        <div className="flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
          <ShieldCheck size={21} className="shrink-0 text-blue-400" />

          <p className="text-sm leading-6 text-slate-400">
            Your request will remain pending until the caregiver approves it.
            You can remove a pending connection from your Caregivers page.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus size={18} />
          {isSubmitting ? "Sending request..." : "Send Connection Request"}
        </button>
      </form>
    </main>
  );
};

export default ConnectCaregiverPage;
