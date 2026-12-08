import { expect, test } from 'vitest'
import { remote } from '@testplane/webdriverio'
import { startTestPages } from '../__fixtures__/pages.js'

test('can reconnect to a WebDriver BiDi session', async () => {
    const browser = await remote({
        capabilities: {
            browserName: 'chrome',
            'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }
        }
    })
    try {
        expect((await browser.browsingContextGetTree({})).contexts).toHaveLength(1)
        const original = browser.sessionId
        await browser.reloadSession()
        expect(browser.sessionId).not.toBe(original)
        expect((await browser.browsingContextGetTree({})).contexts).toHaveLength(1)

        const pages = await startTestPages()
        try {
            await browser.url(pages.url)
            expect(await browser.getTitle()).toBe('WebdriverJS Testpage')
            expect(await browser.$('h1').getText()).toBe('WebdriverJS Testpage')
        } finally {
            await pages.close()
        }
    } finally {
        await browser.deleteSession()
    }
})
