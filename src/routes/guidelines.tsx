import { createFileRoute } from "@tanstack/react-router";

import { LegalLayout, LegalSection } from "@/components/LegalLayout";

export const Route = createFileRoute("/guidelines")({
  head: () => ({ meta: [{ title: "Community Guidelines | Today's Taste" }] }),
  component: () => (
    <LegalLayout title="Community Guidelines" updated="November 24, 2026">
      <LegalSection heading="Write about the food, honestly">
        <p>
          Share what you actually ordered and what you actually thought. Honest opinions — good,
          bad, or mixed — help everyone in Karimnagar eat better. Exaggeration for effect is human;
          making things up is not.
        </p>
      </LegalSection>
      <LegalSection heading="What is not allowed">
        <ul className="list-disc space-y-1 pl-5">
          <li>Fake reviews, paid reviews, or reviews for places you have not eaten at.</li>
          <li>Insults, personal attacks, harassment, or hate speech of any kind.</li>
          <li>Claims that food is unsafe or unhygienic presented as fact without basis.</li>
          <li>Sharing other people's private information, photos, or names without consent.</li>
          <li>Spam, advertising, or links that promote other businesses.</li>
        </ul>
      </LegalSection>
      <LegalSection heading="Reporting reviews">
        <p>
          Every review has a Report button. If a review breaks these guidelines, report it — you do
          not need an account to report. Our team looks at reported reviews and removes the ones
          that break the rules, with or without notice.
        </p>
      </LegalSection>
      <LegalSection heading="Consequences">
        <p>
          Breaking these guidelines can get a review removed, and repeated or serious violations
          can get your account blocked from posting. Serious legal violations may be escalated.
        </p>
      </LegalSection>
      <LegalSection heading="Contact">
        <p>
          To appeal a removal or ask about these guidelines, email{" "}
          <a href="mailto:todaystasteofficial@gmail.com" className="font-medium text-primary hover:underline">
            todaystasteofficial@gmail.com
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  ),
});
