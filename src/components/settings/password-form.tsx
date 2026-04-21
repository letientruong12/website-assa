"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export type PasswordFormLabels = {
  labelNew: string;
  submit: string;
  saving: string;
  errMin: string;
  success: string;
};

export function PasswordForm({ labels }: { labels: PasswordFormLabels }) {
  const [next, setNext] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < 6) {
      toast.error(labels.errMin);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: next });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(labels.success);
    setNext("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="newpw">{labels.labelNew}</Label>
        <Input
          id="newpw"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? labels.saving : labels.submit}
      </Button>
    </form>
  );
}
