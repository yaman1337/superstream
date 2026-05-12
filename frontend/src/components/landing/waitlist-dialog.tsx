"use client";

import Script from "next/script";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useWaitlist } from "./waitlist-context";

const cssLoader = `
let head = document.getElementsByTagName('HEAD')[0];
let link = document.createElement('link');
link.rel = 'stylesheet';
link.type = 'text/css';
link.href = 'https://prod-waitlist-widget.s3.us-east-2.amazonaws.com/getwaitlist.min.css';
head.appendChild(link);
`;

const WAITLIST_ID = process.env.NEXT_PUBLIC_WAITLIST_ID || "32630";

export function WaitlistDialog() {
  const { isOpen, closeWaitlist } = useWaitlist();

  return (
    <>
      <Script
        id="waitlist-css-loader"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{ __html: cssLoader }}
      />
      <Script
        src="https://prod-waitlist-widget.s3.us-east-2.amazonaws.com/getwaitlist.min.js"
        strategy="lazyOnload"
      />

      <Dialog open={isOpen} onOpenChange={(open) => !open && closeWaitlist()}>
        <DialogContent className="border-4 border-border bg-white shadow-[6px_6px_0px_0px_var(--border)] sm:max-w-md">
          <DialogTitle className="text-center text-xl font-black">
            Join the Waitlist
          </DialogTitle>
          <div
            id="getWaitlistContainer"
            data-waitlist_id={WAITLIST_ID}
            data-widget_type="WIDGET_1"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
