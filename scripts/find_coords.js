const sharp = require('sharp');
const fs = require('fs');

const refImg = 'C:/Users/Abhishek/.gemini/antigravity/brain/34e2b05d-859c-4f46-910f-095693f9caaf/.user_uploaded/media_1796033352100_43ddd05f.jpg';

// In 1024x682:
// The laptop screen width is around x=8 to x=720 or so. Let's inspect where laptop begins and ends.
async function findCoordinates() {
  const meta = await sharp(refImg).metadata();
  console.log('Metadata:', meta);
  
  // Let's sample the category header "Our Product Categories"
  // It's around y=360..390
  // The cards are around y=400..470
  // Card 1: x ~ 25 to 80
  // Card 2: x ~ 90 to 145
  // Card 3: x ~ 155 to 215
  // Card 4: x ~ 225 to 285
  // Card 5: x ~ 295 to 355
  // Card 6: x ~ 365 to 425
  // Card 7: x ~ 435 to 495
  // Card 8: x ~ 505 to 565
}
findCoordinates();
