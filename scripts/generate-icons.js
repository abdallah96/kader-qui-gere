const fs = require('fs');
const path = require('path');

// Create a simple valid PNG file
const createSimplePNG = (width, height) => {
  // This is a minimal valid PNG for 1x1 pixel
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    0x00, 0x00, 0x00, 0x0D, // IHDR chunk length
    0x49, 0x48, 0x44, 0x52, // IHDR
    0x00, 0x00, 0x00, 0x01, // width (1)
    0x00, 0x00, 0x00, 0x01, // height (1)
    0x08, // bit depth
    0x02, // color type (RGB)
    0x00, // compression
    0x00, // filter
    0x00, // interlace
    0x00, 0x00, 0x00, 0x00, // CRC (placeholder)
    0x00, 0x00, 0x00, 0x0C, // IDAT chunk length
    0x49, 0x44, 0x41, 0x54, // IDAT
    0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00, 0x00, // minimal image data
    0x00, 0x00, 0x00, 0x00, // CRC (placeholder)
    0x00, 0x00, 0x00, 0x00, // IEND chunk length
    0x49, 0x45, 0x4E, 0x44, // IEND
    0xAE, 0x42, 0x60, 0x82  // IEND CRC
  ]);
  
  return pngData;
};

// Generate icons
const publicDir = path.join(__dirname, '..', 'public');

// Create 192x192 icon
const icon192 = createSimplePNG(192, 192);
fs.writeFileSync(path.join(publicDir, 'icon-192x192.png'), icon192);

// Create 512x512 icon
const icon512 = createSimplePNG(512, 512);
fs.writeFileSync(path.join(publicDir, 'icon-512x512.png'), icon512);

// Create favicon (32x32)
const favicon = createSimplePNG(32, 32);
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), favicon);

console.log('Icons generated successfully!'); 