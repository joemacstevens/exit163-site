#!/usr/bin/env node
/**
 * Capture TFV (Toll-Free Verification) screenshots for Exit 163
 * Saves screenshots to images/tfv/ and /opt/cursor/artifacts/
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUTPUT_DIR = path.join(__dirname, 'images', 'tfv');
const ARTIFACTS_DIR = '/opt/cursor/artifacts';

// Ensure output directories exist
fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });

async function capture() {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  
  try {
    // 1. Mobile hero form (before submission)
    console.log('\n1. Capturing mobile hero form...');
    const mobilePage = await browser.newPage({
      viewport: { width: 390, height: 844 }, // iPhone size
      deviceScaleFactor: 2
    });
    await mobilePage.goto(BASE_URL);
    await mobilePage.waitForLoadState('networkidle');
    
    // Scroll hero form into view
    await mobilePage.evaluate(() => {
      const form = document.getElementById('join-h');
      if (form) form.scrollIntoView({ block: 'start' });
    });
    await mobilePage.waitForTimeout(500);
    
    // Capture the hero section with form
    const heroForm = await mobilePage.locator('#top').boundingBox();
    await mobilePage.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-01-hero-form-v3.png'),
      clip: heroForm ? {
        x: 0,
        y: heroForm.y - 50,
        width: 390,
        height: Math.min(700, heroForm.height + 100)
      } : undefined
    });
    console.log('✓ Saved tfv-01-hero-form-v3.png');
    
    // 2. Desktop hero form (before submission)
    console.log('\n2. Capturing desktop hero form...');
    const desktopPage = await browser.newPage({
      viewport: { width: 1280, height: 1024 },
      deviceScaleFactor: 1.5
    });
    await desktopPage.goto(BASE_URL);
    await desktopPage.waitForLoadState('networkidle');
    await desktopPage.waitForTimeout(500);
    
    await desktopPage.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-01-hero-form-desktop-v3.png'),
      clip: { x: 0, y: 0, width: 1280, height: 900 }
    });
    console.log('✓ Saved tfv-01-hero-form-desktop-v3.png');
    
    // 3. Footer form
    console.log('\n3. Capturing footer form...');
    await desktopPage.evaluate(() => {
      document.getElementById('join').scrollIntoView({ block: 'center' });
    });
    await desktopPage.waitForTimeout(500);
    
    const footerForm = await desktopPage.locator('#join-f');
    await footerForm.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-02-footer-form-v3.png')
    });
    console.log('✓ Saved tfv-02-footer-form-v3.png');
    
    // 4. Keyword opt-in section
    console.log('\n4. Capturing keyword opt-in section...');
    await desktopPage.goto(BASE_URL);
    await desktopPage.waitForLoadState('networkidle');
    
    // Find the "Or text JOIN" section in hero
    const keywordSection = await desktopPage.locator('p.hero-alt').first();
    await keywordSection.scrollIntoViewIfNeeded();
    await desktopPage.waitForTimeout(300);
    
    await keywordSection.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-03-keyword-optin-v3.png')
    });
    console.log('✓ Saved tfv-03-keyword-optin-v3.png');
    
    // 5. Privacy Policy
    console.log('\n5. Capturing privacy policy...');
    const privacyPage = await browser.newPage({
      viewport: { width: 1024, height: 1400 },
      deviceScaleFactor: 1.5
    });
    await privacyPage.goto(`${BASE_URL}/privacy.html`);
    await privacyPage.waitForLoadState('networkidle');
    await privacyPage.waitForTimeout(500);
    
    await privacyPage.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-04-privacy-v3.png'),
      fullPage: true
    });
    console.log('✓ Saved tfv-04-privacy-v3.png');
    
    // 6. Terms of Service
    console.log('\n6. Capturing terms of service...');
    const termsPage = await browser.newPage({
      viewport: { width: 1024, height: 1400 },
      deviceScaleFactor: 1.5
    });
    await termsPage.goto(`${BASE_URL}/terms.html`);
    await termsPage.waitForLoadState('networkidle');
    await termsPage.waitForTimeout(500);
    
    await termsPage.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-05-terms-v3.png'),
      fullPage: true
    });
    console.log('✓ Saved tfv-05-terms-v3.png');
    
    // 7. SUCCESS STATE - the critical one!
    console.log('\n7. Capturing success state (desktop)...');
    const successPage = await browser.newPage({
      viewport: { width: 1280, height: 1024 },
      deviceScaleFactor: 1.5
    });
    await successPage.goto(BASE_URL);
    await successPage.waitForLoadState('networkidle');
    
    // Trigger the success state by directly manipulating the form
    await successPage.evaluate(() => {
      const form = document.getElementById('join-h');
      const done = form.querySelector('.join-done');
      
      // Set the success HTML
      done.innerHTML = `
        <div class="ex-thread">
          <div class="ex-bubble ex-bubble--buddy"><b>Check your texts.</b> I just sent one from (888) 814-6536. Reply <b>JOIN</b> and ask me anything.</div>
        </div>
        <button type="button" class="again" data-again="phone">Use a different number or email</button>
      `;
      
      // Trigger success state
      form.classList.add('is-done');
      done.focus({ preventScroll: true });
    });
    
    await successPage.waitForTimeout(500);
    
    // Capture the form in success state
    const successForm = await successPage.locator('#join-h');
    await successForm.screenshot({
      path: path.join(OUTPUT_DIR, 'tfv-06-success-state-v3.png')
    });
    console.log('✓ Saved tfv-06-success-state-v3.png');
    
    // Copy all screenshots to artifacts
    console.log('\nCopying screenshots to artifacts directory...');
    const screenshots = [
      'tfv-01-hero-form-v3.png',
      'tfv-01-hero-form-desktop-v3.png',
      'tfv-02-footer-form-v3.png',
      'tfv-03-keyword-optin-v3.png',
      'tfv-04-privacy-v3.png',
      'tfv-05-terms-v3.png',
      'tfv-06-success-state-v3.png'
    ];
    
    for (const filename of screenshots) {
      const src = path.join(OUTPUT_DIR, filename);
      const dest = path.join(ARTIFACTS_DIR, filename);
      fs.copyFileSync(src, dest);
      console.log(`✓ Copied ${filename} to artifacts`);
    }
    
    console.log('\n✅ All 7 screenshots captured successfully!');
    console.log(`\nScreenshots saved to:`);
    console.log(`  - ${OUTPUT_DIR}/`);
    console.log(`  - ${ARTIFACTS_DIR}/`);
    
  } catch (error) {
    console.error('\n❌ Error capturing screenshots:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

capture().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
