import React from "react";

function Hero() {
  return (
    <section className="pt-6 pb-10">
      <div className="bg-gradient-to-br from-ye-sky via-ye-sky-soft to-slate-900 rounded-3xl border border-slate-700/80 shadow-2xl overflow-hidden relative">
        <div className="absolute inset-y-0 right-0 w-1/2 opacity-40 pointer-events-none bg-[radial-gradient(circle_at_top,_#22d3ee_0,_transparent_40%),_radial-gradient(circle_at_bottom,_#6366f1_0,_transparent_40%)]" />
        <div className="relative z-10 px-6 py-10 md:px-10 md:py-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-ye-teal mb-3">
              Addis-grounded AI chat
            </p>
            <h1 className="text-3xl md:text-4xl font-semibold text-white leading-tight mb-4">
              Bring your{" "}
              <span className="text-ye-teal-soft">documents</span> and{" "}
              <span className="text-ye-teal-soft">website</span> into one
              focused assistant.
            </h1>
            <p className="text-sm text-slate-200/90 max-w-lg mb-5">
              YeSelam AI is a small, trustworthy chatbot for teams that want
              Ethiopian context without the noise. It reads your text files and
              site content, then answers only from what it knows.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#chat"
                className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-ye-teal text-slate-900 hover:bg-ye-teal-soft transition shadow-lg shadow-ye-teal/30"
              >
                Start asking questions
              </a>
              <span className="text-[11px] text-slate-300">
                No extra tabs. No dashboards. Just one page and your data.
              </span>
            </div>
          </div>
          <div className="bg-slate-900/70 rounded-2xl border border-slate-700/80 p-4 md:p-5 shadow-xl backdrop-blur-sm">
            <div className="text-xs text-slate-400 mb-2">
              Sample exchange
            </div>
            <div className="space-y-3 text-[11px] leading-relaxed">
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-slate-800 px-3 py-2">
                  <div className="text-slate-300">
                    How does our Addis office onboarding work?
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-ye-teal/10 border border-ye-teal/40 px-3 py-2">
                  <div className="text-ye-teal-soft mb-1 text-[10px] uppercase tracking-wide">
                    Answered from your uploaded HR guide
                  </div>
                  <div className="text-slate-100">
                    According to your onboarding manual, new team members in
                    Addis Ababa start with a welcome session on Monday
                    mornings, then shadow their team for the first week. The
                    checklist is stored in the &quot;YeSelam Onboarding&quot;
                    document you uploaded.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;

