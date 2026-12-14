"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RetryButton() {
  return (
    <Button onClick={() => location.reload()} className="mt-8 h-12 rounded-full px-6">
      <RotateCw /> 다시 시도
    </Button>
  );
}
