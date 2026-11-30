const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const refImg = 'C:/Users/Abhishek/.gemini/antigravity/brain/34e2b05d-859c-4f46-910f-095693f9caaf/.user_uploaded/media_1796033352100_43ddd05f.jpg';

async function main() {
  const meta = await sharp(refImg).metadata();
  console.log('Image dimensions:', meta.width, 'x', meta.height);
}
main();
