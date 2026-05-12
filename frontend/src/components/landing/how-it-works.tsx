"use client";

const steps = [
  {
    step: "01",
    title: "Connect or Pay",
    description: "Connect your wallet, or pay directly with credit card. No crypto required.",
    color: "border-primary bg-primary",
  },
  {
    step: "02",
    title: "Find a Streamer",
    description:
      "Search by username or browse featured streamers to find your favorite content creator.",
    color: "border-secondary bg-secondary",
  },
  {
    step: "03",
    title: "Send a Tip",
    description:
      "Enter amount, choose your stablecoin, add a message. Tips settle instantly.",
    color: "border-accent bg-accent",
  },
  {
    step: "04",
    title: "Live on Stream",
    description:
      "Your tip triggers a custom overlay on their stream. Get recognized by the streamer and community in real-time.",
    color: "border-pink-400 bg-pink-400",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b-4 border-border py-20 bg-muted">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-black md:text-4xl">
            How It{" "}
            <span className="relative inline-block">
              <span className="relative z-10">Works</span>
              <span className="absolute -bottom-1 left-0 right-0 -z-0 h-3 bg-accent" />
            </span>
          </h2>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Tip streamers in 4 simple steps. Takes less than a minute.
          </p>
        </div>

        <div className="relative">
          <div className="absolute left-1/2 top-0 hidden h-full w-1 -translate-x-1/2 border-l-4 border-dashed border-border lg:block" />
          
          <div className="space-y-8 lg:space-y-0">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`relative flex flex-col items-center gap-6 lg:flex-row ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex-1 ${
                    index % 2 === 1 ? "lg:text-left" : "lg:text-right"
                  }`}
                >
                  <div
                    className={`inline-block rounded-xl border-2 border-border bg-white p-6 shadow-[4px_4px_0px_0px_var(--border)] ${
                      index % 2 === 1
                        ? "lg:ml-auto lg:mr-0"
                        : "lg:mr-auto lg:ml-0"
                    } max-w-md`}
                  >
                    <div
                      className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 ${step.color} text-sm font-black shadow-[2px_2px_0px_0px_var(--border)]`}
                    >
                      {step.step}
                    </div>
                    <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>

                <div className="relative z-10 hidden lg:block">
                  <div className="h-4 w-4 rotate-45 border-4 border-border bg-background" />
                </div>

                <div className="flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
