import { setupBrowser, setupDriver } from '@testplane/wdio-utils/node'

// Install once before parallel Chrome sessions start sharing the same cache.
const chrome = [{ browserName: 'chrome' }]
await setupBrowser({}, chrome)
await setupDriver({}, chrome)
