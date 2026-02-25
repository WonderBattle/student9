const { test, expect } = require('@playwright/test');

test.describe('Activities Page', () => {
  test('should display the activities page with correct title', async ({ page }) => {
    await page.goto('/');

    // Verify page title
    await expect(page).toHaveTitle(/Mergington High School/);
  });

  test('should display activity cards', async ({ page }) => {
    await page.goto('/');

    // Wait for activities to load
    await page.waitForSelector('.activity-card');

    // Verify activities are displayed
    const activities = await page.locator('.activity-card').count();
    expect(activities).toBeGreaterThan(0);
  });

  test('should display Chess Club activity', async ({ page }) => {
    await page.goto('/');

    // Wait for activities to load
    await page.waitForSelector('.activity-card');

    // Check for Chess Club
    const chessClub = page.locator('.activity-card', { hasText: 'Chess Club' });
    await expect(chessClub).toBeVisible();

    // Verify description
    await expect(chessClub).toContainText('Learn strategies and compete in chess tournaments');
  });

  test('should display Programming Class activity', async ({ page }) => {
    await page.goto('/');

    // Wait for activities to load
    await page.waitForSelector('.activity-card');

    // Check for Programming Class
    const programmingClass = page.locator('.activity-card', { hasText: 'Programming Class' });
    await expect(programmingClass).toBeVisible();

    // Verify schedule
    await expect(programmingClass).toContainText('Tuesdays and Thursdays');
  });

  test('should have sign up form', async ({ page }) => {
    await page.goto('/');

    // Check for signup form
    await expect(page.locator('#signup-form')).toBeVisible();

    // Check for email input
    await expect(page.locator('#email')).toBeVisible();

    // Check for activity select
    await expect(page.locator('#activity')).toBeVisible();

    // Check for submit button
    await expect(page.locator('button[type="submit"]')).toContainText('Sign Up');
  });

  test('should display participant count', async ({ page }) => {
    await page.goto('/');

    // Wait for activities to load
    await page.waitForSelector('.activity-card');

    // Check for participant info (case sensitive - "Participants")
    const activity = page.locator('.activity-card').first();
    await expect(activity).toContainText('Participants');
  });
});

test.describe('API Endpoints', () => {
  test('should return activities via API', async ({ request }) => {
    const response = await request.get('/activities');

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body).toHaveProperty('Chess Club');
    expect(body).toHaveProperty('Programming Class');
  });

  test('should return Chess Club details via API', async ({ request }) => {
    const response = await request.get('/activities');
    const body = await response.json();

    const chessClub = body['Chess Club'];
    expect(chessClub).toHaveProperty('description');
    expect(chessClub).toHaveProperty('schedule');
    expect(chessClub).toHaveProperty('max_participants');
    expect(chessClub).toHaveProperty('participants');
  });
});

test.describe('Page Layout', () => {
  test('should have header with school name', async ({ page }) => {
    await page.goto('/');

    const header = page.locator('h1');
    await expect(header).toContainText('Mergington');
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Wait for content
    await page.waitForSelector('.activity-card');

    // Verify content is visible
    const activities = await page.locator('.activity-card').count();
    expect(activities).toBeGreaterThan(0);
  });
});

test.describe('Signup Functionality', () => {
  test('should fill signup form and show validation', async ({ page }) => {
    await page.goto('/');

    // Wait for form to be ready
    await page.waitForSelector('#signup-form');

    // Try to submit without filling form
    await page.click('button[type="submit"]');

    // Check that email field is required (HTML5 validation)
    const emailInput = page.locator('#email');
    await expect(emailInput).toHaveAttribute('required', '');
  });

  test('should have activity dropdown populated', async ({ page }) => {
    await page.goto('/');

    // Wait for activities to load
    await page.waitForSelector('.activity-card');

    // Check that activity select has options
    const options = await page.locator('#activity option').count();
    expect(options).toBeGreaterThan(1); // More than just the default option
  });
});
