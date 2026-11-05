"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function RangeTabs({ value }: { value: "7d" | "30d" }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function onChange(next: string) {
    const sp = new URLSearchParams(params.toString());
    sp.set("range", next);
    router.replace(`${pathname}?${sp.toString()}`);
  }

  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList variant="pill" aria-label="Rango de fechas">
        <TabsTrigger value="7d">7 días</TabsTrigger>
        <TabsTrigger value="30d">30 días</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
