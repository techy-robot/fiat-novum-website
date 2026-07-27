"use client";

import * as React from "react";
import Plasmic_404 from "@/components/plasmic/fiat_novum/Plasmic_404";

export function Client_404(props: React.ComponentProps<typeof Plasmic_404>) {
  return <Plasmic_404 {...props} />;
}

export default function NotFound() {
  return <Client_404 />;
}
