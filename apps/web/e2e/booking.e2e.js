import { expect, test } from '@playwright/test'
import { listCar, unlistCar } from './local-car.js'

// The seeded local customer (supabase/seed.sql).
const CUSTOMER = { email: 'customer@example.test', password: 'Passw0rd!local' }

const dayFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
const stay = `start=${dayFromNow(30)}&end=${dayFromNow(33)}`

let car
test.beforeAll(async () => {
  car = await listCar()
})
test.afterAll(() => unlistCar(car))

// From the booking's page and back to it.
async function signAgreement(page) {
  const booking = page.url()
  await page.goto(`${booking}/agreement`)
  await page.getByLabel('I have read this agreement').check()
  await page.getByLabel('Your full name').fill('Test Renter')
  await page.getByRole('button', { name: 'Sign agreement' }).click()
  await expect(page.getByText('Signed by Test Renter.')).toBeVisible({ timeout: 20_000 })
  await page.goto(booking)
}

test('a visitor finds a car, signs in, books it, and can withdraw the request', async ({
  page,
}) => {
  await page.goto(`/cars?${stay}`)
  await page.locator(`a[href^="/book/${car}"]`).filter({ visible: true }).click()

  await page.getByLabel('Email').fill(CUSTOMER.email)
  await page.getByLabel('Password', { exact: true }).fill(CUSTOMER.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page).toHaveURL(new RegExp(`/book/${car}`))
  await expect(page.getByRole('heading', { name: 'Before you book' })).toBeVisible()
  await page.getByLabel('Full name, as on your ID').fill('Test Renter')
  await page.getByLabel('Phone, with country code', { exact: true }).fill('+254700000001')
  await page.getByLabel('Home address').fill('Kileleshwa, Nairobi')
  await page.getByLabel('Emergency contact: name').fill('Test Relative')
  await page.getByLabel('Emergency contact: phone').fill('+254700000009')
  await page.getByLabel('Date of birth').fill('1990-05-04')
  await page.getByLabel('Pick up location').fill('Westlands')
  await page.getByLabel('Destination').fill('Naivasha')
  await page.getByRole('button', { name: /confirm|book/i }).click()

  // The first booking on a freshly started server takes longer than most steps.
  await expect(page).toHaveURL(/\/account\/bookings\/[0-9a-f-]{36}/, { timeout: 20_000 })
  await expect(page.getByRole('heading', { name: /^BK-/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What you agreed to' })).toBeVisible()

  await signAgreement(page)

  const open = page.getByRole('button', { name: /^(Withdraw this request|Cancel this booking)$/ })
  const confirm = page.getByRole('button', { name: /^Yes, (withdraw request|cancel booking)$/ })
  // Backing out changes nothing.
  await open.click()
  const close = page.getByRole('button', { name: 'Close without cancelling' })
  await expect(close).toBeInViewport()
  await close.click()
  await expect(confirm).toHaveCount(0)
  await open.click()
  await page.getByLabel('I chose the wrong dates').check()
  await confirm.click()
  await expect(page.getByText('Cancelled', { exact: true }).first()).toBeVisible()
  await expect(confirm).toHaveCount(0)
})

test('an old link asks for dates again instead of pricing a day that has gone', async ({
  page,
}) => {
  await page.goto('/cars?start=2020-01-01&end=2020-01-02')
  await expect(page.getByRole('button', { name: 'Where and when?' })).toBeVisible()
  await expect(page.locator(`a[href^="/book/${car}"]`)).toHaveCount(0)
})

// The page shows live cars, so a built website must render it on request.
test('a car type page opens and shows its cars', async ({ page }) => {
  const response = await page.goto('/cars/executive-sedan')
  expect(response.status()).toBe(200)
  await expect(page.locator(`a[href^="/cars/executive-sedan/${car}"]`).first()).toBeVisible()
})

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false })

  // Other dates than the booking above, which took the car for its own.
  const later = `start=${dayFromNow(60)}&end=${dayFromNow(63)}`

  test('a car is chosen and booked without leaving the search', async ({ page }) => {
    await page.goto(`/cars?${later}`)
    await page.locator(`a[href^="/cars?"][href*="car=${car}"]`).filter({ visible: true }).click()

    const panel = page.getByRole('complementary', { name: /Toyota Axio/ })
    await panel.locator(`a[href^="/book/${car}"]`).scrollIntoViewIfNeeded()
    await expect(panel.locator(`a[href^="/book/${car}"]`)).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`car=${car}`))
  })
})

test('the photo on a result card opens the car on a phone', async ({ page }) => {
  await page.goto(`/cars?start=${dayFromNow(90)}&end=${dayFromNow(93)}`)
  await page.locator(`a[href^="/cars/executive-sedan/${car}"]`).filter({ visible: true }).click()
  await expect(page).toHaveURL(new RegExp(`/cars/executive-sedan/${car}`))
})

test('the cars are one tap from the home page and on the first screen', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Cars', exact: true })
    .click()
  await expect(page).toHaveURL(/\/cars$/)
  await expect(
    page.locator(`a[href^="/cars/executive-sedan/${car}"]`).filter({ visible: true }),
  ).toBeInViewport()
})

test('a saved car is kept on the saved list', async ({ page }) => {
  await page.goto('/cars')
  const card = page
    .locator('li')
    .filter({ has: page.locator(`a[href^="/cars/executive-sedan/${car}"]`) })
  await card.getByRole('button', { name: /^Save the/ }).click()
  await page.goto('/cars?saved=1')
  await expect(page.getByRole('heading', { name: 'Saved cars' })).toBeVisible()
  await expect(
    page.locator(`a[href^="/cars/executive-sedan/${car}"]`).filter({ visible: true }),
  ).toBeVisible()
})
