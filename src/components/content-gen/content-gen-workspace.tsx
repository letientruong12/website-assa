"use client";

import { useMemo, useState } from "react";
import { PROMPT_TEMPLATES } from "@/lib/prompt-templates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Loader2,
  Download,
  FileDown,
  FileText,
  Video,
  Mail,
  Sparkles,
  Copy,
  Check,
  ChevronRight,
  Wand2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import { cn } from "@/lib/utils";

const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  FileText,
  Video,
  Mail,
};

function stripHtml(html: string) {
  if (typeof window === "undefined") return html.replace(/<[^>]+>/g, " ");
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.innerText || d.textContent || "";
}

export type ContentGenWorkspaceLabels = {
  libraryDesc: string;
  selectPlaceholder: string;
  generate: string;
  generating: string;
  resultTitle: string;
  resultDesc: string;
  word: string;
  pdf: string;
  outputPlaceholder: string;
  toastUpgrade: string;
  toastSuccess: string;
  toastError: string;
  toastFillRequired: string;
  step1: string;
  step2: string;
  step3: string;
  sectionPick: string;
  sectionForm: string;
  sectionResult: string;
  resultEmptyTitle: string;
  resultEmptyBody: string;
  copy: string;
  copied: string;
  tabEdit: string;
  tabPreview: string;
};

