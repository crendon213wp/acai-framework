const site = require('../site.config.js');

const target = process.argv[2];

if (!target) {
    console.error('Usage: npm run seo:check -- <public-page-url>');
    process.exitCode = 1;
} else {
    let pageUrl;
    let configuredSiteUrl;

    try {
        pageUrl = new URL(target);
        configuredSiteUrl = new URL(site.site.url);
    } catch {
        console.error('Provide valid absolute URLs in the command and site.config.js.');
        process.exitCode = 1;
    }

    if (pageUrl && configuredSiteUrl) {
        if (!['http:', 'https:'].includes(pageUrl.protocol)) {
            console.error('The page URL must use HTTP or HTTPS.');
            process.exitCode = 1;
        } else if (pageUrl.username || pageUrl.password) {
            console.error('The page URL must not contain credentials.');
            process.exitCode = 1;
        } else if (pageUrl.origin !== configuredSiteUrl.origin) {
            console.error('The page URL must use the same origin as site.url in site.config.js.');
            process.exitCode = 1;
        } else {
            runAudit(pageUrl).catch((error) => {
                console.error(`OpenGraph.to SEO check failed: ${error.message}`);
                process.exitCode = 1;
            });
        }
    }
}

async function runAudit(pageUrl) {
    const apiUrl = new URL(site.seo.openGraphApi);
    apiUrl.searchParams.set('url', pageUrl.href);

    const response = await fetch(apiUrl);
    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error(`The API returned invalid JSON (HTTP ${response.status}).`);
    }

    if (!response.ok) {
        const detail = result.message || result.error || response.statusText;
        const retryAfter = response.headers.get('Retry-After');
        const retryMessage = retryAfter ? ` Retry after ${retryAfter} seconds.` : '';
        throw new Error(`HTTP ${response.status}: ${detail}.${retryMessage}`);
    }

    if (!result.analysis || !Array.isArray(result.analysis.issues)) {
        throw new Error('The API response did not contain an SEO analysis.');
    }

    console.log(`SEO / Open Graph audit: ${result.url}`);
    console.log(`Score: ${result.analysis.score}/100`);
    console.log(result.analysis.summary);

    if (result.analysis.issues.length === 0) {
        console.log('No issues found.');
    } else {
        console.log('\nRecommendations:');
        for (const issue of result.analysis.issues) {
            console.log(`- [${issue.severity}] ${issue.title}: ${issue.description}`);
        }
    }

    if (result.suggestedTags) {
        console.log('\nSuggested meta tags:');
        console.log(result.suggestedTags);
    }

    const remaining = response.headers.get('X-RateLimit-Remaining');
    if (remaining !== null) {
        console.log(`\nAPI requests remaining this hour: ${remaining}`);
    }
}
