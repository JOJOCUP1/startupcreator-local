import Link from "next/link";
import { CheckCircle, Shield, Zap, Lock, Search, ArrowRight, ShieldCheck, FileText, Activity } from "lucide-react";
import { SignInButton, SignUpButton, Show } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <Link className="flex items-center justify-center gap-2" href="#">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
          <span className="font-bold text-xl tracking-tight">AccessibilityGuard</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-blue-600 transition-colors" href="#features">
            Features
          </Link>
          <Link className="text-sm font-medium hover:text-blue-600 transition-colors" href="#pricing">
            Pricing
          </Link>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="text-sm font-medium hover:text-blue-600 transition-colors">Sign In</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-700">
                Get Started
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Link className="inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-700" href="/dashboard">
              Dashboard
            </Link>
          </Show>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-b from-blue-50 to-white">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-blue-100 px-3 py-1 text-sm text-blue-700 font-medium mb-4">
                  April 2026 ADA Deadline Update
                </div>
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none text-gray-900">
                  Protect Your Business from <br className="hidden md:block" />
                  <span className="text-blue-600 italic">AI-Powered</span> Lawsuits
                </h1>
                <p className="mx-auto max-w-[700px] text-gray-600 md:text-xl lg:text-2xl mt-6">
                  Continuous ADA compliance monitoring and legal "Good Faith Effort" logging for small businesses. Don't be a target for automated legal scans.
                </p>
              </div>
              <div className="w-full max-w-sm space-y-2 mt-8">
                <form className="flex space-x-2">
                  <input
                    className="flex h-12 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Enter your website URL"
                    type="url"
                  />
                  <button className="inline-flex h-12 items-center justify-center rounded-lg bg-blue-600 px-6 text-sm font-medium text-white shadow transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600" type="submit">
                    Scan Now
                  </button>
                </form>
                <p className="text-xs text-gray-500">
                  Free one-time scan. No credit card required.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Built for the 2026 Legal Landscape</h2>
              <p className="max-w-[900px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Most tools just find errors. We provide the documentation you need to dismiss "drive-by" AI litigation.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                <div className="p-3 rounded-full bg-blue-100">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold">Continuous Monitoring</h3>
                <p className="text-center text-gray-500">
                  We scan your site daily for WCAG 2.1 & 2.2 violations as you update content.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                <div className="p-3 rounded-full bg-green-100">
                  <FileText className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold">Good Faith Effort Log</h3>
                <p className="text-center text-gray-500">
                  A timestamped audit trail proving you are actively maintaining accessibility.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                <div className="p-3 rounded-full bg-purple-100">
                  <Shield className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold">Legal Safe Harbor</h3>
                <p className="text-center text-gray-500">
                  Export professional reports for your legal team to dismiss automated demand letters.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="w-full py-12 md:py-24 lg:py-32 bg-gray-50">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Simple, Transparent Pricing</h2>
              <p className="max-w-[600px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Protection shouldn't cost as much as a lawyer.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Basic Plan */}
              <div className="flex flex-col p-8 bg-white border rounded-2xl shadow-sm relative overflow-hidden">
                <div className="mb-4">
                  <h3 className="text-2xl font-bold">Basic</h3>
                  <p className="text-gray-500">For solo entrepreneurs</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-bold">$29</span>
                  <span className="text-gray-500">/mo</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Weekly Automated Scans</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Good Faith Effort Log</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Email Fix Alerts</span>
                  </li>
                </ul>
                <Show when="signed-out">
                  <SignUpButton mode="modal">
                    <button className="w-full py-3 px-4 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
                      Start Protection
                    </button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <Link href="/dashboard" className="w-full py-3 px-4 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors text-center">
                    Go to Dashboard
                  </Link>
                </Show>
              </div>

              {/* Pro Plan */}
              <div className="flex flex-col p-8 bg-white border-2 border-blue-600 rounded-2xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-bl-lg">
                  Most Popular
                </div>
                <div className="mb-4">
                  <h3 className="text-2xl font-bold">Professional</h3>
                  <p className="text-gray-500">For growing small businesses</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-bold">$79</span>
                  <span className="text-gray-500">/mo</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="font-semibold">Daily Automated Scans</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Priority Fix Guidance</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>White-label Compliance Badge</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Multiple Domain Support</span>
                  </li>
                </ul>
                <Show when="signed-out">
                  <SignUpButton mode="modal">
                    <button className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                      Get Protected
                    </button>
                  </SignUpButton>
                </Show>
                <Show when="signed-in">
                  <Link href="/dashboard" className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 text-center">
                    Go to Dashboard
                  </Link>
                </Show>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 bg-white border-t">
        <div className="container px-4 md:px-6 mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">AccessibilityGuard</span>
          </div>
          <p className="text-sm text-gray-500">
            © 2026 AccessibilityGuard. All rights reserved. Not legal advice.
          </p>
          <div className="flex gap-4">
            <Link className="text-sm hover:underline underline-offset-4" href="#">
              Terms
            </Link>
            <Link className="text-sm hover:underline underline-offset-4" href="#">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
