"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SparklesIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { generateAICards } from "@/app/actions/cards";
import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button-variants";

type Props = {
  deckId: number;
  hasAI: boolean;
  hasDescription: boolean;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  className?: string;
};

export function AIGenerateButton({
  deckId,
  hasAI,
  hasDescription,
  variant = "ghost",
  size = "sm",
  className,
}: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // No description: truly disabled (no action possible yet).
  // No AI access: clickable so the user can navigate to pricing.
  const isDisabled = !hasDescription || loading;

  async function handleGenerate() {
    if (!hasAI) {
      router.push("/pricing");
      return;
    }

    setLoading(true);
    try {
      const cards = await generateAICards({ deckId });
      toast.success(`${cards.length} cards generated successfully!`);
    } catch {
      toast.error("Failed to generate cards. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const tooltipMessage = !hasAI
    ? "AI card generation is a Pro feature. Click to upgrade."
    : "Add a description to your deck first to use AI generation.";

  const showTooltip = !hasAI || !hasDescription;

  const button = (
    <Button
      variant={variant}
      size={size}
      onClick={handleGenerate}
      disabled={isDisabled}
      className={cn(!hasAI && "opacity-60", className)}
    >
      <SparklesIcon className="mr-2 h-4 w-4" />
      {loading ? "Generating…" : "Generate Cards with AI"}
    </Button>
  );

  if (showTooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          {/*
           * Wrap in a span so hover events are captured even when the
           * inner button has pointer-events disabled (disabled state).
           */}
          <TooltipTrigger
            render={
              <span
                tabIndex={0}
                className="flex w-full min-w-0 sm:w-auto sm:shrink-0"
                style={{ pointerEvents: "auto" }}
              />
            }
          >
            {button}
          </TooltipTrigger>
          <TooltipContent>{tooltipMessage}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return button;
}
