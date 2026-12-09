import type { ReactNode } from "react";
import { motion } from "motion/react";
import { HeartHandshake, ShieldCheck, Users } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  description: string;
}

const AuthLayout = ({ children, title, description }: AuthLayoutProps) => {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F9FC] px-4 py-10 text-slate-900">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-2">
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden flex-col justify-between bg-[#10243B] p-10 text-white lg:flex"
        >
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-2.5">
                <HeartHandshake size={25} />
              </div>

              <span className="text-xl font-semibold tracking-tight">
                CareConnect
              </span>
            </div>

            <div className="mt-24 max-w-sm">
              <p className="text-sm font-medium text-blue-300">
                CARE THAT CONNECTS
              </p>

              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight">
                A little help can make a big difference.
              </h1>

              <p className="mt-5 text-sm leading-7 text-slate-300">
                Connecting elderly individuals with trusted caregivers and
                verified volunteers for everyday assistance.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-white/10 p-3">
                <ShieldCheck size={21} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-medium">Trust and safety</p>
                <p className="mt-1 text-xs text-slate-400">
                  Caregiver oversight and verified volunteers.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-white/10 p-3">
                <Users size={21} className="text-blue-300" />
              </div>
              <div>
                <p className="text-sm font-medium">Community support</p>
                <p className="mt-1 text-xs text-slate-400">
                  Making everyday assistance easier to coordinate.
                </p>
              </div>
            </div>

            <p className="pt-5 text-xs text-slate-500">
              © 2026 CareConnect. Built with care.
            </p>
          </div>
        </motion.section>

        <motion.section
          key={title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex items-center justify-center px-6 py-12 sm:px-12"
        >
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                  <HeartHandshake size={24} />
                </div>
                <span className="text-xl font-semibold">CareConnect</span>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>

            {children}
          </div>
        </motion.section>
      </div>
    </main>
  );
};

export default AuthLayout;
