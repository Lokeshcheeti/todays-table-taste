import { createFileRoute } from "@tanstack/react-router";

import { LegalLayout, LegalSection } from "@/components/LegalLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy | Today's Taste" }] }),
  component: () => (
    <LegalLayout title="Privacy Policy" updated="November 24, 2026">
      <LegalSection heading="What we collect">
        <p>
          Today's Taste collects only the information you type into a review: your name (or the
          name you choose to share), the restaurant and dish you reviewed, your star rating, an
          optional taste note, and a photo if you attach one. If you sign in with Google or with an
          email and password, we also store your email address and a unique account identifier so
          your reviews can be linked to your account.
        </p>
        <p>
          We do not collect your location, your contacts, your payment details, or anything else
          beyond what appears above.
        </p>
      </LegalSection>
      <LegalSection heading="Where your data is stored">
        <p>
          Reviews and account details are stored securely in a managed Supabase database. Access is
          protected at the database level: visitors can only read published reviews, and only you
          can be identified as the author of your own review. Passwords are stored by Supabase's
          authentication service and are never visible to us.
        </p>
      </LegalSection>
      <LegalSection heading="We do not sell your data">
        <p>
          We do not sell, rent, or trade your personal information to anyone. We do not share it
          with advertisers. Your reviews are public by design — that is the point of the platform —
          but your account details are not.
        </p>
      </LegalSection>
      <LegalSection heading="Deleting your reviews">
        <p>
          Our team may remove any review that breaks our Community Guidelines, with or without
          notice. If you would like your own review removed or your account deleted, contact us at{" "}
          <a href="mailto:todaystasteofficial@gmail.com" className="font-medium text-primary hover:underline">
            todaystasteofficial@gmail.com
          </a>{" "}
          and we will take care of it.
        </p>
      </LegalSection>
      <LegalSection heading="Questions">
        <p>
          Any question about this policy can be sent to{" "}
          <a href="mailto:todaystasteofficial@gmail.com" className="font-medium text-primary hover:underline">
            todaystasteofficial@gmail.com
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  ),
});
