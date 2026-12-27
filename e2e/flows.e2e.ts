import { expect, test, type Page } from '@playwright/test'

/** Entra a la demo como alguien que ya vio la bienvenida. */
async function enterDemo(page: Page) {
  // Sin clima real: las pruebas no dependen de internet
  await page.route('https://api.open-meteo.com/**', (route) => route.abort())
  await page.addInitScript(() => localStorage.setItem('fragapp:bienvenida', '1'))
  await page.goto('/login?demo')
  await page.locator('.welcome').click() // saltea la animación
  await page.getByRole('button', { name: 'Probar sin cuenta' }).click()
  await expect(page.getByRole('heading', { name: 'Mi colección' })).toBeVisible()
  const splash = page.locator('.welcome')
  if (await splash.isVisible()) await splash.click()
  await expect(splash).toBeHidden()
}

/** La pantalla principal que está a la vista (las otras tres esperan al costado). */
const screen = (page: Page) => page.locator('.pager__screen:not([inert])')

const tab = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { name })

test('la demo no se ofrece sin su enlace', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Continuar con Google' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Probar sin cuenta' })).toHaveCount(0)
})

test('la demo muestra una colección con perfumes', async ({ page }) => {
  await enterDemo(page)
  await expect(screen(page).locator('.perfume-card')).toHaveCount(6)
})

test('se pueden agregar varios perfumes de la lista', async ({ page }) => {
  await enterDemo(page)
  await tab(page, 'Perfil').click()
  await tab(page, 'Colección').click()
  await page.getByRole('button', { name: 'Abrir acciones rápidas' }).click()
  await page.getByRole('button', { name: 'Agregar', exact: true }).click()
  await page.getByRole('link', { name: 'Agregar varios de una vez' }).click()

  await page.locator('.pick input:not(:disabled)').first().check()
  await page.getByRole('button', { name: 'Agregar 1' }).click()
  await expect(screen(page).locator('.perfume-card')).toHaveCount(7)
})

test('lo usado hoy queda en el Diario', async ({ page }) => {
  await enterDemo(page)
  await tab(page, 'Hoy').click()
  await screen(page).getByRole('button', { name: 'Lo uso hoy' }).click()
  await expect(screen(page).getByText('Anotado para hoy')).toBeVisible()
  await tab(page, 'Diario').click()
  await expect(screen(page).locator('li.card')).toHaveCount(1)
})

test('en Combinar se busca, se eligen dos y Volver regresa a la lista', async ({
  page,
}) => {
  await enterDemo(page)
  await page.getByRole('button', { name: 'Abrir acciones rápidas' }).click()
  await page.getByRole('button', { name: 'Combinar' }).click()
  // El de Combinar: el de la colección puede seguir en pantalla mientras carga
  const search = page.locator('.combine__search')
  await search.fill('khamrah')
  await expect(page.locator('.combine__row:has(small)')).toHaveCount(1)
  await page.locator('.combine__row:has(small)').click()
  await page.locator('.combine__row:has(small)').first().click()
  await expect(page.locator('.combine__verdict')).toBeVisible()
  await page.getByRole('link', { name: 'Volver' }).click()
  await expect(page).toHaveURL(/\/combinar$/)
})

test('se comporta como app: sin selección de texto ni menú del navegador', async ({
  page,
}) => {
  await enterDemo(page)
  const link = tab(page, 'Hoy')
  await expect(link).toHaveCSS('user-select', 'none')
  const blocked = await link.evaluate(
    (el) =>
      !el.dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
      ),
  )
  expect(blocked).toBe(true)
  await expect(page.getByRole('searchbox').first()).toHaveCSS('user-select', 'text')
  await expect(page.locator('html')).toHaveCSS('touch-action', 'pan-x pan-y')
})

test('en Preguntas frecuentes se busca y se abre una respuesta', async ({ page }) => {
  await enterDemo(page)
  await tab(page, 'Perfil').click()
  await page.getByRole('link', { name: 'Preguntas frecuentes' }).click()
  await page.getByPlaceholder('Buscar una pregunta').fill('cuantos perfumes cargar')
  await expect(page.locator('.faq details')).toHaveCount(1)
  await page.locator('.faq summary').click()
  await expect(page.getByText('No hay un tope en tu colección')).toBeVisible()
})

