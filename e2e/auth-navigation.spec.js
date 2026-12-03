import { test, expect } from '@playwright/test';

test.describe('E2E - Flujo de navegación, autenticación con 2FA y cierre de sesión', () => {
  test('un socio navega desde Home a Login, alterna con Registro, inicia sesión con 2FA y cierra sesión', async ({ page }) => {
    const usuarioMock = {
      id: 101,
      name: 'Sofía',
      lastname: 'Martínez',
      email: 'sofia.e2e@fitapp.com',
      dni: '40999888',
      role: 'user',
      category: 'Inicial',
      status: true,
      isEmailVerified: true,
    };

    // Interceptamos las llamadas a la API para que el test E2E sea determinístico
    // y no dependa de tener MySQL ni un servidor SMTP activos
    await page.route('**/api/branches*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          branches: [
            {
              id: 1,
              name: 'Sede Centro',
              address: 'Av. Siempreviva 742',
              phone: '11-5555-1234',
              status: true,
            },
          ],
        }),
      });
    });

    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Código de verificación enviado al correo',
          requiresTwoFactor: true,
          email: usuarioMock.email,
        }),
      });
    });

    await page.route('**/api/auth/verify-2fa', async (route) => {
      const payload = route.request().postDataJSON();
      if (payload?.code === '654321') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Inicio de sesión exitoso',
            user: usuarioMock,
          }),
        });
      } else {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            message: 'Código de verificación inválido o expirado',
          }),
        });
      }
    });

    // 1. Abrir la aplicación en Home (/)
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'FitApp Premium' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();

    // 2. Navegar a /login desde la barra de navegación
    await page.getByRole('link', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Bienvenido nuevamente' })).toBeVisible();

    // 3. Alternar a modo Registro y volver a Login
    await page.getByRole('button', { name: 'Regístrate' }).click();
    await expect(page.getByRole('heading', { name: 'Crear cuenta' })).toBeVisible();
    await expect(page.getByLabel('DNI *')).toBeVisible();

    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page.getByRole('heading', { name: 'Bienvenido nuevamente' })).toBeVisible();

    // 4. Completar credenciales y enviar formulario de login
    await page.getByLabel('Correo electrónico').fill(usuarioMock.email);
    await page.getByLabel('Contraseña').fill('PasswordSegura123');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();

    // 5. Verificar paso de autenticación 2FA en pantalla
    await expect(page.getByRole('heading', { name: 'Verificación 2FA' })).toBeVisible();
    await page.getByLabel('Código de 6 dígitos').fill('654321');
    await page.getByRole('button', { name: 'Verificar' }).click();

    // 6. Confirmar redirección a Home con sesión iniciada y enlaces de socio visibles
    await expect(page.getByText('¡Verificación exitosa! Redirigiendo...')).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    const navbar = page.getByRole('navigation');
    await expect(navbar.getByRole('link', { name: 'Turnos' })).toBeVisible();
    await expect(navbar.getByRole('link', { name: 'Cuotas' })).toBeVisible();
    await expect(navbar.getByRole('link', { name: 'Mi Perfil' })).toBeVisible();
    await expect(navbar.getByRole('button', { name: 'Cerrar Sesión' })).toBeVisible();

    // 7. Cerrar sesión y validar que la barra vuelva al estado sin autenticar
    await navbar.getByRole('button', { name: 'Cerrar Sesión' }).click();
    await expect(navbar.getByRole('link', { name: 'Ingresar' })).toBeVisible();
    await expect(navbar.getByRole('button', { name: 'Cerrar Sesión' })).not.toBeVisible();
  });
});
