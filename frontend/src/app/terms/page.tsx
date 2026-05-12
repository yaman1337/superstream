import Link from "next/link";
import Image from "next/image";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="border-b-4 border-border bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center">
            <Image src="/icon.png" alt="Superstream" width={32} height={32} className="h-8 w-8 md:hidden" />
            <Image src="/logo.png" alt="Superstream" width={160} height={36} className="hidden md:block h-8 w-auto" />
          </Link>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-8 text-4xl font-black">Terms of Service</h1>
        
        <div className="prose prose-lg max-w-none">
          <section className="mb-8 rounded-lg border-2 border-border bg-muted p-6">
            <h2 className="mb-4 text-2xl font-black">Last Updated: {new Date().toLocaleDateString()}</h2>
            <p className="text-muted-foreground">
              Please read these terms of service carefully before using Superstream.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">1. Acceptance of Terms</h2>
            <p className="mb-4">
              By accessing and using Superstream, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to abide by these terms, please do not use this service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">2. Description of Service</h2>
            <p className="mb-4">
              Superstream is a platform that enables users to send and receive tips using cryptocurrency (USDC on Solana blockchain) to content creators. The service provides tip links, real-time notifications, and overlay functionality for streamers.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">3. User Responsibilities</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>You must be at least 18 years old to use this service</li>
              <li>You are responsible for maintaining the security of your wallet and private keys</li>
              <li>You agree to use the service only for lawful purposes</li>
              <li>You will not attempt to exploit vulnerabilities in the system</li>
              <li>You will not use the service for fraudulent or illegal activities</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">4. Cryptocurrency Transactions</h2>
            <p className="mb-4">
              All tips are sent as USDC on the Solana blockchain. Transactions are irreversible once confirmed on the blockchain. Superstream does not control the blockchain and cannot reverse completed transactions.
            </p>
            <p className="mb-4">
              You acknowledge that cryptocurrency transactions carry inherent risks including but not limited to: market volatility, network congestion, and potential loss of funds.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">5. Third-Party Services</h2>
            <p className="mb-4">
              Superstream integrates with third-party services including MoonPay for cryptocurrency purchases. Your use of these third-party services is subject to their respective terms of service and privacy policies.
            </p>
            <p className="mb-4">
              Superstream is not responsible for any issues arising from your use of third-party services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">6. Privacy and Data</h2>
            <p className="mb-4">
              Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your information.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">7. Limitation of Liability</h2>
            <p className="mb-4">
              Superstream shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the service, including but not limited to loss of profits, data, or other intangible losses.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">8. Indemnification</h2>
            <p className="mb-4">
              You agree to indemnify and hold harmless Superstream, its officers, directors, employees, and agents from any claims, damages, or expenses arising from your use of the service or violation of these terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">9. Termination</h2>
            <p className="mb-4">
              Superstream reserves the right to terminate or suspend your access to the service at any time, without notice, for any reason, including but not limited to violation of these terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">10. Changes to Terms</h2>
            <p className="mb-4">
              Superstream reserves the right to modify these terms at any time. We will notify users of any material changes by posting the new terms on this page. Your continued use of the service after such modifications constitutes your acceptance of the new terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">11. Contact Information</h2>
            <p className="mb-4">
              If you have any questions about these Terms of Service, please contact us at:
            </p>
            <p className="font-bold">legal@superstream.fun</p>
          </section>
        </div>
      </div>
    </main>
  );
}
