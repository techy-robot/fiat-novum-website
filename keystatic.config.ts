#!/usr/bin/env tsx

// keystatic.config.ts
import { config, fields, collection, singleton } from '@keystatic/core';
import { wrapper, inline, block } from '@keystatic/core/content-components';

const iconSchema = {
  iconName: fields.text({
    label: 'Icon Identifier with library abbreviation (e.g. Ta:Cpu, Ta:Zap, Ta:BrandGithub)',
    defaultValue: 'Ta:Cpu',
  }),
  size: fields.integer({
    label: 'Size (px)',
    defaultValue: 24,
  }),
  color: fields.text({
    label: 'Color (e.g. currentColor, #000000)',
    defaultValue: 'currentColor',
  }),
  stroke: fields.number({
    label: 'Stroke Width',
    defaultValue: 2,
  }),
};

const uiButtonSchema = {
  label: fields.text({
    label: 'Button Label',
    defaultValue: 'Click Here',
    validation: { isRequired: true },
  }),
  linkTo: fields.text({
    label: 'Destination Link / URL (e.g. /projects, https://...)',
    defaultValue: '',
  }),
  openLinkInNewTab: fields.checkbox({
    label: 'Open link in new tab?',
    defaultValue: false,
  }),
  size: fields.select({
    label: 'Button Size',
    options: [
      { label: 'Default', value: '' },
      { label: 'Small', value: 'small' },
      { label: 'Large', value: 'large' },
    ],
    defaultValue: '',
  }),
  outlineStyle: fields.checkbox({
    label: 'Outline Style',
    defaultValue: false,
  }),
};

const internalLinkSchema = {
  target: fields.conditional(
    fields.select({
      label: 'Target Type',
      description: 'Choose whether to link to a project, blog post, skill, or custom URL',
      options: [
        { label: 'Project', value: 'project' },
        { label: 'Blog Post', value: 'post' },
        { label: 'Skill', value: 'skill' },
        { label: 'Custom URL / Path', value: 'url' },
      ],
      defaultValue: 'project',
    }),
    {
      project: fields.relationship({
        label: 'Select Project',
        collection: 'projects',
        validation: { isRequired: true },
      }),
      post: fields.relationship({
        label: 'Select Blog Post',
        collection: 'posts',
        validation: { isRequired: true },
      }),
      skill: fields.relationship({
        label: 'Select Skill',
        collection: 'skills',
        validation: { isRequired: true },
      }),
      url: fields.text({
        label: 'Destination URL (e.g. /about, /contact)',
        defaultValue: '',
        validation: { isRequired: true },
      }),
    }
  ),
  text: fields.text({
    label: 'Link Text / Label (optional)',
    description: 'Custom text to display. If left blank, it will show the target title or name.',
    defaultValue: '',
  }),
  variant: fields.select({
    label: 'Visual Style',
    options: [
      { label: 'Inline Link', value: 'inline' },
      { label: 'UiButton', value: 'button' },
    ],
    defaultValue: 'inline',
  }),
};

const componentBlocks = {
  callout: wrapper({
    label: 'Callout',
    schema: {
      title: fields.text({ label: 'Title', defaultValue: 'Callout Title' }),
      description: fields.text({ label: 'Description', multiline: true }),
    },
  }),
  Icon: inline({
    label: 'Icon',
    schema: iconSchema,
  }),
  icon: inline({
    label: 'Icon (Inline)',
    schema: iconSchema,
  }),
  UiButton: inline({
    label: 'UI Button',
    schema: uiButtonSchema,
  }),
  uiButton: inline({
    label: 'UI Button (Inline)',
    schema: uiButtonSchema,
  }),
  button: block({
    label: 'UI Button (Block)',
    schema: uiButtonSchema,
  }),
  InternalLink: inline({
    label: 'Internal Link',
    schema: internalLinkSchema,
  }),
};