test('se puede opinar y corregir un perfume', async ({ page }) => {
  await enterDemo(page)
  await tab(page, 'Hoy').click()
  const name = screen(page).locator('.today__name')
  const first = await name.innerText()
  await screen(page).getByRole('button', { name: 'No era para hoy' }).click()
  await expect(name).not.toHaveText(first)

  await tab(page, 'Colección').click()
  await screen(page).locator('.perfume-card').first().click()
  await page.getByText('¿No coincide con tu perfume?').click()
  await page.locator('.correction .chip', { hasText: 'Liviano' }).click()
  await page.getByRole('button', { name: 'Guardar para mí' }).click()
  await expect(page.getByText('Lo estás viendo con tus datos')).toBeVisible()
  await expect(page.locator('.detail .intensity')).toContainText('Liviano')
})

test('la colección se puede ordenar por intensidad', async ({ page }) => {
  await enterDemo(page)
  await screen(page).getByRole('button', { name: 'Más filtros' }).click()
  await page.getByRole('button', { name: 'Por intensidad' }).click()
  await page.getByRole('button', { name: 'Listo' }).click()
  const labels = screen(page).locator('.perfume-card .intensity__label b')
  await expect(labels.first()).toHaveText('Liviano')
  await expect(labels.last()).toHaveText('Pesado')
})

test('las cuatro pantallas principales abren', async ({ page }) => {
  await enterDemo(page)
  for (const [name, title] of [
    ['Hoy', 'Hoy'],
    ['Diario', 'Diario'],
    ['Perfil', 'Perfil'],
    ['Colección', 'Mi colección'],
  ]) {
    await tab(page, name).click()
    await expect(
      screen(page).getByRole('heading', { name: title, level: 1 }),
    ).toBeVisible()
  }
})

test('se marca un dupe en Mi frasco y se ve en la colección', async ({ page }) => {
  await enterDemo(page)
  await screen(page).locator('.perfume-card').first().click()
  await page.getByRole('button', { name: 'Dupe', exact: true }).click()
  await expect(
    page.getByPlaceholder('¿A qué perfume hace referencia? (opcional)'),
  ).toBeVisible()
  await tab(page, 'Colección').click()
  await expect(screen(page).locator('.perfume-card__dupe')).toHaveCount(1)
})

test('en Hoy se elige Ahora o Noche, y de noche solo Ahora', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 26, 12))
  await enterDemo(page)
  await tab(page, 'Hoy').click()
  for (const name of ['Noche', 'Ahora']) {
    await screen(page).getByRole('button', { name, exact: true }).click()
    await expect(screen(page).locator('.today__pick')).toBeVisible()
  }

  await page.clock.setFixedTime(new Date(2026, 11, 26, 23))
  await tab(page, 'Colección').click()
  await page.reload()
  await tab(page, 'Hoy').click()
  await expect(screen(page).getByRole('button', { name: 'Ahora' })).toBeVisible()
  await expect(screen(page).getByRole('button', { name: 'Noche' })).toHaveCount(0)
})

test('en la carga manual se eligen acordes y dibujo tocando', async ({ page }) => {
  await enterDemo(page)
  await page.getByRole('button', { name: 'Abrir acciones rápidas' }).click()
  await page.getByRole('button', { name: 'Agregar', exact: true }).click()
  await page.getByRole('button', { name: /manual/i }).click()

  await page.getByRole('button', { name: 'vainilla', exact: true }).click()
  await expect(page.locator('input[name=acordes]')).toHaveValue('vainilla')
  await page.locator('.look summary').click()
  await page.getByRole('button', { name: 'Corazón' }).click()
  await expect(page.getByRole('button', { name: 'Corazón' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('el perfume solo y la combinación se anotan por separado', async ({ page }) => {
  await enterDemo(page)
  await tab(page, 'Hoy').click()
  await screen(page).getByRole('button', { name: 'Lo uso hoy' }).click()
  await expect(screen(page).getByText('Anotado para hoy')).toBeVisible()
  await screen(page).getByText('Combinación sugerida').click()
  await screen(page).getByRole('button', { name: 'Uso la combinación hoy' }).click()
  await tab(page, 'Diario').click()
  await expect(screen(page).locator('li.card')).toHaveCount(2)
  await expect(screen(page).locator('li.card').filter({ hasText: ' + ' })).toHaveCount(1)
})
