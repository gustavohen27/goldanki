import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isModerator } from "@/lib/moderation";
import { hasCurrentLegalAcceptance } from "@/lib/legal-acceptance";
import AccountMenu from "@/app/components/account-menu";
import SiteNavigation from "@/app/components/site-navigation";
import { removeReportedListing, restoreReportedListing, updateReportStatus } from "./actions";
import ConfirmRemoveListingButton from "./confirm-remove-listing-button";

type Report = {
  id: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  created_at: string;
  listings: {
    id: string;
    slug: string;
    title: string;
    status: string;
    seller_id: string;
  } | null;
  profiles: {
    id: string;
    display_name: string | null;
    username: string | null;
  } | null;
};

const statusLabels: Record<Report["status"], string> = {
  open: "Open",
  reviewing: "Reviewing",
  resolved: "Resolved",
  dismissed: "Dismissed",
};

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string; removed?: string; restored?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) redirect("/login");
  if (!(await hasCurrentLegalAcceptance(supabase, authData.user.id))) redirect("/legal-acceptance?next=%2Fadmin%2Fmoderation");
  if (!isModerator(authData.user)) redirect("/account");

  const validDate = (value?: string) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + "T00:00:00.000Z")));
  const fromDate = validDate(params.from) ? params.from : "";
  const toDate = validDate(params.to) ? params.to : "";
  const dateRangeValid = !fromDate || !toDate || fromDate <= toDate;

  let reportsQuery = supabase
    .from("listing_reports")
    .select(`
      id, reason, details, status, created_at,
      listings!listing_reports_listing_id_fkey(id, slug, title, status, seller_id),
      profiles!listing_reports_reporter_id_fkey(id, display_name, username)
    `)
    .order("created_at", { ascending: false });

  if (dateRangeValid && fromDate) reportsQuery = reportsQuery.gte("created_at", fromDate + "T00:00:00.000Z");
  if (dateRangeValid && toDate) reportsQuery = reportsQuery.lte("created_at", toDate + "T23:59:59.999Z");
  const { data, error } = dateRangeValid ? await reportsQuery : { data: [], error: null };

  const reports = (data ?? []) as unknown as Report[];
  const sellerIds = [...new Set(reports.map((report) => report.listings?.seller_id).filter((id): id is string => Boolean(id)))];
  const { data: sellerProfiles } = sellerIds.length
    ? await supabase.from("profiles").select("id, display_name, username").in("id", sellerIds)
    : { data: [] };
  const sellerProfileById = new Map((sellerProfiles ?? []).map((seller) => [seller.id, seller]));
  const openCount = reports.filter((report) => report.status === "open" || report.status === "reviewing").length;

  return (
    <main className="account-page account-page-wide">
      <div className="account-dashboard">
        <header className="dashboard-header">
          <Link className="brand" href="/"><span className="brand-mark">₿</span>goldanki</Link>
          <SiteNavigation />
          <AccountMenu />
        </header>

        <div className="dashboard-welcome">
          <div>
            <div className="eyebrow">Platform administration</div>
            <h1>Listing moderation.</h1>
            <p>Review user reports and take action on listings that violate the marketplace rules.</p>
          </div>
          <div className="dashboard-actions">
            <Link className="btn btn-outline" href="/account">Back to my sales</Link>
          </div>
        </div>

        {params.updated === "1" && <p className="dashboard-alert success">Report status updated.</p>}
        {params.removed === "1" && <p className="dashboard-alert success">The listing was removed from the marketplace. Its photos were preserved for possible restoration.</p>}
        {params.restored === "1" && <p className="dashboard-alert success">The listing was restored and is visible in the marketplace again.</p>}
        {params.error === "restore_limit" && <p className="dashboard-alert">This seller already has three active listings. Remove one of their active listings before restoring this one.</p>}
        {params.error && params.error !== "restore_limit" && <p className="dashboard-alert">We couldn’t complete that moderation action. Please refresh and try again.</p>}

        <div className="dashboard-stats">
          <div className="dashboard-stat"><span>Total reports</span><strong>{reports.length}</strong></div>
          <div className="dashboard-stat"><span>Awaiting review</span><strong>{openCount}</strong></div>
          <div className="dashboard-stat"><span>Resolved or dismissed</span><strong>{reports.length - openCount}</strong></div>
        </div>

        <section className="moderation-list">
          <form method="get" className="moderation-date-filter">
            <div className="moderation-date-filter-fields">
              <label>From<input type="date" name="from" defaultValue={fromDate} /></label>
              <label>To<input type="date" name="to" defaultValue={toDate} /></label>
            </div>
            <div className="moderation-date-filter-actions">
              <button className="btn" type="submit">Apply filter</button>
              <Link className="btn btn-outline" href="/admin/moderation">Clear</Link>
            </div>
            {!dateRangeValid && <p className="dashboard-alert">The start date must be before or equal to the end date.</p>}
          </form>
          <div className="dashboard-section-heading">
            <div><div className="eyebrow">Trust and safety</div><h2>Submitted reports</h2></div>
          </div>

          {error ? (
            <div className="dashboard-empty"><h3>Reports could not be loaded.</h3><p>Refresh the page and try again.</p></div>
          ) : reports.length === 0 ? (
            <div className="dashboard-empty"><div className="dashboard-empty-icon">✓</div><h3>No reports yet.</h3><p>New listing reports will appear here.</p></div>
          ) : (
            <div className="moderation-report-list">
              {reports.map((report) => (
                <article className="moderation-report-card" key={report.id}>
                  <div className="moderation-report-top">
                    <div>
                      <span className={"moderation-status moderation-status-" + report.status}>{statusLabels[report.status]}</span>
                      <h3>{report.reason}</h3>
                      <p className="moderation-report-date">{new Date(report.created_at).toLocaleString("en-GB")}</p>
                    </div>
                    <div className="moderation-report-reporter">
                      <span>Reported by</span>
                      {report.profiles?.username ? (
                        <Link className="moderation-reporter-link" href={"/sellers/" + encodeURIComponent(report.profiles.username)}>
                          <strong>{report.profiles.display_name || "Goldanki user"}</strong>
                          <span>@{report.profiles.username}</span>
                        </Link>
                      ) : (
                        <strong>{report.profiles?.display_name || "Goldanki user"}</strong>
                      )}
                      {report.profiles?.id && (
                        <Link className="moderation-profile-id" href={"/sellers/" + report.profiles.id}>
                          ID: {report.profiles.id}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="moderation-reported-listing">
                    <span>Reported listing</span>
                    {report.listings ? (
                      <>
                        <strong>{report.listings.title}</strong>
                        <span>Current listing status: {report.listings.status}</span>
                        <Link href={"/admin/moderation/listings/" + report.listings.id}>Preview listing ↗</Link>\n                        {report.listings.status === "published" && <Link href={"/marketplace/" + report.listings.slug}>Public page ↗</Link>}
                        {sellerProfileById.get(report.listings.seller_id) ? (
                          <div className="moderation-related-seller">
                            <span>Reported seller</span>
                            <Link href={"/sellers/" + report.listings.seller_id}>
                              {sellerProfileById.get(report.listings.seller_id)?.display_name || "Goldanki user"}
                              {sellerProfileById.get(report.listings.seller_id)?.username ? " · @" + sellerProfileById.get(report.listings.seller_id)?.username : ""}
                            </Link>
                            <Link className="moderation-profile-id" href={"/sellers/" + report.listings.seller_id}>
                              ID: {report.listings.seller_id}
                            </Link>
                          </div>
                        ) : (
                          <Link className="moderation-profile-id" href={"/sellers/" + report.listings.seller_id}>
                            Open seller profile by ID: {report.listings.seller_id}
                          </Link>
                        )}
                      </>
                    ) : <strong>This listing is no longer available.</strong>}
                  </div>

                  {report.details && <div className="moderation-report-details"><span>Additional details</span><p>{report.details}</p></div>}

                  <div className="moderation-report-actions">
                    <form action={updateReportStatus} className="moderation-status-form">
                      <input type="hidden" name="report_id" value={report.id} />
                      <label htmlFor={"status-" + report.id}>Report status</label>
                      <select id={"status-" + report.id} name="status" defaultValue={report.status}>
                        <option value="open">Open</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="resolved">Resolved</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                      <button className="btn btn-outline" type="submit">Save status</button>
                    </form>
                    {report.listings && (
                      report.listings.status === "removed" ? (
                        <form action={restoreReportedListing}>
                          <input type="hidden" name="report_id" value={report.id} />
                          <ConfirmRemoveListingButton
                            label="Restore listing"
                            buttonClassName="btn btn-outline"
                            confirmationMessage="Restore this listing to the marketplace? It will become publicly visible again."
                          />
                        </form>
                      ) : (
                        <form action={removeReportedListing}>
                          <input type="hidden" name="report_id" value={report.id} />
                          <ConfirmRemoveListingButton
                            label="Remove listing"
                            confirmationMessage="Remove this listing from the marketplace? Its photos will be preserved so it can be restored later."
                          />
                        </form>
                      )
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <Link className="auth-back" href="/">← Back to marketplace</Link>
      </div>
    </main>
  );
}
