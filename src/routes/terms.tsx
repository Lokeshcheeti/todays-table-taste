import { createFileRoute } from "@tanstack/react-router";

import { LegalLayout, LegalSection } from "@/components/LegalLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of Service | Today's Taste" }] }),
  component: () => (
    <LegalLayout title="Terms of Service" updated="November 24, 2026">
      <LegalSection heading="Reviews are opinions">
        <p>
          Everything you read on Today's Taste is the personal opinion of the person who wrote it.
          Reviews reflect one diner's experience on one day — tastes differ, kitchens change, and a
          bad day for a cook is not the whole story of a restaurant.
        </p>
      </LegalSection>
      <LegalSection heading="We are only a platform">
        <p>
          Today's Taste is a review platform. We do not own, run, or operate any restaurant. We do
          not cook, serve, prepare, or deliver any food. We do not guarantee the quality,
          hygiene, taste, or safety of any food mentioned anywhere on this site. Always check
          directly with the restaurant before visiting or ordering.
        </p>
      </LegalSection>
      <LegalSection heading="Your responsibility">
        <p>
          You are fully responsible for every review you post. By posting, you confirm that it is
          your honest opinion based on your own experience, that it is not false or misleading, and
          that it does not attack or harass anyone. You agree to post nothing you do not have the
          right to share.
        </p>
      </LegalSection>
      <LegalSection heading="Removal of reviews">
        <p>
          We may remove or reject any review at our discretion, without notice, including reviews
          that break our Community Guidelines, that we consider fake or unfair, or that we receive
          a credible complaint about. Repeated violations may lead to your account being blocked.
        </p>
      </LegalSection>
      <LegalSection heading="No warranty">
        <p>
          The site is provided as-is. We do not promise it will always be available or error-free.
          To the maximum extent allowed by law, Today's Taste is not liable for decisions you make
          based on reviews, or for anything that happens between you and a restaurant.
        </p>
      </LegalSection>
      <LegalSection heading="Contact">
        <p>
          Questions about these terms? Write to{" "}
          <a href="mailto:todaystasteofficial@gmail.com" className="font-medium text-primary hover:underline">
            todaystasteofficial@gmail.com
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  ),
});
