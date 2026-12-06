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
  let savedGoal: Record<string, unknown> | null = null
  let savedTask: Record<string, unknown> | null = null

  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())
    const method = route.request().method()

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

    if (url.pathname === '/api/v1/goals' && method === 'POST') {
      const input = route.request().postDataJSON() as Record<string, unknown>
      savedGoal = {
        id: 8,
        ...input,
        description: input.description || null,
        status: 'ACTIVE',
        completedAt: null,
        progress: 0,
        totalTasks: 0,
        completedTasks: 0,
        overdue: false,
        tasks: [],
        createdAt: '2026-12-04T12:00:00Z',
        updatedAt: '2026-12-04T12:00:00Z',
      }
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(savedGoal) })
      return
    }

    if (url.pathname === '/api/v1/goals' && method === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(savedGoal ? [savedGoal] : []) })
      return
    }

    if (url.pathname.match(/^\/api\/v1\/goals\/\d+\/tasks\/\d+$/) && method === 'POST') {
      const goal = savedGoal as (Record<string, unknown> & { tasks: Record<string, unknown>[] }) | null
      if (goal && savedTask) {
        savedGoal = {
          ...goal,
          tasks: [{
            id: savedTask.id,
            title: savedTask.title,
            status: savedTask.status,
            priority: savedTask.priority,
            dueDate: savedTask.dueDate,
          }],
          totalTasks: 1,
          completedTasks: 0,
          progress: 0,
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(savedGoal) })
      } else {
        await route.fulfill({ status: 404, contentType: 'application/json', body: '{}' })
      }
      return
    }

    if (url.pathname === '/api/v1/reports/daily') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ date: '2026-12-04', scheduled: 0, completed: 0, pending: 0, overdue: 0, completionRate: 0, goals: [] }),
      })
      return
    }

    if (url.pathname === '/api/v1/reports/weekly') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ startDate: '2026-11-30', endDate: '2026-12-06', completed: 0, pending: 0, overdue: 0, completionRate: 0, days: [], goals: [] }),
      })
      return
    }

    if (url.pathname === '/api/v1/reports/monthly') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ startDate: '2026-12-01', endDate: '2026-12-31', created: 0, completed: 0, pending: 0, overdue: 0, completionRate: 0, days: [], categories: [], goals: [] }),
      })
      return
    }

    if (url.pathname === '/api/v1/history') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }),
      })
      return
    }

    if (url.pathname === '/api/v1/tasks') {
      if (method === 'POST') {
        const input = route.request().postDataJSON() as Record<string, unknown>
        savedTask = {
          id: 15,
          ...input,
          dueDate: input.dueDate || null,
          status: 'PENDING',
          category: null,
          completedAt: null,
          createdAt: '2026-12-04T12:00:00Z',
          updatedAt: '2026-12-04T12:00:00Z',
        }
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(savedTask) })
        return
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }),
      })
      return
    }

    if (url.pathname === '/api/v1/calendar') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ month: '2026-12', from: '2026-12-01', to: '2026-12-31', taskCount: 0, days: Array.from({ length: 31 }, (_, index) => ({ date: `2026-12-${String(index + 1).padStart(2, '0')}`, taskCount: 0, tasks: [] })) }),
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
  await page.getByLabel('Contraseña').fill('a'.repeat(73))
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()

  await expect(page.getByText('La contraseña no puede superar los 72 caracteres.', { exact: true })).toBeVisible()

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

test('functional modules render for authenticated user', async ({ page }) => {
  await mockApi(page)
  await authenticate(page)

  const routes = [
    ['/tareas', 'Tu lista de tareas'],
    ['/categorias', 'Categorías de tareas'],
    ['/metas', 'Metas por periodo'],
    ['/reportes', 'Tu actividad en perspectiva'],
    ['/historial', 'Actividad registrada'],
    ['/calendario', 'Tareas por fecha'],
  ] as const

  for (const [route, heading] of routes) {
    await page.goto(route)
    await expect(page).toHaveURL(new RegExp(`${route}$`))
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  }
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
  await expect(page.getByRole('contentinfo').getByText('Tu espacio de trabajo')).toBeVisible()
})

test('a task can be created from a goal and is linked automatically', async ({ page }) => {
  await mockApi(page)
  await authenticate(page)
  await page.goto('/metas')

  await page.getByRole('button', { name: /Crear una meta/ }).click()
  await page.getByLabel('Nombre de la meta *').fill('Terminar el curso')
  await page.getByRole('button', { name: /Crear meta y continuar/ }).click()

  await expect(page.getByLabel('Nombre de la tarea')).toBeVisible()
  await page.getByLabel('Nombre de la tarea').fill('Leer el primer capítulo')
  await page.getByRole('button', { name: /Crear y agregar a esta meta/ }).click()

  await expect(page.getByRole('status')).toContainText('Tarea “Leer el primer capítulo” agregada a “Terminar el curso”.')
  await expect(page.getByText('Leer el primer capítulo', { exact: true })).toBeVisible()
  await expect(page.getByText('0 de 1 completadas')).toBeVisible()
})
