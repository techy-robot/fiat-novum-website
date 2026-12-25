import { initPlasmicLoader } from "@plasmicapp/loader-nextjs";

import ResetStarGameButton from "@/components/Stars/ResetStarGameButton";
import StarGlowSurface from "@/components/Stars/StarGlowSurface";
import StarLink from "@/components/Stars/StarLink";
import StarOfBethlehem from "@/components/Stars/StarOfBethlehem";
import TwinklingStar from "@/components/Stars/TwinklingStar";
import Breadcrumbs from "@/components/UI/Breadcrumbs";
import Icon from "@/components/UI/Icon";
import Callout from "@/components/ContentComponents/Callout";
import NewsletterSubscribe from "@/components/ContentComponents/NewsletterSubscribe";
import { KofiCallout } from "@/components/Kofi/KofiCallout";
import { KofiOverlay } from "@/components/Kofi/KofiOverlay";

export const PLASMIC = initPlasmicLoader({
  projects: [
    {
      id: "77YCnrwhevb2XmBSeMeRKC",
      token: "vbQyou03NYKoUJYS5XQuqHd1f0lvaFhEPqfaaHmK31dT23rx3SxsFVupkacMBjTpM3WPzbm42ZdACSUug",
    },
  ],
  platformOptions: {
    nextjs: {
      appDir: true,
    }
  },

  preview: process.env.NODE_ENV === "development" || process.env.PLASMIC_PREVIEW === "true",
});

const STAR_GAME_SECTION = "Star Game";

PLASMIC.registerComponent(StarGlowSurface, {
  name: "StarGlowSurface",
  displayName: "Star Glow Surface",
  description: "A glow-enabled surface for building the star-field layout.",
  section: STAR_GAME_SECTION,
  importPath: "@/components/Stars/StarGlowSurface",
  isDefaultExport: true,
  props: {
    children: { type: "slot", displayName: "Content" },
    completionMessage: {
      type: "slot",
      displayName: "Completion Message",
      description: "Message/Content to display once all seed stars are collected."
    },
  },
  styleSections: true,
});

PLASMIC.registerComponent(TwinklingStar, {
  name: "TwinklingStar",
  displayName: "Twinkling Star",
  description: "An animated star that can be used as a fixed accent or interactive game piece.",
  section: STAR_GAME_SECTION,
  importPath: "@/components/Stars/TwinklingStar",
  isDefaultExport: true,
  props: {
    x: { type: "string", displayName: "X", defaultValue: "0px" },
    y: { type: "string", displayName: "Y", defaultValue: "0px" },
    size: { type: "number", displayName: "Size", defaultValue: 14 },
    interactionMode: {
      type: "choice",
      displayName: "Interaction mode",
      options: [
        { label: "Game state", value: "gameState" },
        { label: "Seed", value: "seed" },
        { label: "Callback", value: "callback" },
        { label: "Fixed", value: "fixed" },
      ],
      defaultValue: "gameState",
    },
    activationRadius: { type: "number", displayName: "Activation radius", defaultValue: 48, advanced: true },
    twinkleDuration: { type: "number", displayName: "Twinkle duration", defaultValue: 2.7, advanced: true },
    twinkleDelay: { type: "number", displayName: "Twinkle delay", defaultValue: 0, advanced: true },
    color: { type: "string", displayName: "Icon color", defaultValue: "currentColor", advanced: true },
    collectionId: { type: "string", displayName: "Collection ID", description: "Stable identifier used to persist collection state on the device. Falls back to a position-based identifier if left blank." },
  },
  styleSections: true,
});

PLASMIC.registerComponent(StarOfBethlehem, {
  name: "StarOfBethlehem",
  displayName: "Star of Bethlehem",
  description: "A seasonal star that appears only on December 24 and 25 and opens a Luke 2:9–12 popup when clicked.",
  section: STAR_GAME_SECTION,
  importPath: "@/components/Stars/StarOfBethlehem",
  isDefaultExport: true,
  props: {
    x: { type: "string", displayName: "X", defaultValue: "78%" },
    y: { type: "string", displayName: "Y", defaultValue: "18%" },
    size: { type: "number", displayName: "Size", defaultValue: 38 },
    color: { type: "string", displayName: "Star color", defaultValue: "#fff4c2", advanced: true },
    twinkleDuration: { type: "number", displayName: "Twinkle duration", defaultValue: 3.2, advanced: true },
    twinkleDelay: { type: "number", displayName: "Twinkle delay", defaultValue: 0, advanced: true },
    alwaysVisible: {
      type: "boolean",
      displayName: "Always visible",
      defaultValue: false,
      description: "Preview the star outside of December 24–25.",
      advanced: true,
    },
  },
  styleSections: true,
});

PLASMIC.registerComponent(StarLink, {
  name: "StarLink",
  displayName: "Star Link",
  description: "A Plasmic-style link with collectible stars around the content.",
  section: STAR_GAME_SECTION,
  importPath: "@/components/Stars/StarLink",
  isDefaultExport: true,
  props: {
    href: { type: "href", displayName: "Destination", defaultValue: "/projects" },
    target: {
      type: "choice",
      displayName: "Open in new tab?",
      options: [
        { label: "Same tab", value: "_self" },
        { label: "New tab", value: "_blank" },
      ],
      defaultValue: "_self",
    },
    className: { type: "string", displayName: "Class Name" },
    tabIndex: { type: "number", displayName: "Tab Index" },
    title: { type: "string", displayName: "Hover text" },
    id: { type: "string", displayName: "Id" },
    role: { type: "string", displayName: "Role" },
    ariaDescribedby: { type: "string", displayName: "Aria Describedby" },
    ariaHidden: { type: "boolean", displayName: "Aria Hidden" },
    ariaLabel: { type: "string", displayName: "Aria Label" },
    ariaLabelledby: { type: "string", displayName: "Aria Labelledby" },
    children: { type: "slot", displayName: "Content" },
  },
  styleSections: true,
});

