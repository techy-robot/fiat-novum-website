---
name: register-component
description: Guidelines and quick reference for registering React components with Plasmic Studio and Keystatic CMS in this project. Use when asked to register, expose, or add custom components to Plasmic or Keystatic.
---

# Register Component Skill (Plasmic & Keystatic)

Use this workflow to register React components with Plasmic Studio and Keystatic CMS efficiently.

## Workflow Checklist

### 1. Plasmic Studio (`plasmic-init.ts`)
Add registration block to `plasmic-init.ts`:
```ts
import ComponentName from "@/components/UI/ComponentName";

PLASMIC.registerComponent(ComponentName, {
  name: "ComponentName",
  displayName: "Component Name",
  description: "Brief description of component purpose.",
  section: "UI", // or "Content", "Commerce", "Star Game"
  importPath: "@/components/UI/ComponentName",
  isDefaultExport: true,
  props: {
    propName: {
      type: "string", // "string" | "number" | "boolean" | "choice" | "slot"
      displayName: "Prop Name",
      defaultValue: "default",
    },
  },
  styleSections: true,
});
```

### 2. Keystatic CMS (`keystatic.config.ts`)
Add schema definition to `componentBlocks` in `keystatic.config.ts`:
```ts
import { wrapper, inline, block } from '@keystatic/core/content-components';

const componentBlocks = {
  // Use inline() for inline items, block() for block elements, wrapper() for components wrapping children
  ComponentName: inline({
    label: 'Component Name',
    schema: {
      propName: fields.text({ label: 'Prop Label', defaultValue: '' }),
    },
  }),
  componentName: inline({
    label: 'Component Name (Inline)',
    schema: { /* same schema */ },
  }),
};
```

### 3. MDX Remote Mapping (`components/ContentComponents/mdxComponents.tsx`)
Export the component in `mdxComponents`:
```ts
import ComponentName from '@/components/UI/ComponentName';

export const mdxComponents = {
  ComponentName,
  componentName: ComponentName,
};
```

### 4. Verification
Run validation commands to verify syntax and build integrity:
```bash
npm run lint
npm run build
```
