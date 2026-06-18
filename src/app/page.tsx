import Image from "next/image";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-black overflow-hidden flex flex-col items-center justify-center p-6 sm:p-12">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[128px] opacity-60 animate-blob" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[128px] opacity-60 animate-blob [animation-delay:2s]" />
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-pink-600 rounded-full mix-blend-screen filter blur-[128px] opacity-60 animate-blob [animation-delay:4s]" />

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center space-y-12 animate-fade-in-up">
        {/* Header Section */}
        <header className="space-y-6 max-w-3xl">
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-panel text-sm font-medium text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.3)] mb-4">
            <span className="flex w-2 h-2 rounded-full bg-purple-400 mr-2 animate-pulse"></span>
            Kaizen Frontend Initialized
          </div>
          <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-purple-100 to-white/40 drop-shadow-sm">
            Welcome to the Future
          </h1>
          <p className="text-xl sm:text-2xl text-gray-400 font-light leading-relaxed">
            Your Next.js environment is ready. Start building exceptional, premium web experiences.
          </p>
        </header>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-8">
          {/* Card 1 */}
          <div className="glass-panel p-8 rounded-3xl transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_15px_40px_-10px_rgba(168,85,247,0.3)] group text-left flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-300 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white">Next.js 15</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Experience unparalleled performance with the new App Router and Turbopack.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">Core</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-8 rounded-3xl transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_15px_40px_-10px_rgba(59,130,246,0.3)] group text-left flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white">Tailwind CSS v4</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Rapidly build beautiful, modern interfaces with the next generation of utility classes.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">Styling</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-8 rounded-3xl transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_15px_40px_-10px_rgba(236,72,153,0.3)] group text-left flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-300 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white">Premium UX</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Glassmorphism, fluid animations, and a rich aesthetic designed to wow your users.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-pink-400">Design</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-8 w-full flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-sm font-semibold text-white transition-all duration-300 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-black"
          >
            <span>Read Docs</span>
            <svg
              className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </div>
    </main>
  );
}
