import { useAuth } from "@/lib/auth";
import {
  useGetBuyerStats,
  useGetManufacturerStats,
  useListMyRfqs,
  useListMyQuotes,
  useListRfqs,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText, MessageSquare, TrendingUp, Package,
  ArrowRight, Clock, IndianRupee, CheckCircle2, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

function StatCard({ label, value, icon, sub }: { label: string; value: string | number; icon: React.ReactNode; sub?: string }) {
  return (
    <div className="p-6 rounded-xl border border-border bg-card" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</div>
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
      {sub && <div className="text-xs text-muted-foreground/70 mt-1">{sub}</div>}
    </div>
  );
}

function statusColor(status: string) {
  switch (status) {
    case "open": return "bg-blue-500/10 text-blue-600 border-blue-200";
    case "awarded": return "bg-green-500/10 text-green-600 border-green-200";
    case "closed": return "bg-gray-500/10 text-gray-500 border-gray-200";
    case "pending": return "bg-amber-500/10 text-amber-600 border-amber-200";
    case "accepted": return "bg-green-500/10 text-green-600 border-green-200";
    case "rejected": return "bg-red-500/10 text-red-500 border-red-200";
    default: return "bg-muted text-muted-foreground";
  }
}

function BuyerDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetBuyerStats();
  const { data: myRfqs, isLoading: rfqsLoading } = useListMyRfqs();

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          : <>
              <StatCard label="Total RFQs" value={stats?.totalRfqs ?? 0} icon={<FileText size={18} />} />
              <StatCard label="Open RFQs" value={stats?.openRfqs ?? 0} icon={<AlertCircle size={18} />} />
              <StatCard label="Active Orders" value={stats?.activeOrders ?? 0} icon={<CheckCircle2 size={18} />} />
              <StatCard
                label="Quotes Received"
                value={stats?.totalQuotesReceived ?? 0}
                icon={<MessageSquare size={18} />}
                sub={stats?.avgQuoteAmount ? `Avg ₹${Math.round(stats.avgQuoteAmount).toLocaleString("en-IN")}` : undefined}
              />
            </>
        }
      </div>

      {/* My RFQs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">My RFQs</h2>
          <Link href="/rfqs/new">
            <Button size="sm" className="gap-1.5" data-testid="button-new-rfq">
              Post RFQ <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
        {rfqsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : myRfqs?.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center">
            <FileText size={32} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground text-sm mb-4">No RFQs yet. Post your first one.</p>
            <Link href="/rfqs/new">
              <Button size="sm" data-testid="button-first-rfq">Post RFQ</Button>
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden md:table-cell">Process</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden lg:table-cell">Deadline</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Quotes</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {myRfqs?.slice(0, 8).map((rfq, i) => (
                  <tr key={rfq.id} className={cn("border-b border-border last:border-0 hover:bg-muted/30 transition-colors")} data-testid={`row-rfq-${rfq.id}`}>
                    <td className="px-5 py-4 font-medium truncate max-w-xs">{rfq.title}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{rfq.process}</td>
                    <td className="px-5 py-4 text-muted-foreground hidden lg:table-cell">{rfq.deadline}</td>
                    <td className="px-5 py-4">{rfq.quoteCount}</td>
                    <td className="px-5 py-4">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium border capitalize", statusColor(rfq.status))}>
                        {rfq.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/rfqs/${rfq.id}`}>
                        <Button variant="ghost" size="sm" data-testid={`button-view-rfq-${rfq.id}`}>View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ManufacturerDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetManufacturerStats();
  const { data: openRfqs, isLoading: rfqsLoading } = useListRfqs({ status: "open" });
  const { data: myQuotes, isLoading: quotesLoading } = useListMyQuotes();

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          : <>
              <StatCard label="Total Quotes" value={stats?.totalQuotes ?? 0} icon={<MessageSquare size={18} />} />
              <StatCard label="Accepted" value={stats?.acceptedQuotes ?? 0} icon={<CheckCircle2 size={18} />} />
              <StatCard label="Pending" value={stats?.pendingQuotes ?? 0} icon={<Clock size={18} />} />
              <StatCard
                label="Total Revenue"
                value={`₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
                icon={<IndianRupee size={18} />}
                sub={stats?.winRate ? `${stats.winRate.toFixed(0)}% win rate` : undefined}
              />
            </>
        }
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Open RFQs to bid on */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Open RFQs</h2>
            <Link href="/rfqs">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-browse-rfqs">
                Browse all <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
          {rfqsLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
          ) : (
            <div className="space-y-3">
              {openRfqs?.slice(0, 5).map((rfq) => (
                <Link key={rfq.id} href={`/rfqs/${rfq.id}`}>
                  <div className="p-4 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors cursor-pointer" data-testid={`card-rfq-${rfq.id}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{rfq.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{rfq.process} · {rfq.material} · Qty {rfq.quantity}</p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">{rfq.quoteCount} quotes</Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock size={11} /> {rfq.deadline}</span>
                      {rfq.budget && <span className="flex items-center gap-1"><IndianRupee size={11} /> ₹{Number(rfq.budget).toLocaleString("en-IN")} budget</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* My recent quotes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">My Quotes</h2>
            <Link href="/quotes/my">
              <Button variant="ghost" size="sm" className="gap-1" data-testid="button-all-quotes">
                All quotes <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
          {quotesLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
          ) : myQuotes?.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-muted-foreground text-sm">No quotes submitted yet. Browse open RFQs to bid.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myQuotes?.slice(0, 5).map((q) => (
                <div key={q.id} className="p-4 rounded-xl border border-border bg-card" data-testid={`card-quote-${q.id}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm truncate">{q.rfqTitle ?? `RFQ #${q.rfqId}`}</p>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium border capitalize", statusColor(q.status))}>
                      {q.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>₹{Number(q.amount).toLocaleString("en-IN")}</span>
                    <span>{q.leadTimeDays} days lead time</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold" data-testid="heading-dashboard">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {user?.role === "buyer"
            ? "Manage your RFQs and compare quotes from verified manufacturers."
            : "Browse open RFQs and track your submitted bids."}
        </p>
      </div>
      {user?.role === "buyer" ? <BuyerDashboard /> : <ManufacturerDashboard />}
    </div>
  );
}