PLASMIC.registerComponent(ResetStarGameButton, {
  name: "ResetStarGameButton",
  displayName: "Reset Star Game Button",
  description: "A button that resets the star collection game state.",
  section: STAR_GAME_SECTION,
  importPath: "@/components/Stars/ResetStarGameButton",
  isDefaultExport: true,
  props: {
    text: { type: "string", displayName: "Text", defaultValue: "Reset Star Collection" },
    onClick: {
      type: "eventHandler",
      argTypes: [],
    },
  },
  styleSections: true,
});

PLASMIC.registerComponent(Breadcrumbs, {
  name: "Breadcrumbs",
  displayName: "Breadcrumbs",
  description: "A dynamic breadcrumb navigation bar showing the current path hierarchy.",
  section: "UI",
  importPath: "@/components/UI/Breadcrumbs",
  isDefaultExport: true,
  props: {
    pageTitle: {
      type: "string",
      displayName: "Page Title",
      defaultValue: "",
      description: "Custom label for the current page. If left blank, falls back to the formatted path segment."
    },
  },
  styleSections: true,
});

PLASMIC.registerComponent(Icon, {
  name: "Icon",
  displayName: "Icon",
  description: "Renders a Tabler icon by name with customizable size, color, and stroke.",
  section: "UI",
  importPath: "@/components/UI/Icon",
  isDefaultExport: true,
  props: {
    iconName: {
      type: "string",
      displayName: "Icon Name",
      defaultValue: "Ta:Cpu",
      description: "Name of the icon with library prefix (e.g. Ta:Cpu, Ta:Zap, Ta:BrandGithub)."
    },
    size: {
      type: "number",
      displayName: "Size",
      defaultValue: 24,
    },
    color: {
      type: "string",
      displayName: "Color",
      defaultValue: "currentColor",
    },
    stroke: {
      type: "number",
      displayName: "Stroke Width",
      defaultValue: 2,
    },
    className: {
      type: "string",
      displayName: "Class Name",
    },
  },
  styleSections: true,
});

PLASMIC.registerComponent(Callout, {
  name: 'Callout',
  displayName: 'Callout',
  section: 'Content',
  importPath: './components/ContentComponents/Callout',
  isDefaultExport: true,
  props: {
    title: { type: 'string', displayName: 'Title', defaultValue: 'Callout Title' },
    description: { type: 'string', displayName: 'Description', defaultValue: 'Callout description or body content.' },
    actionSlot: { type: 'slot', displayName: 'Action Slot' },
    children: { type: 'slot', displayName: 'Children' },
  },
  styleSections: true,
});

PLASMIC.registerComponent(NewsletterSubscribe, {
  name: 'NewsletterSubscribe',
  displayName: 'Newsletter Subscribe',
  description: 'Blog email signup form powered by Kit with an optional RSS feed link.',
  section: 'Content',
  importPath: '@/components/ContentComponents/NewsletterSubscribe',
  isDefaultExport: true,
  props: {
    title: { type: 'string', displayName: 'Title', defaultValue: 'Get new posts by email' },
    description: {
      type: 'string',
      displayName: 'Description',
      defaultValue: 'Occasional engineering writeups, builds, and release notes.',
    },
    buttonText: { type: 'string', displayName: 'Button Text', defaultValue: 'Subscribe' },
    showFirstName: { type: 'boolean', displayName: 'Show First Name', defaultValue: true },
    showRssLink: { type: 'boolean', displayName: 'Show RSS Link', defaultValue: true },
    rssUrl: { type: 'string', displayName: 'RSS URL', defaultValue: '/rss.xml', advanced: true },
    embedded: { type: 'boolean', displayName: 'Embedded (no outer card)', defaultValue: false, advanced: true },
  },
  styleSections: true,
});

PLASMIC.registerComponent(KofiCallout, {
  name: 'KofiCallout',
  displayName: 'Ko-fi Callout',
  section: 'Commerce',
  importPath: './components/Kofi/KofiCallout',
  props: {
    title: { type: 'string', displayName: 'Title', defaultValue: 'Enjoyed this article?' },
    description: { type: 'string', displayName: 'Description', defaultValue: 'Support independent engineering projects, prototypes, and open-source writeups.' },
    buttonText: { type: 'string', displayName: 'Button Text', defaultValue: 'Support My Projects' },
    showNewsletter: { type: 'boolean', displayName: 'Show Newsletter', defaultValue: true },
  },
  styleSections: true,
});

PLASMIC.registerComponent(KofiOverlay, {
  name: 'KofiOverlay',
  displayName: 'Ko-fi Overlay',
  section: 'Commerce',
  importPath: './components/Kofi/KofiOverlay',
  props: {
    label: { type: 'string', displayName: 'Label', defaultValue: 'Support My Projects' },
  },
});

// You can register any code components that you want to use here; see
// https://docs.plasmic.app/learn/code-components-ref/
// And configure your Plasmic project to use the host url pointing at
// the /plasmic-host page of your nextjs app (for example,
// http://localhost:3000/plasmic-host).  See
// https://docs.plasmic.app/learn/app-hosting/#set-a-plasmic-project-to-use-your-app-host

// PLASMIC.registerComponent(...);
