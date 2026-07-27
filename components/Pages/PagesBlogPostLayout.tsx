"use client";

import * as React from "react";
import {
  PlasmicPagesBlogPostLayout,
  DefaultPagesBlogPostLayoutProps
} from "../plasmic/fiat_novum/PlasmicPagesBlogPostLayout";
import { HTMLElementRefOf } from "@plasmicapp/react-web";

export interface PagesBlogPostLayoutProps extends DefaultPagesBlogPostLayoutProps {
  coverAlignment?: string;
}

function PagesBlogPostLayout_(
  props: PagesBlogPostLayoutProps,
  ref: HTMLElementRefOf<"div">
) {
  const { coverAlignment, ...rest } = props;

  return (
    <PlasmicPagesBlogPostLayout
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

const PagesBlogPostLayout = React.forwardRef(PagesBlogPostLayout_);
export default PagesBlogPostLayout;