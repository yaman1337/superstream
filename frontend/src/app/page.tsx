import {
  Header,
  Hero,
  Features,
  HowItWorks,
  CTA,
  Footer,
  WaitlistDialog,
  WaitlistProvider,
} from "@/components/landing";

export default function Home() {
  return (
    <WaitlistProvider>
      <main className="min-h-screen">
        <Header />
        <Hero />
        <Features />
        <HowItWorks />
        <CTA />
        <Footer />
        <WaitlistDialog />
      </main>
    </WaitlistProvider>
  );
}
