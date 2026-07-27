"use client";

import * as React from "react";
import {
  PlasmicPagesProjectPostLayout,
  DefaultPagesProjectPostLayoutProps
} from "../plasmic/fiat_novum/PlasmicPagesProjectPostLayout";
import { HTMLElementRefOf } from "@plasmicapp/react-web";

export interface PagesProjectPostLayoutProps
  extends DefaultPagesProjectPostLayoutProps {
  coverAlignment?: string;
}

function PagesProjectPostLayout_(
  props: PagesProjectPostLayoutProps,
  ref: HTMLElementRefOf<"div">
) {
  const { coverAlignment, ...rest } = props;

  return (
    <PlasmicPagesProjectPostLayout
      root={{ ref }}
      img={{
        className: 'plasmic-cover-align-img',
        style: coverAlignment ? {
          '--cover-alignment': coverAlignment,
        } as React.CSSProperties : undefined
      }}
      {...rest}
    />
  );
}

const PagesProjectPostLayout = React.forwardRef(PagesProjectPostLayout_);
export default PagesProjectPostLayout;

