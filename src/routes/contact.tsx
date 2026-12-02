import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LegalLayout, LegalSection } from "@/components/LegalLayout";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact Us | Today's Taste" }] }),
  component: () => (
    <LegalLayout title="Contact Us" updated="November 24, 2026">
      <LegalSection heading="Reach the team">
        <p>
          We read every message. Whether it is a question, a complaint, a review you want removed,
          or a restaurant that should be listed — write to us.
        </p>
        <div className="flex flex-col items-start gap-3 pt-2">
          <Button asChild size="lg" className="gap-2">
            <a href="mailto:todaystasteofficial@gmail.com">
              <Mail aria-hidden="true" className="size-4" />
              Email todaystasteofficial@gmail.com
            </a>
          </Button>
          <p className="text-sm text-muted-foreground">
            We usually reply within a couple of days.
          </p>
        </div>
      </LegalSection>
      <LegalSection heading="Common reasons to write">
        <ul className="list-disc space-y-1 pl-5">
          <li>Ask for your review or your account to be deleted.</li>
          <li>Appeal a review that was removed, or report one that was not.</li>
          <li>Suggest a Karimnagar restaurant that is missing from the list.</li>
          <li>Any privacy question about the data we hold.</li>
        </ul>
      </LegalSection>
    </LegalLayout>
  ),
});
