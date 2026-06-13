import { useRoute, Link } from "wouter";
import { useGetManufacturer, getGetManufacturerQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Star, Building2, MapPin, CheckCircle2, Package, Users, Calendar } from "lucide-react";

export default function ManufacturerDetail() {
  const [, params] = useRoute("/manufacturers/:id");
  const id = parseInt(params?.id ?? "0");

  const { data: manufacturer, isLoading } = useGetManufacturer(id, {
    query: { enabled: !!id, queryKey: getGetManufacturerQueryKey(id) },
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/manufacturers">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold text-muted-foreground">Back to Manufacturers</h1>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      ) : manufacturer ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="p-6 rounded-xl border border-border bg-card">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
                {manufacturer.companyName[0]}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold" data-testid="heading-manufacturer">{manufacturer.companyName}</h2>
                  {manufacturer.verified && (
                    <Badge className="bg-blue-500/10 text-blue-600 border-blue-200 gap-1 text-xs">
                      <CheckCircle2 size={11} /> Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                  <MapPin size={13} /> {manufacturer.city}, {manufacturer.state}
                </div>
                {manufacturer.rating && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-sm">{manufacturer.rating.toFixed(1)}</span>
                    <span className="text-sm text-muted-foreground">· {manufacturer.completedOrders} completed orders</span>
                  </div>
                )}
              </div>
            </div>

            {manufacturer.description && (
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">{manufacturer.description}</p>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {manufacturer.employees && (
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1"><Users size={12} /> Employees</div>
                  <p className="font-semibold">{manufacturer.employees}+</p>
                </div>
              )}
              {manufacturer.yearFounded && (
                <div className="bg-muted/40 rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1"><Calendar size={12} /> Established</div>
                  <p className="font-semibold">{manufacturer.yearFounded}</p>
                </div>
              )}
              <div className="bg-muted/40 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1"><Building2 size={12} /> Orders</div>
                <p className="font-semibold">{manufacturer.completedOrders}</p>
              </div>
            </div>
          </div>

          {/* Capabilities */}
          {manufacturer.processes.length > 0 && (
            <div className="p-6 rounded-xl border border-border bg-card">
              <h3 className="font-semibold mb-4">Manufacturing Processes</h3>
              <div className="flex flex-wrap gap-2">
                {manufacturer.processes.map((p: string) => (
                  <span key={p} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-medium">
                    <Package size={13} /> {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {manufacturer.materials.length > 0 && (
            <div className="p-6 rounded-xl border border-border bg-card">
              <h3 className="font-semibold mb-4">Materials</h3>
              <div className="flex flex-wrap gap-2">
                {manufacturer.materials.map((m: string) => (
                  <Badge key={m} variant="outline">{m}</Badge>
                ))}
              </div>
            </div>
          )}

          {manufacturer.certifications.length > 0 && (
            <div className="p-6 rounded-xl border border-border bg-card">
              <h3 className="font-semibold mb-4">Certifications</h3>
              <div className="flex flex-wrap gap-2">
                {manufacturer.certifications.map((c: string) => (
                  <Badge key={c} className="bg-green-500/10 text-green-600 border-green-200">{c}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">Manufacturer not found.</div>
      )}
    </div>
  );
}
