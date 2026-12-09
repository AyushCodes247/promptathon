import { Link } from "react-router-dom";
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Users,
  HandHeart,
  Clock3,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: HeartHandshake,
    title: "Trusted Care Connections",
    description:
      "Connect elderly people with caregivers who can support their everyday needs.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Volunteers",
    description:
      "Work with verified volunteers through a structured assignment process.",
  },
  {
    icon: Clock3,
    title: "Simple Assistance Requests",
    description:
      "Request everyday help and follow its progress from one convenient place.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create an account",
    description: "Register as an elderly user, caregiver, or volunteer.",
  },
  {
    number: "02",
    title: "Connect and request",
    description: "Build trusted connections or create an assistance request.",
  },
  {
    number: "03",
    title: "Get assistance",
    description:
      "Caregivers and volunteers coordinate to fulfil approved requests.",
  },
];

const roles = [
  {
    icon: Users,
    title: "For Elderly People",
    description:
      "Get help with everyday activities, create requests, and connect with trusted caregivers.",
    link: "/register",
    action: "Get started",
  },
  {
    icon: HeartHandshake,
    title: "For Caregivers",
    description:
      "Stay connected with elderly people, manage their requests, and coordinate assistance.",
    link: "/register",
    action: "Join as caregiver",
  },
  {
    icon: HandHeart,
    title: "For Volunteers",
    description:
      "Contribute your time and skills by helping people in your community.",
    link: "/register",
    action: "Become a volunteer",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#FAFAF8] text-[#172B35]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E8ECE9] bg-[#FAFAF8]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#176B62] text-white">
              <HeartHandshake size={25} />
            </div>
            <div>
              <span className="block text-xl font-bold tracking-tight">
                CareBridge
              </span>
              <span className="text-xs text-gray-500">Together, we care.</span>
            </div>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <a href="#about" className="transition hover:text-[#176B62]">
              About
            </a>
            <a href="#how-it-works" className="transition hover:text-[#176B62]">
              How it works
            </a>
            <a href="#community" className="transition hover:text-[#176B62]">
              Our community
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-100 sm:block"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-[#176B62] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#10564F]"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#CDE5DD] bg-[#EAF5F0] px-4 py-2 text-sm font-semibold text-[#176B62]">
              <HeartHandshake size={16} />
              Care that brings people together
            </div>

            <h1 className="max-w-2xl text-5xl leading-[1.12] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              A little help can make a{" "}
              <span className="text-[#176B62]">big difference.</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-gray-600">
              Everyday support starts with a connection. CareBridge brings
              elderly people, caregivers, and volunteers together to make
              communities more caring and connected.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-3 rounded-xl bg-[#176B62] px-7 py-4 font-semibold text-white shadow-lg shadow-[#176B62]/15 transition hover:-translate-y-1 hover:bg-[#10564F]"
              >
                Find your support
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/login"
                className="rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold transition hover:border-[#176B62] hover:text-[#176B62]"
              >
                Sign in
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-7 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-[#176B62]" size={19} />
                Verified volunteers
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="text-[#176B62]" size={19} />
                Community support
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-[#DDEDE5] blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#F2E8D7] blur-3xl" />

            <div className="relative rounded-[2rem] border border-white bg-[#EAF2EC] p-5 shadow-2xl shadow-[#183B35]/10 sm:p-8">
              <div className="overflow-hidden rounded-[1.5rem] bg-[#D6E7DE] p-7 sm:p-10">
                <div className="mx-auto flex aspect-[4/3] max-w-md flex-col items-center justify-center rounded-3xl border border-white/70 bg-gradient-to-br from-[#F7F3E9] to-[#DCECE2] p-6 text-center">
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#176B62] text-white shadow-xl">
                    <HandHeart size={48} />
                  </div>
                  <p className="text-2xl font-bold text-[#173F38]">
                    Care starts with connection.
                  </p>
                  <p className="mt-3 max-w-xs leading-7 text-[#526B61]">
                    Small acts of kindness create stronger communities.
                  </p>
                  <div className="mt-7 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#176B62]">
                    <CheckCircle2 size={17} />
                    Here for one another
                  </div>
                </div>
              </div>

              <div className="absolute -left-5 top-12 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:-left-9">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5F0] text-[#176B62]">
                  <HeartHandshake size={23} />
                </div>
                <div>
                  <p className="text-sm font-bold">Care connections</p>
                  <p className="text-xs text-gray-500">Built on trust</p>
                </div>
              </div>

              <div className="absolute -right-3 bottom-12 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:-right-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F0E3] text-[#9B7136]">
                  <Users size={23} />
                </div>
                <div>
                  <p className="text-sm font-bold">Community first</p>
                  <p className="text-xs text-gray-500">People helping people</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="about" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-widest text-[#176B62] uppercase">
              What we do
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Making everyday support easier
            </h2>
            <p className="mt-5 leading-8 text-gray-600">
              A simple platform designed to help people connect, coordinate, and
              make a meaningful difference.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-3xl border border-gray-100 bg-[#FAFAF8] p-8 transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5F0] text-[#176B62]">
                    <Icon size={27} />
                  </div>
                  <h3 className="mt-7 text-xl font-bold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-gray-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="font-semibold tracking-widest text-[#176B62] uppercase">
                Simple process
              </p>
              <h2 className="mt-4 text-3xl leading-tight font-bold sm:text-4xl">
                Three steps towards a more connected community.
              </h2>
              <p className="mt-5 max-w-lg leading-8 text-gray-600">
                Getting everyday support should be simple. We make it easier to
                connect the right people and coordinate assistance.
              </p>
              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 font-semibold text-[#176B62] hover:gap-4"
              >
                Join our community <ArrowRight size={18} />
              </Link>
            </div>

            <div className="space-y-5">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="flex gap-5 rounded-2xl border border-gray-200 bg-white p-6"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF5F0] font-bold text-[#176B62]">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{step.title}</h3>
                    <p className="mt-2 leading-7 text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Community roles */}
      <section
        id="community"
        className="bg-[#173F38] py-20 text-white sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-widest text-[#B6DCCB] uppercase">
              Be part of something meaningful
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Everyone has a role to play.
            </h2>
            <p className="mt-5 leading-8 text-[#D2E4DB]">
              Whether you need support or want to provide it, there is a place
              for you in our community.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon;

              return (
                <article
                  key={role.title}
                  className="rounded-3xl border border-white/15 bg-white/[0.07] p-8 transition hover:-translate-y-1 hover:bg-white/[0.11]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D8ECE1] text-[#176B62]">
                    <Icon size={27} />
                  </div>
                  <h3 className="mt-7 text-xl font-bold">{role.title}</h3>
                  <p className="mt-3 min-h-20 leading-7 text-[#D2E4DB]">
                    {role.description}
                  </p>
                  <Link
                    to={role.link}
                    className="mt-7 inline-flex items-center gap-2 font-semibold text-[#B6DCCB] transition hover:gap-4"
                  >
                    {role.action}
                    <ArrowRight size={18} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl rounded-[2rem] bg-[#EAF5F0] px-7 py-14 text-center sm:px-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#176B62] text-white">
            <HeartHandshake size={32} />
          </div>
          <h2 className="mt-7 text-3xl font-bold sm:text-4xl">
            Let's make care a community effort.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-600">
            Join people who believe that everyone deserves support, connection,
            and a helping hand.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#176B62] px-7 py-4 font-semibold text-white transition hover:bg-[#10564F]"
          >
            Join CareBridge <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-[#FAFAF8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 text-sm text-gray-500 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 font-bold text-[#173F38]">
            <HeartHandshake size={20} />
            CareBridge
          </div>
          <p>Connecting people. Supporting communities. Making a difference.</p>
          <p>© {new Date().getFullYear()} CareBridge.</p>
        </div>
      </footer>
    </main>
  );
}
