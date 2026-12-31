import { useState } from "react";
import { CalendarPlus, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cancellationMessage, planReminder, reminderFile } from "@/lib/reminder";
import { SITE_ORIGIN, shortName } from "@/lib/site";
import type { Service } from "@/lib/services";

const DAYS_BEFORE = 3;
const longDate = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Reminder before the next renewal: a calendar file made on the visitor's device. */
export function RenewalReminder({ s }: { s: Service }) {
  const [renewal, setRenewal] = useState("");
  const [message, setMessage] = useState("");
  const download = () => {
    const plan = planReminder(renewal, DAYS_BEFORE, localToday());
    if (plan.state === "invalid") return setMessage("Enter the next renewal date first.");
    if (plan.state === "past")
      return setMessage("That date is over. Enter the next renewal date from your account.");
    if (plan.state === "tooLate" || !plan.day)
      return setMessage(
        `The renewal is ${DAYS_BEFORE} days away or less. Cancel today instead of setting a reminder.`,
      );
    const file = reminderFile({
      id: s.id,
      name: shortName(s),
      url: `${SITE_ORIGIN}/cancel/${s.id}`,
      day: plan.day,
      renewal: longDate(renewal),
      now: new Date(),
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    link.download = `cancel-${s.id}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setMessage(
      `Calendar file saved. Open it to add a reminder for ${longDate(plan.day)}, 9:00. Some providers want more notice, so check your terms.`,
    );
  };
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="font-bold">Not cancelling today?</h3>
      <label className="mt-2 block text-sm text-muted-foreground" htmlFor="renewal-date">
        Next renewal date, as shown in your account
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="renewal-date"
          type="date"
          value={renewal}
          onChange={(e) => {
            setRenewal(e.target.value);
            setMessage("");
          }}
          className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3"
        />
        <Button variant="outline" className="h-11" onClick={download}>
          <CalendarPlus />
          Get a reminder
        </Button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted-foreground">
        {message || `Calendar file for ${DAYS_BEFORE} days before. The date stays on your device.`}
      </p>
    </div>
  );
}

/** Text for providers that want the cancellation in writing. */
export function WrittenCancellation({ s }: { s: Service }) {
  const greek = s.market === "greek";
  const [language, setLanguage] = useState<"en" | "el">(greek ? "el" : "en");
  const [state, setState] = useState("");
  const text = cancellationMessage(shortName(s), language);
  return (
    <details className="rounded-lg border border-border bg-card p-5">
      <summary className="cursor-pointer font-bold">Need to cancel in writing?</summary>
      <p className="mt-2 text-sm text-muted-foreground">
        For contracts without a cancel button, or when the button is missing. Fill in the brackets
        and send it through the provider's official contact channel.
      </p>
      {greek && (
        <div className="mt-3 flex gap-2">
          {(["el", "en"] as const).map((l) => (
            <Button
              key={l}
              size="sm"
              variant={language === l ? "default" : "outline"}
              aria-pressed={language === l}
              onClick={() => {
                setLanguage(l);
                setState("");
              }}
            >
              {l === "el" ? "Ελληνικά" : "English"}
            </Button>
          ))}
        </div>
      )}
      <pre
        lang={language}
        className="mt-3 whitespace-pre-wrap break-words rounded-md bg-muted p-4 font-sans text-sm leading-relaxed"
      >
        {text}
      </pre>
      <Button
        variant="outline"
        className="mt-3"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState("Copied.");
          } catch {
            setState("Copying is blocked here. Select the text and copy it yourself.");
          }
        }}
      >
        {state === "Copied." ? <Check /> : <Copy />}
        Copy the message
      </Button>
      <p role="status" className="mt-2 text-sm text-muted-foreground">
        {state}
      </p>
    </details>
  );
}
