import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetRfq, getGetRfqQueryKey,
  useListQuotes, getListQuotesQueryKey,
  useCreateQuote, useAcceptQuote,
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Package, Clock, IndianRupee, CheckCircle2, User } from "lucide-react";
import { cn } from "@/lib/utils";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    open: "bg-blue-500/10 text-blue-600 border-blue-200",
    awarded: "bg-green-500/10 text-green-600 border-green-200",
    closed: "bg-gray-500/10 text-gray-500 border-gray-200",
    pending: "bg-amber-500/10 text-amber-600 border-amber-200",
    accepted: "bg-green-500/10 text-green-600 border-green-200",
    rejected: "bg-red-500/10 text-red-500 border-red-200",
  };
  return map[status] ?? "bg-muted text-muted-foreground";
}

const quoteSchema = z.object({
  amount: z.coerce.number().positive("Enter a valid amount"),
  leadTimeDays: z.coerce.number().int().positive("Enter lead time in days"),
  message: z.string().min(10, "Please add a brief message"),
  validUntil: z.string().optional(),
});
type QuoteForm = z.infer<typeof quoteSchema>;

function SubmitQuoteDialog({ rfqId, onSuccess }: { rfqId: number; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const createQuote = useCreateQuote();
  const { toast } = useToast();

  const form = useForm<QuoteForm>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { amount: 0, leadTimeDays: 14, message: "", validUntil: "" },
  });

  const onSubmit = (values: QuoteForm) => {
    createQuote.mutate(
      { data: { rfqId, ...values, validUntil: values.validUntil || null } as any },
      {
        onSuccess: () => {
          toast({ title: "Quote submitted successfully" });
          setOpen(false);
          onSuccess();
        },
        onError: () => {
          toast({ title: "Failed to submit quote", variant: "destructive" });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-submit-quote">Submit Quote</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit Your Quote</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Amount (₹)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="125000" data-testid="input-amount" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="leadTimeDays" render={({ field }) => (
                <FormItem>
                  <FormLabel>Lead Time (days)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="21" data-testid="input-lead-time" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="message" render={({ field }) => (
              <FormItem>
                <FormLabel>Message to Buyer</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe your capabilities, past experience, and why you're the best fit..." rows={4} data-testid="input-message" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="validUntil" render={({ field }) => (
              <FormItem>
                <FormLabel>Valid Until <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                <FormControl>
                  <Input type="date" data-testid="input-valid-until" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <Button type="submit" className="w-full" disabled={createQuote.isPending} data-testid="button-confirm-quote">
              {createQuote.isPending ? "Submitting..." : "Submit Quote"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function RfqDetail() {
  const [, params] = useRoute("/rfqs/:id");
  const rfqId = parseInt(params?.id ?? "0");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const acceptQuote = useAcceptQuote();

  const { data: rfq, isLoading: rfqLoading } = useGetRfq(rfqId, {
    query: { enabled: !!rfqId, queryKey: getGetRfqQueryKey(rfqId) },
  });
  const { data: quotes, isLoading: quotesLoading, refetch: refetchQuotes } = useListQuotes(
    { rfqId },
    { query: { queryKey: getListQuotesQueryKey({ rfqId }) } }
  );

  const handleAccept = (quoteId: number) => {
    acceptQuote.mutate(
      { id: quoteId },
      {
        onSuccess: () => {
          toast({ title: "Quote accepted! Order placed." });
          queryClient.invalidateQueries({ queryKey: getGetRfqQueryKey(rfqId) });
          queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey({ rfqId }) });
        },
        onError: () => toast({ title: "Failed to accept quote", variant: "destructive" }),
      }
    );
  };

  const isBuyer = user?.role === "buyer";
  const isOwner = rfq?.buyerId === user?.id;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/rfqs">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold text-muted-foreground">Back to RFQs</h1>
      </div>

      {rfqLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      ) : rfq ? (
        <div className="space-y-6">
          {/* RFQ Header */}
          <div className="p-6 rounded-xl border border-border bg-card">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="text-xl font-bold" data-testid="heading-rfq-title">{rfq.title}</h2>
              <span className={cn("px-3 py-1 rounded-full text-sm font-medium border capitalize shrink-0", statusBadge(rfq.status))}>
                {rfq.status}
              </span>
            </div>
            {rfq.description && <p className="text-muted-foreground text-sm mb-5 leading-relaxed">{rfq.description}</p>}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Process", value: rfq.process, icon: <Package size={14} /> },
                { label: "Material", value: rfq.material, icon: <Package size={14} /> },
                { label: "Quantity", value: rfq.quantity.toLocaleString("en-IN"), icon: <Package size={14} /> },
                { label: "Deadline", value: rfq.deadline, icon: <Clock size={14} /> },
                rfq.tolerances ? { label: "Tolerances", value: rfq.tolerances, icon: null } : null,
                rfq.surfaceFinish ? { label: "Surface Finish", value: rfq.surfaceFinish, icon: null } : null,
                rfq.budget ? { label: "Budget", value: `₹${Number(rfq.budget).toLocaleString("en-IN")}`, icon: <IndianRupee size={14} /> } : null,
                rfq.buyerCompany ? { label: "Buyer", value: rfq.buyerCompany, icon: <User size={14} /> } : null,
              ].filter(Boolean).map((item: any) => (
                <div key={item.label} className="bg-muted/40 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                  <p className="font-medium text-sm">{item.value}</p>
                </div>
              ))}
            </div>

            {!isBuyer && rfq.status === "open" && (
              <div className="mt-5 pt-5 border-t border-border flex justify-end">
                <SubmitQuoteDialog rfqId={rfqId} onSuccess={() => refetchQuotes()} />
              </div>
            )}
          </div>

          {/* Quotes */}
          <div>
            <h3 className="font-semibold mb-4 text-lg" data-testid="heading-quotes">
              Quotes ({quotes?.length ?? 0})
            </h3>
            {quotesLoading ? (
              <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
            ) : quotes?.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-12 text-center">
                <p className="text-muted-foreground text-sm">No quotes yet. Manufacturers will submit bids shortly.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {quotes?.map((q) => (
                  <div
                    key={q.id}
                    className={cn("p-5 rounded-xl border bg-card", q.status === "accepted" ? "border-green-400" : "border-border")}
                    data-testid={`card-quote-${q.id}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold">{q.manufacturerCompany ?? q.manufacturerName}</span>
                          {q.status === "accepted" && (
                            <Badge className="bg-green-500/10 text-green-600 border-green-200 gap-1">
                              <CheckCircle2 size={12} /> Accepted
                            </Badge>
                          )}
                        </div>
                        {q.message && <p className="text-sm text-muted-foreground leading-relaxed mt-2">{q.message}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xl font-bold">₹{Number(q.amount).toLocaleString("en-IN")}</div>
                        <div className="text-sm text-muted-foreground">{q.leadTimeDays} days</div>
                      </div>
                    </div>
                    {isOwner && rfq.status === "open" && q.status === "pending" && (
                      <div className="mt-4 pt-4 border-t border-border flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => handleAccept(q.id)}
                          disabled={acceptQuote.isPending}
                          data-testid={`button-accept-quote-${q.id}`}
                        >
                          Accept Quote
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">RFQ not found.</div>
      )}
    </div>
  );
}
