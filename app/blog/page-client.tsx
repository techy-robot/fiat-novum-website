"use client";

import * as React from "react";
import { PlasmicBlog } from "../../components/plasmic/fiat_novum/PlasmicBlog";

export function ClientBlog(props: React.ComponentProps<typeof PlasmicBlog>) {
  return <PlasmicBlog {...props} />;
}

export default ClientBlog;
