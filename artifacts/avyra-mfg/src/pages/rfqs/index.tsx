import { useState } from "react";
import { Link } from "wouter";
import { useListRfqs } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Clock, IndianRupee, Package, MessageSquare, Plus, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PROCESSES = ["CNC Machining", "Sheet Metal", "3D Printing", "Injection Molding", "Casting", "Forging", "Welding", "Laser Cutting"];
const MATERIALS = ["Aluminium", "Steel", "Stainless Steel", "Titanium", "Brass", "Copper", "Carbon Steel", "Cast Iron", "ABS/PLA"];

function statusBadge(status: string) {
  const map: Record<string, string> = {
    open: "bg-blue-500/10 text-blue-600 border-blue-200",
    awarded: "bg-green-500/10 text-green-600 border-green-200",
    closed: "bg-gray-500/10 text-gray-500 border-gray-200",
  };
  return map[status] ?? "bg-muted text-muted-foreground";
}

export default function RfqList() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [process, setProcess] = useState("all");
  const [material, setMaterial] = useState("all");

  const { data: rfqs, isLoading } = useListRfqs({
    process: process !== "all" ? process : undefined,
    material: material !== "all" ? material : undefined,
  });

  const filtered = rfqs?.filter((rfq) => {
    if (!search) return true;
    return rfq.title.toLowerCase().includes(search.toLowerCase()) ||
      rfq.process.toLowerCase().includes(search.toLowerCase()) ||
      rfq.material.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="heading-rfqs">
            {user?.role === "buyer" ? "My RFQs" : "Open RFQs"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {user?.role === "buyer" ? "Track your posted requests for quote." : "Browse and submit bids on open RFQs."}
          </p>
        </div>
        {user?.role === "buyer" && (
          <Link href="/rfqs/new">
            <Button className="gap-2 shrink-0" data-testid="button-new-rfq">
              <Plus size={16} /> Post RFQ
            </Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search RFQs..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <Select value={process} onValueChange={setProcess}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-process">
            <SelectValue placeholder="Process" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Processes</SelectItem>
            {PROCESSES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={material} onValueChange={setMaterial}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-material">
            <SelectValue placeholder="Material" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Materials</SelectItem>
            {MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : filtered?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <Package size={36} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No RFQs found matching your criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered?.map((rfq) => (
            <Link key={rfq.id} href={`/rfqs/${rfq.id}`}>
              <div
                className="p-5 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer"
                data-testid={`card-rfq-${rfq.id}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h3 className="font-semibold text-base">{rfq.title}</h3>
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium border capitalize", statusBadge(rfq.status))}>
                        {rfq.status}
                      </span>
                    </div>
                    {rfq.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{rfq.description}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Package size={12} /> {rfq.process}</span>
                      <span>· {rfq.material}</span>
                      <span>· Qty {rfq.quantity}</span>
                      {rfq.tolerances && <span>· {rfq.tolerances}</span>}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-2 shrink-0">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MessageSquare size={14} />
                      <span>{rfq.quoteCount} quotes</span>
                    </div>
                    {rfq.budget && (
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <span>₹{Number(rfq.budget).toLocaleString("en-IN")}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={12} /> Deadline: {rfq.deadline}
                  </div>
                  {rfq.buyerCompany && (
                    <span className="text-xs text-muted-foreground">{rfq.buyerCompany}</span>
                  )}
                  <ArrowRight size={14} className="text-muted-foreground" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
