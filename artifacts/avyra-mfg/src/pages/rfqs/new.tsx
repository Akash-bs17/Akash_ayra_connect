import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateRfq, getListMyRfqsQueryKey, getListRfqsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload } from "lucide-react";
import { Link } from "wouter";

const PROCESSES = ["CNC Machining", "Sheet Metal", "3D Printing", "Injection Molding", "Casting", "Forging", "Welding", "Laser Cutting"];
const MATERIALS = ["Aluminium", "Steel", "Stainless Steel", "Titanium", "Brass", "Copper", "Carbon Steel", "Cast Iron", "ABS/PLA", "Polypropylene"];
const TOLERANCES = ["±0.01mm", "±0.02mm", "±0.05mm", "±0.1mm", "±0.2mm", "±0.5mm", "±1mm", "Standard"];
const SURFACE_FINISHES = ["As machined", "Anodized", "Powder Coated", "Painted", "Polished", "Brushed", "Galvanized", "Passivated"];

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().optional(),
  process: z.string().min(1, "Select a manufacturing process"),
  material: z.string().min(1, "Select a material"),
  quantity: z.coerce.number().int().positive("Quantity must be a positive number"),
  deadline: z.string().min(1, "Specify a deadline"),
  tolerances: z.string().optional(),
  surfaceFinish: z.string().optional(),
  budget: z.coerce.number().positive().optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export default function NewRfq() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createRfq = useCreateRfq();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      process: "",
      material: "",
      quantity: 1,
      deadline: "",
      tolerances: "",
      surfaceFinish: "",
      budget: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    createRfq.mutate(
      { data: { ...values, budget: values.budget || undefined } as any },
      {
        onSuccess: (rfq) => {
          queryClient.invalidateQueries({ queryKey: getListMyRfqsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRfqsQueryKey() });
          toast({ title: "RFQ posted successfully" });
          setLocation(`/rfqs/${rfq.id}`);
        },
        onError: () => {
          toast({ title: "Failed to post RFQ", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/rfqs">
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Post a New RFQ</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Receive competitive quotes from verified manufacturers</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="p-6 rounded-xl border border-border bg-card space-y-5">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Part Details</h2>

            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. CNC Machined Aluminium Bracket for Engine Mount" data-testid="input-title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe the part, application, and any special requirements..." rows={3} data-testid="input-description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="process" render={({ field }) => (
                <FormItem>
                  <FormLabel>Manufacturing Process</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-process">
                        <SelectValue placeholder="Select process" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PROCESSES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="material" render={({ field }) => (
                <FormItem>
                  <FormLabel>Material</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-material">
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MATERIALS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="tolerances" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tolerances <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-tolerances">
                        <SelectValue placeholder="Select tolerance" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TOLERANCES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="surfaceFinish" render={({ field }) => (
                <FormItem>
                  <FormLabel>Surface Finish <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-surface-finish">
                        <SelectValue placeholder="Select finish" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SURFACE_FINISHES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </div>

          <div className="p-6 rounded-xl border border-border bg-card space-y-5">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Order Details</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <FormField control={form.control} name="quantity" render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} placeholder="100" data-testid="input-quantity" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="deadline" render={({ field }) => (
                <FormItem>
                  <FormLabel>Required By</FormLabel>
                  <FormControl>
                    <Input type="date" data-testid="input-deadline" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="budget" render={({ field }) => (
                <FormItem>
                  <FormLabel>Budget (₹) <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <FormControl>
                    <Input type="number" min={0} placeholder="50000" data-testid="input-budget" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" className="gap-2" disabled={createRfq.isPending} data-testid="button-submit">
              {createRfq.isPending ? "Posting..." : "Post RFQ"}
            </Button>
            <Link href="/rfqs">
              <Button type="button" variant="ghost" data-testid="button-cancel">Cancel</Button>
            </Link>
          </div>
        </form>
      </Form>
    </div>
  );
}
