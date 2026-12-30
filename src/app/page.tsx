
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0D0F0D] text-[#F5F5F0]">
      {/* Navbar */}
      <header className="border-b border-[#292D28]">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <ShieldCheck size={25} className="text-[#A0B58F]" />
            <span className="text-xl font-semibold tracking-tight">
              ClauseGuard
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-[#A5A99F] sm:flex">
            <a href="#about" className="hover:text-white">About</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#how-it-works" className="hover:text-white">How it works</a>
          </div>

          <div className="flex items-center gap-5 text-sm font-medium">
            <Link href="/login" className="text-[#C3C6BE] hover:text-white">
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-[#536B50] px-4 py-2.5 text-white transition hover:bg-[#657D60]"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-28 pt-28 sm:pt-36">
        <div className="max-w-3xl">
          <p className="mb-6 text-sm font-medium uppercase tracking-[0.18em] text-[#A0B58F]">
            Simple contract management
          </p>

          <h1 className="text-4xl font-semibold leading-[1.2] tracking-tight sm:text-5xl lg:text-6xl">
            Understand your contracts.
            <span className="block text-[#A0B58F]">
              Manage them with confidence.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-[#A5A99F] sm:text-lg">
            ClauseGuard helps you review contracts, understand important
            clauses, identify potential risks and keep track of your
            agreements — all in one place.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-[#536B50] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#657D60]"
            >
              Get Started
              <ArrowRight size={17} />
            </Link>

            <a
              href="#about"
              className="text-sm font-medium text-[#C3C6BE] underline underline-offset-4 hover:text-[#A0B58F]"
            >
              Learn more
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="border-y border-[#292D28] bg-[#151815] px-6 py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
          <h2 className="max-w-md text-3xl font-semibold leading-snug">
            Contracts can be complicated. Understanding them shouldn't be.
          </h2>

          <div className="max-w-xl">
            <p className="leading-8 text-[#A5A99F]">
              Reading lengthy agreements and finding important details can
              take time. ClauseGuard makes this process easier by helping you
              understand contract terms and organize your documents.
            </p>
            <p className="mt-4 leading-8 text-[#A5A99F]">
              Whether you want an AI-powered review or simply need to track
              an agreement, you can manage everything from one place.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-24">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-[#A0B58F]">
          What you can do
        </p>

        <h2 className="text-3xl font-semibold tracking-tight">
          Everything you need to stay organized.
        </h2>

        <div className="mt-14 divide-y divide-[#292D28]">
          <div className="grid gap-3 py-8 sm:grid-cols-[220px_1fr]">
            <h3 className="font-semibold">AI Contract Review</h3>
            <p className="max-w-2xl leading-7 text-[#A5A99F]">
              Upload a contract and get an AI-generated summary, key terms,
              clause explanations and potential risk insights.
            </p>
          </div>

          <div className="grid gap-3 py-8 sm:grid-cols-[220px_1fr]">
            <h3 className="font-semibold">Risk Identification</h3>
            <p className="max-w-2xl leading-7 text-[#A5A99F]">
              Find clauses that may need attention and understand possible
              issues before making important decisions.
            </p>
          </div>

          <div className="grid gap-3 py-8 sm:grid-cols-[220px_1fr]">
            <h3 className="font-semibold">Contract Tracking</h3>
            <p className="max-w-2xl leading-7 text-[#A5A99F]">
              Keep your agreements organized and track their dates, payment
              status and current progress.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-[#292D28] bg-[#151815] px-6 py-20"
      >
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-[#A0B58F]">
            Getting started
          </p>

          <h2 className="text-3xl font-semibold">
            Three simple steps.
          </h2>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            <div>
              <p className="text-sm font-semibold text-[#A0B58F]">01</p>
              <h3 className="mt-4 font-semibold">Add a contract</h3>
              <p className="mt-3 text-sm leading-7 text-[#A5A99F]">
                Upload your document or add an agreement for tracking.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#A0B58F]">02</p>
              <h3 className="mt-4 font-semibold">Review the details</h3>
              <p className="mt-3 text-sm leading-7 text-[#A5A99F]">
                Understand important terms and review potential risks.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#A0B58F]">03</p>
              <h3 className="mt-4 font-semibold">Manage your agreement</h3>
              <p className="mt-3 text-sm leading-7 text-[#A5A99F]">
                Keep contract information and important dates organized.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing section */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold leading-snug">
            Make managing contracts a little easier.
          </h2>

          <p className="mt-5 leading-8 text-[#A5A99F]">
            Get started with ClauseGuard and keep your agreements organized
            and easier to understand.
          </p>

          <Link
            href="/register"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#536B50] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#657D60]"
          >
            Create an account
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#292D28] bg-[#151815] px-6 py-7">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" className="font-semibold">
            ClauseGuard
          </Link>

          <p className="text-sm text-[#858A80]">
            © {new Date().getFullYear()} ClauseGuard. All rights reserved.
          </p>

          <div className="flex gap-5 text-sm text-[#A5A99F]">
            <Link href="/login" className="hover:text-white">Login</Link>
            <Link href="/register" className="hover:text-white">Register</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
