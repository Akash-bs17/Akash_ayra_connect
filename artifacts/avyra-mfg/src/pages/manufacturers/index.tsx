import { useState } from "react";
import { Link } from "wouter";
import { useListManufacturers } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, Star, Building2, MapPin, CheckCircle2, Package } from "lucide-react";

const PROCESSES = ["CNC Machining", "Sheet Metal", "3D Printing", "Injection Molding", "Casting", "Forging", "Welding", "Laser Cutting"];
const CITIES = ["Pune", "Mumbai", "Ahmedabad", "Ludhiana", "Chennai", "Bangalore", "Delhi", "Coimbatore"];

export default function ManufacturerList() {
  const [search, setSearch] = useState("");
  const [process, setProcess] = useState("all");

  const { data: manufacturers, isLoading } = useListManufacturers({
    process: process !== "all" ? process : undefined,
  });

  const filtered = manufacturers?.filter((m) => {
    if (!search) return true;
    return (
      m.companyName.toLowerCase().includes(search.toLowerCase()) ||
      m.city.toLowerCase().includes(search.toLowerCase()) ||
      m.state.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" data-testid="heading-manufacturers">Verified Manufacturers</h1>
        <p className="text-muted-foreground text-sm mt-1">Browse ISO-certified manufacturers across India</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, city, or state..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <Select value={process} onValueChange={setProcess}>
          <SelectTrigger className="w-full sm:w-56" data-testid="select-process">
            <SelectValue placeholder="Filter by process" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Processes</SelectItem>
            {PROCESSES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : filtered?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <Building2 size={36} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No manufacturers found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered?.map((m) => (
            <Link key={m.id} href={`/manufacturers/${m.id}`}>
              <div
                className="p-5 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer h-full"
                data-testid={`card-manufacturer-${m.id}`}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                    {m.companyName[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-semibold text-sm leading-snug">{m.companyName}</h3>
                      {m.verified && <CheckCircle2 size={13} className="text-blue-500 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                      <MapPin size={11} /> {m.city}, {m.state}
                    </div>
                  </div>
                </div>

                {m.rating && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-sm">{m.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">· {m.completedOrders} orders</span>
                  </div>
                )}

                {m.processes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {m.processes.slice(0, 3).map((p: string) => (
                      <span key={p} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">
                        <Package size={10} /> {p}
                      </span>
                    ))}
                    {m.processes.length > 3 && (
                      <span className="px-2 py-0.5 rounded-md bg-muted text-xs text-muted-foreground">
                        +{m.processes.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {m.certifications.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {m.certifications.map((c: string) => (
                      <Badge key={c} variant="outline" className="text-xs px-1.5 py-0">{c}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
