import { createFileRoute } from "@tanstack/react-router";
import { categories, comparedCount, lastRead, reviewStatus, services } from "@/lib/services";
import { SITE_ORIGIN, guideDescription, shortName } from "@/lib/site";

// llms.txt (https://llmstxt.org): a plain-text map of the site for AI assistants and answer engines.
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const body = [
          "# Offramp",
          "",
          `> ${services.length} guides to cancelling subscriptions, each with its steps, the provider's own link and what to check first.`,
          "",
          `The steps of ${comparedCount} guides were compared with the text of the provider's official page. No guide was tested in a signed-in account. Offramp is independent, cancels nothing on anyone's behalf and never asks for logins.`,
          "",
          ...categories.flatMap((c) => [
            `## ${c}`,
            "",
            ...services
              .filter((s) => s.category === c)
              .map(
                (s) =>
                  `- [How to cancel ${shortName(s)}](${SITE_ORIGIN}/cancel/${s.id}): ${guideDescription(s)} (${reviewStatus(s)}${lastRead(s) ? `, ${lastRead(s)}` : ""})`,
              ),
            "",
          ]),
          "## About",
          "",
          `- [Methodology](${SITE_ORIGIN}/about): what the source labels mean and what was not tested`,
          `- [Subscription cost calculator](${SITE_ORIGIN}/tools/calculator): monthly, yearly and five-year cost`,
          `- [Privacy](${SITE_ORIGIN}/privacy)`,
          "",
        ].join("\n");
        return new Response(body, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
