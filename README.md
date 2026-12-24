# Fiat Novum Engineering

This is my personal portfolio website! Check it out: [fiatnovum.com](https://www.fiatnovum.com/)

# Tech Specs

This is a Next.js project setup by and mainly managed by [Plasmic](https://www.plasmic.app/). I have a few custom react components thrown in as well that are incorporated, and the blog is all MDX files managed by [Keystatic](https://keystatic.com). I don't want to write code all day, every day.

Plasmic generates a majority of the code, which is then pushed to [Gitƕb](https://gitlab.com/).

The project is then compiled by the [Vercel](https://vercel.com) free plan, and published to my domain.

Kit handles email subscriptions


## Dev work

Run the development server:

```bash
npm run dev
```

Open your browser to see the result, it should be localhost:3000. 

PS: This should work in an air-gapped setup with all the npm packages downloaded, if it doesn't, then I screwed up somewhere...

## Troubleshooting

- Do not use :where() in CSS files, as it has incorrect specificity from the dev server to production and doesn't render correctly!
- Since Plasmic components are in an App Router setup, you must ensure that every page or component provided includes a `'use client'` wrapper component.