export function ContentGenWorkspace({ labels }: { labels: ContentGenWorkspaceLabels }) {
  const [slug, setSlug] = useState(PROMPT_TEMPLATES[0]?.slug ?? "");
  const template = useMemo(() => PROMPT_TEMPLATES.find((p) => p.slug === slug), [slug]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const setField = (name: string, v: string) => setValues((s) => ({ ...s, [name]: v }));

  async function copyOutput() {
    if (!output.trim()) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      toast.success(labels.copied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(labels.toastError);
    }
  }

  async function generate() {
    if (!template) return;
    const missing = template.fields.filter((f) => f.required && !values[f.name]?.trim());
    if (missing.length) {
      toast.error(labels.toastFillRequired);
      return;
    }
    setLoading(true);
    const res = await fetch("/api/ai/content-generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, inputs: values }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      if (res.status === 402) toast.error(labels.toastUpgrade);
      else toast.error((j.message as string) || (j.error as string) || labels.toastError);
      return;
    }
    const j = await res.json();
    setOutput(j.html);
    toast.success(labels.toastSuccess);
  }

  async function exportDocx() {
    const plain = stripHtml(output);
    const doc = new Document({
      sections: [
        {
          children: plain.split("\n").map((line) => new Paragraph({ children: [new TextRun(line)] })),
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, "content.docx");
  }

  function exportPdf() {
    const plain = stripHtml(output);
    const pdf = new jsPDF();
    const lines = pdf.splitTextToSize(plain, 180);
    pdf.text(lines, 14, 20);
    pdf.save("content.pdf");
  }

  const steps = [
    { n: 1, label: labels.step1 },
    { n: 2, label: labels.step2 },
    { n: 3, label: labels.step3 },
  ];

  return (
    <div className="space-y-6">
      {/* Step strip — scannable on mobile */}
      <div
        className="flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border/80 bg-muted/30 px-3 py-3 sm:justify-between sm:px-4"
        aria-label="Steps"
      >
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold text-primary shadow-sm ring-1 ring-border">
                {s.n}
              </span>
              <span className="hidden text-sm font-medium text-foreground sm:inline">{s.label}</span>
            </div>
            {i < steps.length - 1 ? (
              <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 hidden sm:block" aria-hidden />
            ) : null}
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground sm:hidden">
        {labels.step1} → {labels.step2} → {labels.step3}
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_1fr] lg:items-start lg:gap-8">
        {/* Left: pick + form */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{labels.sectionPick}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{labels.libraryDesc}</p>
            <div className="mt-4 flex flex-col gap-2">
              {PROMPT_TEMPLATES.map((tmpl) => {
                const Icon = TEMPLATE_ICONS[tmpl.icon] ?? FileText;
                const selected = slug === tmpl.slug;
                return (
                  <button
                    type="button"
                    key={tmpl.slug}
                    onClick={() => setSlug(tmpl.slug)}
                    className={cn(
                      "flex gap-3 rounded-xl border p-3.5 text-left transition outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-primary/[0.06] shadow-sm ring-1 ring-primary/25"
                        : "border-border/90 bg-card hover:border-primary/35 hover:bg-muted/40",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-xl",
                        selected ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="font-semibold leading-snug text-foreground">{tmpl.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tmpl.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <Card className="overflow-hidden border-border/80 shadow-sm ring-1 ring-border/40">
            <CardHeader className="border-b border-border/60 bg-muted/20 pb-4">
              <CardTitle className="text-lg">{labels.sectionForm}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {template?.description ? (
                <Hint variant="success" className="py-2.5 text-sm">
                  {template.description}
                </Hint>
              ) : null}
              {template?.fields.map((f) => (
                <div key={f.name} className="space-y-2">
                  <Label className="text-foreground">
                    {f.label}
                    {f.required ? <span className="text-destructive"> *</span> : null}
                  </Label>
                  {f.type === "text" && (
                    <Input
                      placeholder={f.placeholder}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setField(f.name, e.target.value)}
                      className="h-11"
                    />
                  )}
                  {f.type === "textarea" && (
                    <Textarea
                      placeholder={f.placeholder}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setField(f.name, e.target.value)}
                      className="min-h-[100px] resize-y"
                    />
                  )}
                  {f.type === "select" && f.options && (
                    <Select value={values[f.name] ?? ""} onValueChange={(v) => setField(f.name, v ?? "")}>
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder={labels.selectPlaceholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {f.options.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              ))}

              <Button
                className="mt-2 h-12 w-full gap-2 text-base font-semibold shadow-md shadow-primary/10"
                size="lg"
                disabled={loading}
                onClick={() => void generate()}
              >
                {loading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <Sparkles className="size-5" />
                )}
                {loading ? labels.generating : labels.generate}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: result */}
        <Card className="flex min-h-[min(520px,70vh)] flex-col overflow-hidden border-border/80 shadow-sm ring-1 ring-border/40 lg:min-h-[560px]">
          <CardHeader className="flex flex-col gap-4 border-b border-border/60 bg-muted/15 sm:flex-row sm:items-start sm:justify-between sm:space-y-0">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{labels.sectionResult}</p>
              <CardTitle className="text-xl">{labels.resultTitle}</CardTitle>
              <CardDescription className="text-sm">{labels.resultDesc}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="gap-1.5"
                disabled={!output.trim()}
                onClick={() => void copyOutput()}
              >
                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
                {labels.copy}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => void exportDocx()} disabled={!output.trim()} className="gap-1">
                <FileDown className="size-4" />
                {labels.word}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => exportPdf()} disabled={!output.trim()} className="gap-1">
                <Download className="size-4" />
                {labels.pdf}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col p-0">
            {!output.trim() ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-amber-500/15 text-primary">
                  <Wand2 className="size-8" />
                </div>
                <div className="max-w-sm space-y-2">
                  <p className="font-heading text-lg font-semibold text-foreground">{labels.resultEmptyTitle}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{labels.resultEmptyBody}</p>
                </div>
              </div>
            ) : (
              <Tabs defaultValue="edit" className="flex flex-1 flex-col">
                <div className="border-b border-border/60 px-4 pt-2">
                  <TabsList className="h-9 w-full justify-start bg-transparent p-0">
                    <TabsTrigger value="edit" className="rounded-none border-b-2 border-transparent px-3 pb-2 pt-1 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                      {labels.tabEdit}
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="rounded-none border-b-2 border-transparent px-3 pb-2 pt-1 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                      {labels.tabPreview}
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="edit" className="mt-0 flex-1 p-4 data-[state=inactive]:hidden">
                  <Textarea
                    className="min-h-[min(420px,calc(70vh-12rem))] w-full resize-y rounded-lg border-border/80 font-mono text-sm leading-relaxed"
                    value={output}
                    onChange={(e) => setOutput(e.target.value)}
                    placeholder={labels.outputPlaceholder}
                  />
                </TabsContent>
                <TabsContent value="preview" className="mt-0 flex-1 p-4 data-[state=inactive]:hidden">
                  <div
                    className="content-preview min-h-[min(420px,calc(70vh-12rem))] overflow-auto rounded-lg border border-border/60 bg-background p-5 text-sm leading-relaxed [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_li]:my-0.5 [&_p]:mb-3 [&_strong]:font-semibold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: output }}
                  />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
