import { createRequire } from 'node:module';
import { Transform } from 'node:stream';
import { src, dest, series, watch } from 'gulp';
import gulpSass from 'gulp-sass';
import * as sassCompiler from 'sass';
import cleanCSS from 'gulp-clean-css';
import terser from 'gulp-terser';
import browserSyncPlugin from 'browser-sync';
import sourcemaps from '@recranet/gulp-sourcemaps';
import { minify as minifyHtml } from 'html-minifier-terser';
import sharp from 'sharp';
import { deleteAsync } from 'del';
import fileinclude from 'gulp-file-include';
import gulpSitemap from 'gulp-sitemap';

const require = createRequire(import.meta.url);
const sass = gulpSass(sassCompiler);
const browserSync = browserSyncPlugin.create();
const site = require('./site.config.js');

// ------------------------
// Paths
// ------------------------
const paths = {
    src: 'src',
    dist: 'dist'
};

const buildPipeline = series(
    clean,
    html,
    styles,
    scripts,
    images,
    robots,
    sitemap
);

// ------------------------
// Clean dist
// ------------------------
function clean() {
    return deleteAsync([`${paths.dist}/**`, `!${paths.dist}`]);
}

// ------------------------
// HTML
// ------------------------
function html() {
    return src([
        `${paths.src}/**/*.html`,
        `!${paths.src}/partials/**/*.html`
    ])
        .pipe(fileinclude({
            prefix: '@@',
            basepath: '@file',
            context: {
                site: site.site,
                og: site.og || {}
            }
        }))
        .pipe(minifyHtmlStream())
        .pipe(dest(paths.dist))
        .pipe(browserSync.stream());
}

function minifyHtmlStream() {
    return new Transform({
        objectMode: true,
        transform(file, _encoding, callback) {
            if (file.isNull()) {
                callback(null, file);
                return;
            }

            if (!file.isBuffer()) {
                callback(new Error('HTML minification requires buffered files.'));
                return;
            }

            minifyHtml(file.contents.toString(), {
                collapseWhitespace: true,
                removeComments: true
            }).then((output) => {
                file.contents = Buffer.from(output);
                callback(null, file);
            }, callback);
        }
    });
}

// ------------------------
// Styles (SCSS → CSS)
// ------------------------
function styles() {
    return src(`${paths.src}/scss/**/*.scss`)
        .pipe(sourcemaps.init())
        .pipe(sass().on('error', sass.logError))
        .pipe(cleanCSS())
        .pipe(sourcemaps.write('.'))
        .pipe(dest(`${paths.dist}/css`))
        .pipe(browserSync.stream());
}

// ------------------------
// Scripts (your JS only)
// ------------------------
function scripts() {
    return src(`${paths.src}/js/**/*.js`)
        .pipe(sourcemaps.init())
        .pipe(terser())
        .pipe(sourcemaps.write('.'))
        .pipe(dest(`${paths.dist}/js`))
        .pipe(browserSync.stream());
}

// ------------------------
// Images
// ------------------------
function images() {
    return src(`${paths.src}/images/**/*`, {
        encoding: false
    })
        .pipe(optimizeRasterImages())
        .pipe(dest(`${paths.dist}/images`))
        .pipe(browserSync.stream());
}

function optimizeRasterImages() {
    const supportedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

    return new Transform({
        objectMode: true,
        transform(file, _encoding, callback) {
            if (!file.isBuffer()) {
                callback(new Error('Image optimization requires buffered files.'));
                return;
            }

            const extension = file.extname.toLowerCase();
            if (!supportedExtensions.has(extension)) {
                callback(null, file);
                return;
            }

            optimizeImage(file, extension).then(() => {
                callback(null, file);
            }, callback);
        }
    });
}

async function optimizeImage(file, extension) {
    const metadata = await sharp(file.contents).metadata();
    if (metadata.pages > 1) {
        return;
    }

    let image = sharp(file.contents);
    if (extension === '.jpg' || extension === '.jpeg') {
        image = image.jpeg({ quality: 82, mozjpeg: true });
    } else if (extension === '.png') {
        image = image.png({
            compressionLevel: 9,
            palette: true,
            quality: 84,
            effort: 10
        });
    } else if (extension === '.webp') {
        image = image.webp({ quality: 82 });
    } else if (extension === '.avif') {
        image = image.avif({ quality: 50 });
    }

    const optimized = await image.toBuffer();
    if (optimized.length < file.contents.length) {
        file.contents = optimized;
    }
}

// ------------------------
// Robots.txt
// ------------------------
function robots() {
    return src(`${paths.src}/robots.txt`, {
        allowEmpty: true
    })
        .pipe(dest(paths.dist));
}

// ------------------------
// Sitemap
// ------------------------
function sitemap() {
    return src([
        `${paths.dist}/**/*.html`,
        `!${paths.dist}/404.html`,
        `!${paths.dist}/partials/**/*.html`
    ], { read: false })
        .pipe(gulpSitemap({
            siteUrl: site.site.url,
            changefreq: site.seo.changefreq,
            priority: site.seo.priority
        }))
        .pipe(dest(paths.dist));
}

// ------------------------
// BrowserSync
// ------------------------
function serve(cb) {
    browserSync.init({
        server: {
            baseDir: paths.dist
        },
        host: '127.0.0.1',
        listen: '127.0.0.1',
        notify: false,
        open: 'local'
    });
    cb();
}

// ------------------------
// Watch
// ------------------------
function watcher() {
    watch(`${paths.src}/**/*.html`, html);
    watch(`${paths.src}/scss/**/*.scss`, styles);
    watch(`${paths.src}/js/**/*.js`, scripts);
    watch(`${paths.src}/images/**/*`, images);
    watch(`${paths.src}/robots.txt`, robots);
}

// ------------------------
// Exports
// ------------------------
export const build = buildPipeline;
export default series(
    buildPipeline,
    serve,
    watcher
);