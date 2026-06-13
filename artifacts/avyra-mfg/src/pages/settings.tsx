import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { User, Building2, Phone, Mail, Shield } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" data-testid="heading-settings">Account Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Your profile and account details</p>
      </div>

      <div className="space-y-5">
        <div className="p-6 rounded-xl border border-border bg-card">
          <h2 className="font-semibold mb-5 flex items-center gap-2"><User size={16} /> Profile</h2>
          <div className="space-y-4">
            {[
              { label: "Full Name", value: user?.name, icon: <User size={14} /> },
              { label: "Email", value: user?.email, icon: <Mail size={14} /> },
              { label: "Company", value: user?.company ?? "Not set", icon: <Building2 size={14} /> },
              { label: "Phone", value: user?.phone ?? "Not set", icon: <Phone size={14} /> },
            ].map(({ label, value, icon }) => (
              <div key={label} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  {icon} {label}
                </div>
                <span className="text-sm font-medium" data-testid={`value-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-card">
          <h2 className="font-semibold mb-5 flex items-center gap-2"><Shield size={16} /> Account</h2>
          <div className="flex items-center justify-between py-3">
            <div className="text-sm text-muted-foreground">Role</div>
            <Badge variant="secondary" className="capitalize" data-testid="value-role">{user?.role}</Badge>
          </div>
          <div className="flex items-center justify-between py-3 border-t border-border">
            <div className="text-sm text-muted-foreground">Member since</div>
            <span className="text-sm font-medium" data-testid="value-joined">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
