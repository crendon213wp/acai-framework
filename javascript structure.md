# JavaScript Structure

Gulp minifies each JavaScript file under `src/js/` separately and preserves its relative path under `dist/js/`. It does not bundle files or resolve imports. Add a script tag to each page for every file it needs.

## Suggested structure

```text
src/js/
├─ app.js                    Site-wide behavior and initialization
├─ components/
│  ├─ navigation.js          Navigation behavior
│  └─ accordion.js           Accordion behavior
└─ utils/
   └─ dom.js                 Small shared DOM helpers
```

Add folders and files as the project needs them; this structure is a suggestion, not a requirement.

## Including scripts

For a page that uses all three files:

```html
<script defer src="js/utils/dom.js"></script>
<script defer src="js/components/navigation.js"></script>
<script defer src="js/app.js"></script>
```

Use `defer` so scripts run after HTML parsing. Deferred scripts execute in document order, so list dependencies before the files that use them. Include only the files required by each page.

## Guidelines

- Keep each file focused on one feature and give it a descriptive name.
- Avoid unnecessary global variables and keep shared helpers small.
- Gulp does not combine these files. If the project needs ES module imports or bundling, add and configure a bundler.
- The Gulp watcher rebuilds scripts when files under `src/js/` change.
- Generated JavaScript and source maps are written to `dist/js/`.
