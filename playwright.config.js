const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  reporter: [['html', { outputFolder: 'playwright-report' }]],
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:3006',
    headless: true,
  },
  webServer: {
    command: 'node ./bin/www',
    url: 'http://127.0.0.1:3006',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
