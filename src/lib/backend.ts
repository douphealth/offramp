/**
 * The database is optional. Without these two build values the guides must still open:
 * the link-check result stays empty and the message forms are not offered.
 */
export function databaseConnected(): boolean {
  return Boolean(
    import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  );
}

export type LinkEvidence = { link_checked_at: string; needs_review: boolean };

/** Latest automatic link check of a guide, or null when there is none or the database cannot be read. */
export async function readLinkEvidence(serviceId: string): Promise<LinkEvidence | null> {
  if (!databaseConnected()) return null;
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase
      .from("offramp_evidence")
      .select("link_checked_at, needs_review")
      .eq("service_id", serviceId)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}
