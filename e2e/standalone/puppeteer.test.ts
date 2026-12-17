import { expect, test } from 'vitest'
import { remote } from '@testplane/webdriverio'

test('keeps the Puppeteer API on a Classic Chrome session', async () => {
    const browser = await remote({ capabilities: {
        browserName: 'chrome',
        'wdio:enforceWebDriverClassic': true,
        'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }
    } })
    try {
        const pptr = await browser.getPuppeteer()
        expect(await browser.getPuppeteer()).toBe(pptr)
        expect(pptr.isConnected()).toBe(true)
        const context = await pptr.createIncognitoBrowserContext()
        try {
            const page = await context.newPage()
            expect(page.browserContext().isIncognito()).toBe(true)
            await page.waitForTimeout(0)
        } finally {
            await context.close()
        }
        await browser.reloadSession()
        expect(pptr.isConnected()).toBe(false)
        expect((await browser.getPuppeteer()).isConnected()).toBe(true)
    } finally {
        await browser.deleteSession()
    }
})
