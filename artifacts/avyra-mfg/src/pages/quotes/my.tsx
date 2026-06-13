import { Link } from "wouter";
import { useListMyQuotes } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, IndianRupee, Clock, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border-amber-200",
    accepted: "bg-green-500/10 text-green-600 border-green-200",
    rejected: "bg-red-500/10 text-red-500 border-red-200",
  };
  return map[status] ?? "bg-muted text-muted-foreground";
}

export default function MyQuotes() {
  const { data: quotes, isLoading } = useListMyQuotes();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" data-testid="heading-my-quotes">My Submitted Quotes</h1>
        <p className="text-muted-foreground text-sm mt-1">Track the status of your bids</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : quotes?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <MessageSquare size={36} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground mb-4">No quotes submitted yet.</p>
          <Link href="/rfqs">
            <a className="text-primary text-sm font-medium hover:underline">Browse open RFQs</a>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">RFQ</th>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">Amount</th>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden md:table-cell">Lead Time</th>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {quotes?.map((q) => (
                <tr key={q.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors" data-testid={`row-quote-${q.id}`}>
                  <td className="px-5 py-4">
                    <p className="font-medium truncate max-w-xs">{q.rfqTitle ?? `RFQ #${q.rfqId}`}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1 font-semibold">
                      ₹{Number(q.amount).toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">
                    {q.leadTimeDays} days
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn("px-2 py-1 rounded-full text-xs font-medium border capitalize", statusBadge(q.status))}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Link href={`/rfqs/${q.rfqId}`}>
                      <a className="text-primary text-xs font-medium hover:underline flex items-center gap-1" data-testid={`link-rfq-${q.rfqId}`}>
                        View RFQ <ArrowRight size={12} />
                      </a>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
