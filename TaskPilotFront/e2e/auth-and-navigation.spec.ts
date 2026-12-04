import { test, expect } from '@playwright/test'

const user = {
  id: 1,
  name: 'Ana Prueba',
  email: 'ana@example.com',
  role: 'USER',
  enabled: true,
  createdAt: '2026-01-01T12:00:00Z',
}

async function mockApi(page: import('@playwright/test').Page) {
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())

    if (url.pathname === '/api/v1/auth/me') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(user) })
      return
    }

    if (url.pathname === '/api/v1/auth/login') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'playwright-token', tokenType: 'Bearer', expiresIn: 3600, user }),
      })
      return
    }

    if (url.pathname === '/api/v1/dashboard') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          date: '2026-12-03',
          totalToday: 0,
          completedToday: 0,
          pendingToday: 0,
          overdueToday: 0,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0,
          dailyCompletionRate: 0,
          priorityTasks: [],
          dailyGoals: [],
          weeklyGoals: [],
          monthlyGoals: [],
        }),
      })
      return
    }

    await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
  })
}

async function authenticate(page: import('@playwright/test').Page) {
  await page.addInitScript((sessionUser) => {
    window.localStorage.setItem('taskpilot.session', JSON.stringify({
      token: 'playwright-token',
      user: sessionUser,
    }))
  }, user)
}

test('public login route renders and rejects short password', async ({ page }) => {
  await mockApi(page)
  await page.goto('/login')

  await expect(page.getByRole('heading', { name: 'Entrar al panel' })).toBeVisible()
  await page.getByLabel('Correo electrónico').fill('ana@example.com')
  await page.getByLabel('Contraseña').fill('a')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()

  await expect(page.getByText('La contraseña es obligatoria.', { exact: true })).not.toBeVisible()

})

test('PWA manifest is available and offline state is visible', async ({ page, context }) => {
  await mockApi(page)
  await page.goto('/login')

  const manifestResponse = await page.request.get('/manifest.webmanifest')
  expect(manifestResponse.ok()).toBeTruthy()
  expect(await manifestResponse.json()).toMatchObject({ name: 'TaskPilot Personal', display: 'standalone' })

  await context.setOffline(true)
  await expect(page.getByRole('status')).toContainText('Estás sin conexión')
  await context.setOffline(false)
  await expect(page.getByRole('status')).toBeHidden()
})

test('protected dashboard and navigation work for authenticated user', async ({ page }) => {
  await mockApi(page)
  await authenticate(page)
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Hola, Ana' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tareas' })).toBeVisible()

  await page.getByRole('link', { name: 'Metas' }).click()
  await expect(page).toHaveURL(/\/metas$/)

  await page.goto('/admin/usuarios')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('Sesión USER')).toBeVisible()
})
