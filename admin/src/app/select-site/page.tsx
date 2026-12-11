"use client";

import { useRouter } from "next/navigation";
import { Loader2, TrendingUp } from "lucide-react";
import { useState } from "react";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteSelectorCards } from "@/components/site/site-selector-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { showSuccess } from "@/lib/toast";

function SelectSiteContent() {
  const { sites, user, logout } = useAuth();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [openingSales, setOpeningSales] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logout();
      showSuccess("Signed out successfully.", { id: "admin.auth.logout.success" });
      router.replace("/login");
      // Leave isSigningOut true — navigation unmounts this component.
    } catch {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
              SkinDx Bioc Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Select a website
            </h1>
            {user ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Signed in as <span className="font-medium text-foreground">{user.email}</span>
              </p>
            ) : null}
          </div>
          <Button variant="outline" className="w-full py-5 border border-border sm:w-auto" disabled={isSigningOut} onClick={() => void handleSignOut()}>
            {isSigningOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>

        <SiteSelectorCards sites={sites} />

        {sites.length > 0 ? (
          <Card className="border-0 shadow-(--shadow-card) ring-1 ring-border/60">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-5 text-primary" />
                  <CardTitle className="text-lg">Sales &amp; Analytics Hub</CardTitle>
                  <Badge variant="secondary">IN + COM</Badge>
                </div>
                <CardDescription>
                  View unified orders, payment status, users, vendor orders, and enquiries across both IN and COM websites.
                </CardDescription>
              </div>
              <CardContent className="p-0">
                <Button
                  size="lg"
                  className="w-full px-6 py-5 text-base sm:w-auto"
                  disabled={openingSales}
                  onClick={() => {
                    setOpeningSales(true);
                    router.push("/sales/dashboard");
                  }}
                >
                  {openingSales ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Opening Sales…
                    </>
                  ) : (
                    <>
                      <TrendingUp className="size-4" />
                      Sales
                    </>
                  )}
                </Button>
              </CardContent>
            </CardHeader>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

export default function SelectSitePage() {
  return (
    <RequireAuth>
      <SelectSiteContent />
    </RequireAuth>
  );
}
