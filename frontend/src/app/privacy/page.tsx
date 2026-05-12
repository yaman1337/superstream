import Link from "next/link";
import Image from "next/image";

export default function PrivacyPage() {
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
        <h1 className="mb-8 text-4xl font-black">Privacy Policy</h1>
        
        <div className="prose prose-lg max-w-none">
          <section className="mb-8 rounded-lg border-2 border-border bg-muted p-6">
            <h2 className="mb-4 text-2xl font-black">Last Updated: {new Date().toLocaleDateString()}</h2>
            <p className="text-muted-foreground">
              This Privacy Policy describes how Superstream collects, uses, and protects your personal information.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">1. Information We Collect</h2>
            <h3 className="mb-3 text-xl font-bold">Personal Information</h3>
            <p className="mb-4">
              We may collect personal information that you voluntarily provide to us, including:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Email address (when you join our waitlist)</li>
              <li>Wallet address (public blockchain address)</li>
              <li>Username or display name</li>
              <li>Profile information</li>
            </ul>

            <h3 className="mb-3 mt-6 text-xl font-bold">Usage Data</h3>
            <p className="mb-4">
              We automatically collect certain information about your use of our service, including:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>IP address and browser type</li>
              <li>Device information</li>
              <li>Pages visited and time spent on pages</li>
              <li>Clickstream data</li>
            </ul>

            <h3 className="mb-3 mt-6 text-xl font-bold">Blockchain Transactions</h3>
            <p className="mb-4">
              Because our service operates on the Solana blockchain, transaction information is publicly recorded on the blockchain, including:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Wallet addresses involved in transactions</li>
              <li>Transaction amounts</li>
              <li>Transaction timestamps</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">2. How We Use Your Information</h2>
            <p className="mb-4">
              We use the collected information for the following purposes:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>To provide and maintain our service</li>
              <li>To process cryptocurrency transactions</li>
              <li>To send you notifications about tips and activity</li>
              <li>To improve our service and user experience</li>
              <li>To communicate with you about updates and support</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">3. Sharing Your Information</h2>
            <p className="mb-4">
              We do not sell your personal information. We may share your information in the following circumstances:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong>With Content Creators:</strong> When you send a tip, your username, message, and amount are shared with the recipient</li>
              <li><strong>Publicly:</strong> Your wallet address and transactions are visible on the Solana blockchain</li>
              <li><strong>With Service Providers:</strong> We use third-party services like MoonPay for cryptocurrency processing</li>
              <li><strong>For Legal Reasons:</strong> To comply with legal obligations or protect our rights</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">4. Third-Party Services</h2>
            <p className="mb-4">
              Our service integrates with third-party services, including:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong>MoonPay:</strong> For cryptocurrency purchases. Their use is governed by their privacy policy</li>
              <li><strong>Solana Wallet Providers:</strong> To enable wallet connections</li>
              <li><strong>Analytics Services:</strong> To understand usage patterns (if implemented)</li>
            </ul>
            <p className="mb-4">
              We encourage you to review the privacy policies of these third-party services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">5. Data Security</h2>
            <p className="mb-4">
              We implement reasonable security measures to protect your information, including:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Encryption of sensitive data</li>
              <li>Secure authentication protocols</li>
              <li>Regular security audits</li>
              <li>Access controls and authentication</li>
            </ul>
            <p className="mb-4">
              However, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">6. Blockchain Transparency</h2>
            <p className="mb-4">
              Please be aware that all cryptocurrency transactions are recorded on the Solana blockchain and are publicly accessible. Your wallet address and transaction history can be viewed by anyone on the blockchain explorer.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">7. Cookies and Tracking</h2>
            <p className="mb-4">
              We may use cookies and similar technologies to:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Remember your preferences</li>
              <li>Authenticate your session</li>
              <li>Analyze usage patterns</li>
              <li>Improve our service</li>
            </ul>
            <p className="mb-4">
              You can manage cookie settings through your browser preferences.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">8. Your Rights</h2>
            <p className="mb-4">
              Depending on your location, you may have the following rights:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Access to your personal information</li>
              <li>Correction of inaccurate information</li>
              <li>Deletion of your personal information (where legally required)</li>
              <li>Restriction of processing</li>
              <li>Data portability</li>
              <li>Objection to processing</li>
            </ul>
            <p className="mb-4">
              To exercise these rights, please contact us at legal@superstream.fun
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">9. Data Retention</h2>
            <p className="mb-4">
              We retain your personal information for as long as necessary to provide our service and comply with legal obligations. Blockchain transactions are permanent and cannot be deleted.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">10. Children's Privacy</h2>
            <p className="mb-4">
              Our service is not intended for children under 18 years of age. We do not knowingly collect personal information from children under 18. If we become aware of such collection, we will take steps to delete it.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">11. International Data Transfers</h2>
            <p className="mb-4">
              Your information may be transferred to and processed in countries other than your own. We take appropriate safeguards to ensure your information remains protected in accordance with this Privacy Policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">12. Changes to This Policy</h2>
            <p className="mb-4">
              We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last Updated" date.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-2xl font-black">13. Contact Information</h2>
            <p className="mb-4">
              If you have any questions about this Privacy Policy or our data practices, please contact us at:
            </p>
            <p className="mb-2 font-bold">Email: legal@superstream.fun</p>
            <p className="text-sm text-muted-foreground">
              We will respond to your inquiry within 30 days.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
