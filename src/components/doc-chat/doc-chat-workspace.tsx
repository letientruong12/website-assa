"use client";

import { useCallback, useState } from "react";
import type { DocumentRow } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

export type DocChatWorkspaceLabels = {
  docTitle: string;
  upload: string;
  noFile: string;
  summary5: string;
  paymentTerms: string;
  emptyChat: string;
  placeholder: string;
  send: string;
  toastUploadOk: string;
  toastUploadFail: string;
  toastQuota: string;
  toastUpgrade: string;
  toastError: string;
};

type Msg = { role: "user" | "assistant"; content: string };

export function DocChatWorkspace({
  initialDocs,
  labels,
}: {
  initialDocs: DocumentRow[];
  labels: DocChatWorkspaceLabels;
}) {
  const [docs, setDocs] = useState(initialDocs);
  const [selectedId, setSelectedId] = useState<string | null>(initialDocs[0]?.id ?? null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const selected = docs.find((d) => d.id === selectedId);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/files/upload", { method: "POST", body: fd });
    setUploading(false);
    e.target.value = "";
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      if (res.status === 402) {
        toast.error(labels.toastQuota);
        return;
      }
      toast.error((j.error as string) ?? labels.toastUploadFail);
      return;
    }
    const j = await res.json();
    toast.success(labels.toastUploadOk);
    setDocs((d) => [
      {
        id: j.id,
        user_id: "",
        storage_path: "",
        filename: j.filename,
        mime_type: "",
        extracted_text: null,
        created_at: new Date().toISOString(),
      },
      ...d,
    ]);
    setSelectedId(j.id);
    setChatId(null);
    setMessages([]);
  };

  const send = async () => {
    if (!selectedId || !input.trim()) return;
    setLoading(true);
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    const res = await fetch("/api/ai/chat-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId: selectedId, message: userMsg, chatId }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      if (res.status === 402) toast.error(labels.toastUpgrade);
      else toast.error((j.message as string) || (j.error as string) || labels.toastError);
      return;
    }
    const j = await res.json();
    setChatId(j.chatId);
    setMessages((m) => [...m, { role: "assistant", content: j.reply }]);
  };

  const quick = useCallback(
    async (preset: string) => {
      if (!selectedId) return;
      setLoading(true);
      const res = await fetch("/api/ai/extract-summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: selectedId, preset }),
      });
      setLoading(false);
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        if (res.status === 402) toast.error(labels.toastUpgrade);
        else toast.error((j.message as string) || (j.error as string) || labels.toastError);
        return;
      }
      const j = await res.json();
      setChatId(null);
      setMessages([{ role: "assistant", content: j.text }]);
    },
    [selectedId, labels.toastUpgrade, labels.toastError],
  );

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-4 h-[calc(100vh-8rem)] min-h-[480px]">
      <Card className="flex flex-col overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{labels.docTitle}</CardTitle>
          <label className="cursor-pointer block">
            <input type="file" className="sr-only" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.md,image/*" onChange={onUpload} />
            <Button variant="outline" size="sm" className="w-full pointer-events-none" disabled={uploading} type="button">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              <span className="ml-2">{labels.upload}</span>
            </Button>
          </label>
        </CardHeader>
        <CardContent className="flex-1 p-2 pt-0 overflow-hidden">
          <ScrollArea className="h-[320px] lg:h-full pr-2">
            <ul className="space-y-1 text-sm">
              {docs.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(d.id);
                      setChatId(null);
                      setMessages([]);
                    }}
                    className={`w-full text-left rounded-md px-2 py-1.5 truncate hover:bg-muted ${selectedId === d.id ? "bg-muted font-medium" : ""}`}
                  >
                    {d.filename}
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="flex flex-col min-h-0">
        <CardHeader className="pb-2 flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base truncate">{selected?.filename ?? labels.noFile}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={!selectedId || loading} onClick={() => quick("summary5")}>
              {labels.summary5}
            </Button>
            <Button size="sm" variant="secondary" disabled={!selectedId || loading} onClick={() => quick("paymentTerms")}>
              {labels.paymentTerms}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-3 min-h-0">
          <ScrollArea className="flex-1 border rounded-md p-3 bg-muted/20">
            <div className="space-y-3 text-sm">
              {messages.length === 0 && (
                <Hint variant="info" className="text-sm">
                  {labels.emptyChat}
                </Hint>
              )}
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-lg p-2 whitespace-pre-wrap ${m.role === "user" ? "bg-primary/10 ml-8" : "bg-card mr-8 border"}`}
                >
                  {m.content}
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="flex gap-2">
            <Textarea
              placeholder={labels.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <Button className="self-end" disabled={loading || !selectedId} onClick={() => void send()}>
              {loading ? <Loader2 className="animate-spin" /> : labels.send}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
