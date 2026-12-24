"use client";

import * as React from "react";
import { PlasmicProjects } from "../../components/plasmic/fiat_novum/PlasmicProjects";

export function ClientProjects(props: React.ComponentProps<typeof PlasmicProjects>) {
  return <PlasmicProjects {...props} />;
}

export default ClientProjects;
