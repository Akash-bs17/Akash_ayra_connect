import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Factory,
  ArrowRight,
  Shield,
  Clock,
  TrendingUp,
  CheckCircle,
  Star,
  Users,
  Package,
  Zap,
} from "lucide-react";

const PROCESSES = [
  { name: "CNC Machining", desc: "Precision turned & milled parts" },
  { name: "Sheet Metal", desc: "Laser cut, bent & fabricated" },
  { name: "3D Printing", desc: "FDM, SLA & SLS prototypes" },
  { name: "Injection Molding", desc: "High-volume plastic parts" },
  { name: "Casting", desc: "Sand, die & investment casting" },
  { name: "Forging", desc: "High-strength structural parts" },
  { name: "Welding", desc: "MIG, TIG & structural weld" },
  { name: "Laser Cutting", desc: "Flat & tube laser cutting" },
];

const STATS = [
  { value: "1,200+", label: "Verified Manufacturers", icon: <Factory size={20} /> },
  { value: "48 hrs", label: "Average Quote Time", icon: <Clock size={20} /> },
  { value: "₹0", label: "Platform Fee for Buyers", icon: <Shield size={20} /> },
  { value: "98%", label: "On-Time Delivery Rate", icon: <TrendingUp size={20} /> },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload Your RFQ",
    desc: "Describe your part — process, material, quantity, and deadline. Attach drawings or CAD files.",
  },
  {
    step: "02",
    title: "Receive Competitive Quotes",
    desc: "Verified Indian manufacturers review your RFQ and submit detailed bids within 48 hours.",
  },
  {
    step: "03",
    title: "Compare & Award",
    desc: "Review quotes side by side — price, lead time, and manufacturer rating. Award with one click.",
  },
];

const TESTIMONIALS = [
  {
    quote: "We reduced our sourcing time from 3 weeks to 3 days. The quality of bids from Pune manufacturers was outstanding.",
    author: "Ramesh Iyer",
    title: "VP Procurement, Bharat Forge Tier-2 Supplier",
    rating: 5,
  },
  {
    quote: "As a small CNC shop in Coimbatore, Avyra has connected us with buyers we could never reach before. Our order book is full.",
    author: "Muthu Krishnan",
    title: "Managing Director, MK Precision Parts",
    rating: 5,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Factory size={22} className="text-primary" />
            <span className="font-bold text-lg tracking-tight">Avyra Mfg</span>
            <Badge variant="secondary" className="text-xs hidden sm:inline-flex">India</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" data-testid="link-login">Sign in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" data-testid="link-register">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-36">
          <div className="max-w-3xl">
            <Badge className="mb-6 text-xs font-medium" data-testid="badge-hero">
              India's Manufacturing Marketplace
            </Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Source Custom Parts from{" "}
              <span className="text-primary">Verified Indian</span>{" "}
              Manufacturers
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl">
              Submit your RFQ once. Get competitive quotes from 1,200+ ISO-certified manufacturers
              across Pune, Ahmedabad, Ludhiana, and beyond — in 48 hours.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="gap-2 text-base" data-testid="button-cta-buyer">
                  Post a Free RFQ <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="gap-2 text-base" data-testid="button-cta-manufacturer">
                  Join as Manufacturer <Factory size={18} />
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground flex items-center gap-2">
              <CheckCircle size={14} className="text-green-500" />
              No platform fee for buyers. Free to post RFQs.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className="flex justify-center mb-2 text-primary">{stat.icon}</div>
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How Avyra Works</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            From requirement to awarded order in three steps — faster than any traditional RFQ process.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((step) => (
            <div
              key={step.step}
              className="relative p-8 rounded-2xl border border-border bg-card hover:border-primary/40 transition-colors"
              data-testid={`step-${step.step}`}
            >
              <div className="text-5xl font-black text-primary/15 mb-4">{step.step}</div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Processes */}
      <section className="bg-muted/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Manufacturing Processes</h2>
            <p className="text-muted-foreground text-lg">
              Access all major manufacturing capabilities under one platform.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PROCESSES.map((p) => (
              <div
                key={p.name}
                className="p-5 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all cursor-default"
                data-testid={`process-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Package size={16} className="text-primary" />
                  <span className="font-semibold text-sm">{p.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Trusted by Industry</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {TESTIMONIALS.map((t) => (
            <div key={t.author} className="p-8 rounded-2xl border border-border bg-card">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-foreground/90 leading-relaxed mb-6 text-base italic">"{t.quote}"</p>
              <div>
                <div className="font-semibold text-sm">{t.author}</div>
                <div className="text-muted-foreground text-xs">{t.title}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <Zap size={40} className="mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Ready to streamline your sourcing?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-10 max-w-xl mx-auto">
            Join hundreds of engineering teams that trust Avyra Mfg for their custom part requirements.
          </p>
          <Link href="/register">
            <Button
              size="lg"
              variant="secondary"
              className="gap-2 text-base"
              data-testid="button-cta-final"
            >
              Start for Free <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Factory size={18} className="text-primary" />
            <span className="font-bold">Avyra Mfg</span>
            <span className="text-muted-foreground text-sm">— Made in India for Indian Manufacturers</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Users size={14} />
            <span>1,200+ manufacturers. 48-hour quotes.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
