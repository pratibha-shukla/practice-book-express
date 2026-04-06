const { test, expect } = require('@playwright/test');

test('shows validation errors when auth fields are empty', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Log In' }).click();

  await expect(page.locator('#status-message')).toHaveText(
    'Please enter both a username and password.'
  );
  await expect(page.locator('#status-message')).toHaveClass(/error/);
});

test('allows a user to sign up, log in, add a book, and log out', async ({ page }) => {
  const username = `user${Date.now()}`;
  const password = 'password123';

  await page.goto('/');

  await page.locator('#user').fill(username);
  await page.locator('#pass').fill(password);
  await page.getByRole('button', { name: 'Sign Up' }).click();

  await expect(page.locator('#status-message')).toHaveText(
    'Account created. You can log in now.'
  );

  await page.getByRole('button', { name: 'Log In' }).click();

  await expect(page.locator('#library-box')).not.toHaveClass(/hidden/);
  await expect(page.locator('#status-message')).toHaveText('Signed in successfully.');

  await page.locator('#title').fill('The Hobbit');
  await page.locator('#author').fill('J.R.R. Tolkien');
  await page.getByRole('button', { name: 'Add to Library' }).click();

  await expect(page.locator('#status-message')).toHaveText('Book added to your library.');
  await expect(page.locator('#book-count')).toHaveText('1 book');
  await expect(page.locator('#book-list')).toContainText('The Hobbit');
  await expect(page.locator('#book-list')).toContainText('J.R.R. Tolkien');

  await page.getByRole('button', { name: 'Log Out' }).click();

  await expect(page.locator('#auth-box')).not.toHaveClass(/hidden/);
  await expect(page.locator('#status-message')).toHaveText('You have been logged out.');
});
