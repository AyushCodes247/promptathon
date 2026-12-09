import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { motion } from "motion/react";

import AuthLayout from "../layout/AuthLayout";
import { registerSchema } from "../auth.schema";
import type { RegisterFormValues } from "../auth.schema";

import { useAppDispatch, useAppSelector } from "../../../hooks/hooks";
import { registerUser, clearAuthError } from "../auth.slice";

const roles = [
  {
    value: "elderly",
    label: "Elderly",
    description: "I need everyday assistance.",
  },
  {
    value: "caregiver",
    label: "Caregiver",
    description: "I support an elderly individual.",
  },
  {
    value: "volunteer",
    label: "Volunteer",
    description: "I want to help my community.",
  },
] as const;

const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "elderly",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    dispatch(clearAuthError());

    const result = await dispatch(registerUser(values));

    if (registerUser.fulfilled.match(result)) {
      navigate("/login", {
        replace: true,
        state: { registered: true },
      });
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      description="Join a community built around care and support."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </motion.div>
        )}

        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Full name
          </label>

          <div className="relative">
            <UserRound
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              {...register("name", {
                onChange: () => dispatch(clearAuthError()),
              })}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email", {
                onChange: () => dispatch(clearAuthError()),
              })}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...register("password", {
                onChange: () => dispatch(clearAuthError()),
              })}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            I want to join as
          </label>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {roles.map((role) => (
              <label key={role.value} className="relative cursor-pointer">
                <input
                  type="radio"
                  value={role.value}
                  {...register("role")}
                  className="peer sr-only"
                />

                <div className="h-full rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 peer-checked:border-blue-600 peer-checked:bg-blue-50">
                  <p className="text-sm font-semibold text-slate-800">
                    {role.label}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {role.description}
                  </p>
                </div>
              </label>
            ))}
          </div>

          {errors.role && (
            <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>
          )}
        </div>

        <motion.button
          whileHover={{ scale: isLoading ? 1 : 1.01 }}
          whileTap={{ scale: isLoading ? 1 : 0.98 }}
          disabled={isLoading}
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173D68] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#102F53] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </motion.button>

        <p className="text-center text-xs leading-5 text-slate-400">
          By creating an account, you agree to use the platform responsibly and
          respectfully.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-700 transition hover:text-blue-900"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
