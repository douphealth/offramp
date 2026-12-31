/** Calendar reminder and written cancellation message. Both are made in the browser and sent nowhere. */
const DAY = 86400000;

function parseDay(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const time = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!);
  return new Date(time).toISOString().slice(0, 10) === value ? time : null;
}
const compact = (time: number) => new Date(time).toISOString().slice(0, 10).replaceAll("-", "");
const escapeText = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
/** Calendar files allow at most 75 bytes per line; longer lines continue after a space. */
const fold = (line: string) => line.replace(/(.{60})(?=.)/gu, "$1\r\n ");

export type ReminderPlan = { state: "invalid" | "past" | "tooLate" | "ok"; day?: string };

/** `today` and `renewal` are YYYY-MM-DD. "tooLate" = the reminder day is today or already over. */
export function planReminder(renewal: string, daysBefore: number, today: string): ReminderPlan {
  const end = parseDay(renewal);
  const now = parseDay(today);
  if (end === null || now === null) return { state: "invalid" };
  if (end < now) return { state: "past" };
  const day = end - daysBefore * DAY;
  if (day <= now) return { state: "tooLate" };
  return { state: "ok", day: new Date(day).toISOString().slice(0, 10) };
}

export function reminderFile(o: {
  id: string;
  name: string;
  url: string;
  day: string;
  renewal: string;
  now: Date;
}) {
  const start = parseDay(o.day)!;
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Offramp//Cancellation reminder//EN",
      "BEGIN:VEVENT",
      `UID:${o.id}-${compact(start)}@offramp`,
      `DTSTAMP:${o.now
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d+Z$/, "Z")}`,
      `DTSTART;VALUE=DATE:${compact(start)}`,
      `DTEND;VALUE=DATE:${compact(start + DAY)}`,
      `SUMMARY:${escapeText(`Cancel ${o.name}?`)}`,
      `DESCRIPTION:${escapeText(`Renews on ${o.renewal}. Steps: ${o.url}`)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(`Cancel ${o.name}?`)}`,
      "TRIGGER:PT9H",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}

export function cancellationMessage(name: string, language: "en" | "el") {
  if (language === "el")
    return `Θέμα: Διακοπή συνδρομής ${name}

Καλησπέρα σας,

Θέλω να διακόψω τη συνδρομή ή τη σύμβασή μου: ${name}.

Αριθμός λογαριασμού ή σύμβασης: [ΑΡΙΘΜΟΣ]
Όνομα συνδρομητή: [ΟΝΟΜΑΤΕΠΩΝΥΜΟ]

Παρακαλώ σταματήστε την αυτόματη ανανέωση και επιβεβαιώστε μου γραπτώς:
1. από ποια ημερομηνία σταματά η υπηρεσία,
2. αν υπάρχει τελικό ποσό προς πληρωμή και τι αφορά,
3. αν πρέπει να επιστρέψω εξοπλισμό.

Με εκτίμηση,
[ΟΝΟΜΑΤΕΠΩΝΥΜΟ]`;
  return `Subject: Cancellation of ${name}

Hello,

I want to cancel this subscription or contract: ${name}.

Account or contract number: [NUMBER]
Name on the account: [NAME]

Please stop the automatic renewal and confirm in writing:
1. the date on which the service ends,
2. any final amount due and what it is for,
3. whether I have to return equipment.

Kind regards,
[NAME]`;
}
