import { useCallback } from "react";
import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

type BackButtonProps = {
  label?: string;
  className?: string;
};

export function BackButton({ label = "Back to Home", className = "" }: BackButtonProps) {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const goBack = useCallback(() => {
    if (canGoBack) {
      router.history.back();
      return;
    }
    void navigate({ to: "/", replace: true });
  }, [canGoBack, navigate, router]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={goBack}
      aria-label={label}
      className={`gap-1.5 ${className}`}
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      <span>{label}</span>
    </Button>
  );
}
