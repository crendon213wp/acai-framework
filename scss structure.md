# Sass Structure

Keep the Sass system small and organized by responsibility. Start with the files a project needs, then add folders as the styles grow.

## Suggested structure

```text
src/scss/
├─ application.scss          The single stylesheet entry point
├─ abstracts/
│  ├─ _index.scss             Forwards shared Sass tools
│  ├─ _variables.scss         Colors, spacing, breakpoints, and tokens
│  ├─ _functions.scss         Functions that return values
│  └─ _mixins.scss            Reusable style patterns
├─ base/
│  ├─ _index.scss             Forwards base styles
│  ├─ _reset.scss             Browser reset and default element rules
│  ├─ _typography.scss        Font faces, type scale, and text styles
│  └─ _base.scss              Shared rules for html, body, links, and images
├─ layout/
│  ├─ _index.scss             Forwards layout styles
│  ├─ _header.scss            Header and navigation layout
│  ├─ _footer.scss            Footer layout
│  └─ _grid.scss              Containers and page structure
├─ components/
│  ├─ _index.scss             Forwards reusable interface pieces
│  ├─ _button.scss            Button styles
│  ├─ _card.scss              Card styles
│  └─ _modal.scss             Modal styles
└─ pages/
   └─ _home.scss              Page-specific styles, when needed
```

Add folders and files only as the project needs them. Empty folders do not improve the structure by themselves.

## Entry point

Keep module loading explicit in `application.scss`:

```scss
@use 'abstracts' as *;
@use 'base' as *;
@use 'layout' as *;
@use 'components' as *;
@use 'pages' as *;
```

Only add an `@use` line when that folder and its `_index.scss` file exist. Use Sass's modern `@use` and `@forward` module system; avoid the deprecated `@import` rule.

## Guidelines

- Prefix partial filenames with an underscore, such as `_button.scss`.
- Keep `application.scss` as the entry point; Sass does not emit separate CSS files for partials.
- Keep tokens and reusable logic in `abstracts`, global element rules in `base`, page structure in `layout`, and reusable interface styles in `components`.
- Put page-specific rules in `pages` only when they are substantial enough to need a separate file.
- Give each file one clear responsibility. Split files when doing so makes styles easier to find and maintain.