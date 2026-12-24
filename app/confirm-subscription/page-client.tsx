"use client";

import * as React from "react";
import {
  PlasmicConfirmSubscription,
  DefaultConfirmSubscriptionProps
} from "../../components/plasmic/fiat_novum/PlasmicConfirmSubscription"; // plasmic-import: riYauXw9JJ3G/render

export function ClientConfirmSubscription(
  props: DefaultConfirmSubscriptionProps
) {
  return <PlasmicConfirmSubscription {...props} />;
}
