const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const source = path.join(root, 'public');
const configuredApiUrl = process.env.RAILWAY_API_URL || process.env.RENDER_API_URL;

if (!configuredApiUrl) {
    throw new Error('Atur RAILWAY_API_URL atau RENDER_API_URL di environment variables Netlify ke URL layanan backend.');
}

let apiOrigin;
try {
    const apiUrl = new URL(configuredApiUrl);
    if (apiUrl.protocol !== 'https:' || apiUrl.pathname !== '/' || apiUrl.search || apiUrl.hash) {
        throw new Error();
    }
    apiOrigin = apiUrl.origin;
} catch (error) {
    throw new Error('RAILWAY_API_URL/RENDER_API_URL harus berupa URL HTTPS backend, tanpa path tambahan.');
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const filename of fs.readdirSync(source)) {
    if (filename.endsWith('.html')) {
        fs.copyFileSync(path.join(source, filename), path.join(output, filename));
    }
}

function copyDirectory(source, destination) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        const sourcePath = path.join(source, entry.name);
        const destinationPath = path.join(destination, entry.name);
        if (entry.isDirectory()) {
            copyDirectory(sourcePath, destinationPath);
        } else if (entry.isFile()) {
            fs.copyFileSync(sourcePath, destinationPath);
        }
    }
}

for (const directory of ['css', 'js', 'assets']) {
    const sourceDirectory = path.join(source, directory);
    if (fs.existsSync(sourceDirectory)) copyDirectory(sourceDirectory, path.join(output, directory));
}

fs.writeFileSync(
    path.join(output, '_redirects'),
    `/api/* ${apiOrigin}/api/:splat 200!\n`,
    'utf8'
);

console.log(`Netlify static files and API proxy configured for ${apiOrigin}`);
