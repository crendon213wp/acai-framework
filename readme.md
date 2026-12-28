# Acai Framework v2

Acai is a lightweight, CDN-first frontend starter for responsive HTML, Sass, and JavaScript projects. Version 2 updates the Gulp toolchain, improves page-level SEO metadata, adds an OpenGraph.to audit command, and documents scalable Sass and JavaScript structures.

## Features

- Gulp 5 build, development server, and file watcher
- Bootstrap 5.3.x, Font Awesome, and Google Fonts through CDN partials
- Sass modules with the modern `@use` and `@forward` rules
- Reusable HTML partials with `gulp-file-include`
- BrowserSync bound to `127.0.0.1` and opened at its local address
- HTML, CSS, and JavaScript minification with source maps
- Raster image optimization with Sharp; unsupported, animated, or larger optimized outputs are kept unchanged
- `robots.txt` copying and sitemap generation
- Open Graph, Twitter Card, canonical URL, and page-specific metadata
- Optional OpenGraph.to SEO and social-preview audit for a deployed URL

## Requirements

- Node.js 22 or newer
- npm

## Install and run

```bash
npm install
npm run dev
```

The development task builds the project into `dist/`, opens BrowserSync at `http://127.0.0.1:3000`, and watches HTML, Sass, JavaScript, images, and `robots.txt`. The server is loopback-only and is not reachable from other devices on your network.

To create a production build without starting the server:

```bash
npm run build
```

## OpenGraph.to SEO check

After deploying a page to a publicly accessible HTTP or HTTPS URL, audit it with:

```bash
npm run seo:check -- https://example.com/
```

The command reports the API's score, metadata issues, and suggested tags. It does not modify source files; apply the recommendations to the relevant page or shared head partial yourself. The checked page must be publicly accessible and use the same origin as `site.url` in `site.config.js`. The API requires no key and allows up to 10 requests per hour per IP address.

Update the page metadata in the `@@include` call in each HTML page. `pageUrl` should start and end with `/` for a directory-style page, and the site's base URL in `site.config.js` should not end with `/`.

## Site configuration

Set the project-wide values in `site.config.js` before deployment:

```javascript
module.exports = {
    site: {
        title: 'Project Title',
        url: 'https://example.com',
        author: 'Your Name',
        description: 'A concise description of the site.',
        language: 'en',
        locale: 'en_US'
    },

    og: {
        siteName: 'Project Title',
        image: 'https://example.com/images/social-preview.png',
        imageAlt: 'Description of the social preview image'
    },

    seo: {
        openGraphApi: 'https://www.opengraph.to/api/v1/og',
        changefreq: 'weekly',
        priority: 1.0
    }
};
```

The Gulp build uses `site.url` for canonical and Open Graph URLs, and uses the SEO settings for the generated sitemap. Page title and description values are supplied in that page's `head.html` include.

## Project structure

```text
project/
├─ src/
│  ├─ *.html                  Page entry points
│  ├─ partials/               Shared HTML and head metadata
│  ├─ scss/
│  │  ├─ application.scss     Sass entry point
│  │  └─ base/                Base styles and typography
│  ├─ js/                     JavaScript files, built separately
│  ├─ images/
│  └─ robots.txt
├─ scripts/
│  └─ seo-check.js            OpenGraph.to audit command
├─ dist/                      Generated site output
├─ gulpfile.mjs
├─ site.config.js
├─ scss structure.txt
└─ javascript structure.txt
```

Read [scss structure.txt](./scss%20structure.txt) for Sass organization and [javascript structure.txt](./javascript%20structure.txt) for adding multiple JavaScript files. Gulp minifies each JavaScript file separately and preserves its path; it does not bundle files or resolve imports.

## Build stages

The `npm run build` task runs these stages in order:

1. Clean generated output in `dist/`
2. Expand HTML partials and minify the resulting pages
3. Compile and minify Sass, then write source maps
4. Minify each JavaScript file and write source maps
5. Optimize images
6. Copy `robots.txt`
7. Generate a sitemap from built HTML pages

The default `npm run dev` task performs the build, starts BrowserSync, and watches source files. It binds to `127.0.0.1` and opens the local URL automatically; no machine-specific LAN address is used.

## Deployment

Publish the generated `dist/` directory to a static host such as GitHub Pages. Before publishing, replace placeholder values in `site.config.js`, confirm the canonical page URLs and social preview image, then run `npm run seo:check` against the deployed URL.

## License

MIT
