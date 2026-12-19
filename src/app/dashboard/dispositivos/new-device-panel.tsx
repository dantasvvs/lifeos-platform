"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeviceForm } from "./device-form";
import { createDevice } from "./actions";

export function NewDevicePanel({ userId, parents, startOpen = false }: { userId: string; parents: Array<{ id: string; name: string }>; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  if (!open) {
    return <Button variant="primary" onClick={() => setOpen(true)}><Plus className="size-4" /> Cadastrar equipamento</Button>;
  }
  return (
    <div className="mb-10 w-full animate-fade-in rounded-md border border-ink-700 bg-ink-900 p-5 sm:p-6">
      <h2 className="mb-5 text-[15px] font-semibold">Novo equipamento</h2>
      <DeviceForm action={createDevice} userId={userId} parents={parents} onCancel={() => setOpen(false)} />
    </div>
  );
}