export default config({

  storage: {
    // Uses local files on machine, but connects to GitHub in production
    kind: process.env.NODE_ENV === 'production' ? 'github' : 'local',
    repo: {
      owner: 'techy-robot',
      name: 'fiat-novum-website',
    },
    branchPrefix: 'content/',
  },
  /*storage: {
    kind: 'local', 
  },*/

  collections: {
    posts: collection({
      label: 'Blog Posts',
      // This determines the filename (e.g., "my-awesome-post.mdx")
      slugField: 'title', 
      path: 'content/blog/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        // The date field is crucial for the URL scheme
        publishDate: fields.date({ label: 'Publish Date', validation: { isRequired: true } }),
        cover: fields.image({ 
          label: 'Cover Image',
          directory: 'public/images/blog', 
          publicPath: '/images/blog/' 
        }),
        coverAlignment: fields.select({
          label: 'Cover Focal Alignment',
          description: 'Adjusts how the image is framed inside the card',
          options: [
            { label: 'Center', value: 'center' },
            { label: 'Top / Start', value: 'top' },
            { label: 'Bottom / End', value: 'bottom' },
            { label: 'Left', value: 'left' },
            { label: 'Right', value: 'right' },
          ],
          defaultValue: 'center',
        }),
        summary: fields.text({ label: 'Summary', validation: { isRequired: true } }),
        content: fields.mdx({ 
          label: 'Content',
          components: componentBlocks,
          options: {
            image: {
              directory: 'public/images/blog/mdx', 
              publicPath: '/images/blog/mdx/' 
            }
          }
        }),
        tags: fields.array(
          fields.relationship({
            label: 'Tag',
            collection: 'tags',
          }),
          {
            label: 'Tags',
            itemLabel: (props) => props.value || 'Select a tag',
          }
        ),
        skills: fields.array(
          fields.relationship({
            label: 'Skill',
            collection: 'skills',
          }),
          {
            label: 'Skills Used',
            itemLabel: (props) => props.value || 'Select a skill',
          }
        ),
      },
    }),
    projects: collection({
      label: 'Projects',
      slugField: 'title', 
      path: 'content/projects/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        cover: fields.image({ 
          label: 'Cover Image',
          directory: 'public/images/projects', 
          publicPath: '/images/projects/' 
        }),
        coverAlignment: fields.select({
          label: 'Cover Focal Alignment',
          description: 'Adjusts how the image is framed inside the card',
          options: [
            { label: 'Center', value: 'center' },
            { label: 'Top / Start', value: 'top' },
            { label: 'Bottom / End', value: 'bottom' },
            { label: 'Left', value: 'left' },
            { label: 'Right', value: 'right' },
          ],
          defaultValue: 'center',
        }),
        coolnessFactor: fields.integer({ label: 'Coolness Factor', validation: {min: 0,max: 10}}),
        summary: fields.text({ label: 'Summary', validation: { isRequired: true } }),
        content: fields.mdx({ 
          label: 'Content',
          components: componentBlocks,
          options: {
            image: {
              directory: 'public/images/projects/mdx', 
              publicPath: '/images/projects/mdx/' 
            }
          }
        }),
        tags: fields.array(
          fields.relationship({
            label: 'Tag',
            collection: 'tags',
          }),
          {
            label: 'Tags',
            itemLabel: (props) => props.value || 'Select a tag',
          }
        ),
        skills: fields.array(
          fields.relationship({
            label: 'Skill',
            collection: 'skills',
          }),
          {
            label: 'Skills Used',
            itemLabel: (props) => props.value || 'Select a skill',
          }
        ),
      },
    }),
    skills: collection({
      label: 'Skills',
      slugField: 'name',
      path: 'content/skills/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Skill Name' } }),
        proficiency: fields.integer({ label: 'Proficiency Level', validation: {min: 0,max: 10}}),
        iconName: fields.text({ label: 'Icon Identifier with library abbreviation (e.g. Ta:Cpu, Ta:Zap, Ta:Code)' }),
        description: fields.text({ label: 'Write Up', multiline: true }),
      },
    }),

    tags: collection({
      label: 'Tags',
      slugField: 'name',
      path: 'content/tags/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
      },
    }),
  },

  singletons: {
    about: singleton({
      label: 'About Me',
      path: 'content/about',
      format: { contentField: 'content' },
      schema: {
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        summary: fields.text({ label: 'Summary', validation: { isRequired: true } }),
        avatar: fields.image({
          label: 'Avatar / Profile Image',
          directory: 'public/images/about',
          publicPath: '/images/about/'
        }),
        content: fields.mdx({
          label: 'Content',
          components: componentBlocks,
          options: {
            image: {
              directory: 'public/images/about/mdx',
              publicPath: '/images/about/mdx/'
            }
          }
        }),
      },
    }),
  },

});
