const assert = require('node:assert')
const WebDriver = require('@testplane/webdriver')
const command = require('@testplane/webdriver').command

assert.equal(typeof WebDriver.command, 'function')
assert.equal(typeof command, 'function')

;(async () => {
    const client = await WebDriver.newSession({
        capabilities: {
            browserName: 'chrome',
            'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }
        }
    })

    await client.navigateTo('data:text/html,<title>WDIO client</title>')
    assert.equal(await client.getTitle(), 'WDIO client')
    await client.deleteSession()
})().then(
    () => {
        console.log('WebDriver CJS Test Passed!')
        process.exit(0)
    },
    (err) => {
        console.log('WebDriver CJS Test Failed!', err)
        process.exit(1)
    }
)
