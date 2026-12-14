"""Read-only regression check after authenticating as the named LUJJA owner.

Run `lovable auth-session --json --user <owner uuid>` separately, then
`python3 src/test/admin-invitation.browser.py`. Screenshots stay outside source.
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context


async def main():
    screenshots = Path('/tmp/browser/admin-invitation')
    screenshots.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={'width': 430, 'height': 786})
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))

        await page.goto('http://localhost:8080/admin-setup', wait_until='domcontentloaded')
        await expect(page.get_by_role('main').get_by_role('link', name='Admin', exact=True)).to_be_visible(timeout=30000)
        await expect(page.get_by_role('button', name='Accept invitation', exact=True)).to_have_count(0)
        await page.get_by_role('main').get_by_role('link', name='Admin', exact=True).click()
        await page.wait_for_url('**/admin')
        main = page.get_by_role('main')
        await expect(main.get_by_text('admin.lujja@gmail.com', exact=True)).to_be_visible(timeout=30000)
        await expect(main.get_by_text('LUJJA · Super Admin', exact=True)).to_be_visible()
        await expect(main.get_by_role('button', name='Admin team', exact=True)).to_be_visible()
        await expect(main.get_by_role('button', name='Settings', exact=True)).to_be_visible()
        await page.screenshot(path=str(screenshots / 'dashboard.png'))

        await main.get_by_role('button', name='Admin team', exact=True).click()
        role_row = main.get_by_role('row').filter(has_text='admin.lujja@gmail.com')
        await expect(role_row).to_have_count(1)
        await expect(role_row.get_by_role('cell', name='super_admin', exact=True)).to_be_visible()
        await expect(main.get_by_text('admin.lujja@gmail.com · Accepted', exact=True)).to_be_visible()
        await expect(main.get_by_text('damin.lujja@gmail.com', exact=False)).to_have_count(0)
        await page.screenshot(path=str(screenshots / 'team.png'))

        await main.get_by_role('button', name='Settings', exact=True).click()
        await expect(main.locator('input[name="name"]')).to_be_visible()
        await page.screenshot(path=str(screenshots / 'settings.png'))
        assert not errors, f'Unexpected runtime errors: {len(errors)}'
        print('PASS: existing verified owner reaches Super Admin dashboard, stored role, accepted invitation and settings.')
        await browser.close()


asyncio.run(main())