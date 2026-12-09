import "server-only";

export type ApplicationNotice = {
  fullName: string; email: string; phone: string; dateOfBirth: string; gender: string; position: string;
  nationality: string; currentClub: string | null; highlightVideoUrl: string | null; message: string | null; submittedAt: string;
};

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Emails the agency owner through Resend. Never throws: a failed email must not
// lose or reject an application that was already saved.
export async function notifyNewApplication(application: ApplicationNotice, dashboardUrl: string): Promise<"sent" | "skipped" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.APPLICATION_NOTIFY_EMAIL;
  if (!apiKey || !to) return "skipped";
  const from = process.env.APPLICATION_FROM_EMAIL || "Saint Kay <onboarding@resend.dev>";
  const rows: [string, string | null][] = [
    ["Name", application.fullName], ["Email", application.email], ["Phone", application.phone],
    ["Date of birth", application.dateOfBirth], ["Gender", application.gender], ["Position", application.position],
    ["Nationality", application.nationality], ["Current club", application.currentClub],
    ["Highlight video", application.highlightVideoUrl], ["Message", application.message],
  ];
  const html = `<div style="font-family:Arial,sans-serif;color:#12162d;max-width:600px">
<h2 style="margin:0 0 4px">New application</h2>
<p style="margin:0 0 16px;color:#666">Submitted ${escape(new Date(application.submittedAt).toUTCString())}</p>
<table style="border-collapse:collapse;width:100%">${rows.filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${escape(v!)}</td></tr>`).join("")}</table>
<p style="margin-top:20px"><a href="${escape(dashboardUrl)}" style="background:#12162d;color:#fff;padding:10px 16px;text-decoration:none">Open the admin dashboard</a></p>
</div>`;
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nAdmin dashboard: ${dashboardUrl}`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: to.split(",").map((s) => s.trim()).filter(Boolean), reply_to: application.email,
        subject: `New application: ${application.fullName} (${application.position})`.slice(0, 200), html, text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) { console.error("Application email failed:", response.status, (await response.text()).slice(0, 300)); return "failed"; }
    return "sent";
  } catch (error) {
    console.error("Application email failed:", error instanceof Error ? error.message : error);
    return "failed";
  }
}
