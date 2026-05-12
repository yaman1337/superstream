"use client";

const features = [
  {
    title: "Instant Tips",
    description:
      "Tips settle in ~400ms on Solana. No waiting, no delays. Your streamer gets the funds immediately.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    color: "bg-primary",
  },
  {
    title: "Any Stablecoin",
    description:
      "Pay with USDC, PYUSD, USDT, or any stablecoin on Solana. Streamers receive what you send.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
    ),
    color: "bg-secondary",
  },
  {
    title: "Fiat On-Ramp",
    description:
      "No crypto? No problem. Pay with credit card and we'll convert it to stablecoins automatically.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
        />
      </svg>
    ),
    color: "bg-accent",
  },
  {
    title: "Zero Platform Fees",
    description:
      "100% of your tip goes to the streamer. We don't take a cut. Only ~$0.001 network fee on Solana.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    color: "bg-pink-400",
  },
  {
    title: "Attach Messages",
    description:
      "Add a personal message with your tip. Streamers see who supported them and why.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    ),
    color: "bg-purple-400",
  },
  {
    title: "Stream Overlay",
    description:
      "Webhooks trigger custom alerts on stream. Show tip notifications in OBS, Streamlabs, or any streaming software.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
        />
      </svg>
    ),
    color: "bg-indigo-400",
  },
];

export function Features() {
  return (
    <section id="features" className="border-b-4 border-border py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-black md:text-4xl">
            Why{" "}
            <span className="relative inline-block">
              <span className="relative z-10">Superstream</span>
              <span className="absolute -bottom-1 left-0 right-0 -z-0 h-3 bg-secondary" />
            </span>
            ?
          </h2>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Built for streamers, by streamers. The simplest way to accept tips
            on Solana.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group rounded-xl border-2 border-border bg-white p-6 shadow-[4px_4px_0px_0px_var(--border)] transition-all hover:shadow-[6px_6px_0px_0px_var(--border)] hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <div
                className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-lg border-2 border-border ${feature.color} shadow-[3px_3px_0px_0px_var(--border)]`}
              >
                {feature.icon}
              </div>
              <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
