const sharp = require('sharp');
const path = require('node:path');

const images = path.join(__dirname, '..', 'public', 'images');
async function main() {
  await Promise.all([
    sharp(path.join(images, 'hero-sports-collage.svg')).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 85 }).toFile(path.join(images, 'hero-sports-collage.webp')),
    sharp(path.join(images, 'saintk-logo.svg')).resize({ width: 192 }).webp({ quality: 88 }).toFile(path.join(images, 'saintk-logo-192.webp')),
    sharp(path.join(images, 'saintk-logo.svg')).resize(32, 32, { fit: 'contain', background: '#ffffff00' }).png().toFile(path.join(images, 'favicon-32.png')),
    sharp(path.join(images, 'saintk-logo.svg')).resize(180, 180, { fit: 'contain', background: '#ffffff' }).png().toFile(path.join(images, 'apple-touch-icon.png')),
  ]);
  console.log('Optimized hero, header logo and favicons.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
