const puppeteer = require('puppeteer-core');
const path = require('path');
const chromePath = path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe');

async function debug() {
  const browser = await puppeteer.launch({ executablePath: chromePath, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:8888/');
  
  const navDisplay = await page.$eval('.main-nav', el => window.getComputedStyle(el).display);
  const heroDisplay = await page.$eval('.hero-slider-section', el => window.getComputedStyle(el).display);
  const heroHeight = await page.$eval('.hero-slider-section', el => el.offsetHeight);
  const catOffsetTop = await page.$eval('.categories-section', el => el.offsetTop);
  
  console.log('Nav display:', navDisplay);
  console.log('Hero display:', heroDisplay, 'height:', heroHeight);
  console.log('Categories offsetTop:', catOffsetTop);

  const topBarHeight = await page.$eval('.top-bar', el => el.offsetHeight);
  const headerHeight = await page.$eval('.main-header', el => el.offsetHeight);
  const navHeight = await page.$eval('.main-nav', el => el.offsetHeight);
  console.log('topBarHeight:', topBarHeight);
  console.log('headerHeight:', headerHeight);
  console.log('navHeight:', navHeight);
  
  const closeBtnDisplay = await page.$eval('.mobile-close-btn', el => window.getComputedStyle(el).display).catch(() => 'none');
  console.log('closeBtnDisplay:', closeBtnDisplay);

  const children = await page.$eval('.main-nav', el => {
    return Array.from(el.children).map(c => ({
      tag: c.tagName,
      className: c.className,
      height: c.offsetHeight,
      display: window.getComputedStyle(c).display
    }));
  });
  console.log('Nav children:', children);

  const listChildren = await page.$$eval('.nav-item', els => els.map(e => ({
    text: e.querySelector('span')?.textContent,
    height: e.offsetHeight,
    display: window.getComputedStyle(e).display
  })));
  console.log('Nav items:', listChildren);

  await browser.close();
}
debug();
