import { expect, test } from 'vitest'
import puppeteer from 'puppeteer-core/package.json' with { type: 'json' }
import status from '../src/commands/status.js'

test('reports the installed Puppeteer version without depending on its entrypoint layout', async () => {
    expect(await status()).toEqual({ message: '', ready: true, puppeteerVersion: puppeteer.version })
})
