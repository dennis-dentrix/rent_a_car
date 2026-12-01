import { expect, test } from '@playwright/test'

// The seeded local rental company (supabase/seed.sql).
const COMPANY = { email: 'operator@example.test', password: 'Passw0rd!local' }

// A one-pixel PNG, enough for the storage to take as a picture.
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)
const picture = (name) => ({ name, mimeType: 'image/png', buffer: PIXEL })

test.use({ viewport: { width: 1440, height: 900 }, isMobile: false })

test('a company adds a car, its photos and mileage, and pins where it is', async ({ page }) => {
  // The `API-` start lets the database tests clear it away with their own rows.
  const plate = `API-UI-${Date.now().toString(36).toUpperCase()}`
  await page.goto('/auth?next=/console/fleet')
  await page.getByLabel('Email').fill(COMPANY.email)
  await page.getByLabel('Password', { exact: true }).fill(COMPANY.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  await page.getByRole('button', { name: 'Add car' }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Registration').fill(plate)
  await form.getByLabel('Chassis number').fill(`${plate}-CHASSIS`)
  await form.getByLabel('Class').selectOption({ index: 1 })
  await form.getByRole('button', { name: 'Add car', exact: true }).click()
  await expect(form).toBeHidden()
  await expect(page.getByText('Car added. Open it to add photos.')).toBeVisible()

  const row = page.getByRole('row').filter({ hasText: plate })
  await row.getByRole('link').first().click()
  await page.getByLabel('Add photos').setInputFiles([picture('front.png'), picture('side.png')])
  await expect(page.getByText('Not uploaded yet')).toHaveCount(2)
  await page.getByRole('button', { name: 'Upload 2 files' }).click()
  await expect(page.getByRole('button', { name: 'Remove photo' })).toHaveCount(2, {
    timeout: 20_000,
  })
  // Removing asks first, and "no" keeps the photo.
  await page.getByRole('button', { name: 'Remove photo' }).first().click()
  await page.getByRole('button', { name: 'No, keep photo' }).click()
  await expect(page.getByRole('button', { name: 'Remove photo' })).toHaveCount(2)

  await page.getByLabel('Kilometres on the odometer').fill('42000')
  await page.getByRole('button', { name: 'Add reading' }).click()
  await expect(page.getByText('Reading added.')).toBeVisible()

  await page.goto('/console/company')
  await page.getByText('Other ways to pin').filter({ visible: true }).click()
  await page
    .getByLabel('Coordinates or Google Maps address')
    .filter({ visible: true })
    .fill('-1.267, 36.81')
  await page.getByRole('button', { name: 'Show it on the map' }).click()
  await expect(page.getByRole('heading', { name: 'Is this the right spot?' })).toBeVisible()
  await page.getByRole('button', { name: 'Save this location' }).click()
  await expect(page.getByText('Location saved.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toBeVisible()
})
