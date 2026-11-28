import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ADMIN_EMAIL, ADMIN_PASSWORD, MEMBER_PASSWORD } from '../helpers/identity-data.js';

async function signIn(page, email = ADMIN_EMAIL, password = ADMIN_PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email', {exact:true}).fill(email);
  await page.getByLabel('Password', {exact:true}).fill(password);
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
}
async function signOut(page) {
  await page.getByRole('button',{name:'Account menu'}).click();
  await page.getByRole('menuitem',{name:'Sign out',exact:true}).click();
  await expect(page).toHaveURL(/\/login$/);
}

test('unauthenticated pages redirect and invalid login stays generic', async ({ page, request }) => {
  for(const route of ['/','/studio','/admin/users','/account']) {
    await page.goto(route); await expect(page).toHaveURL(/\/login$/);
  }
  expect((await request.get('/api/v1/users')).status()).toBe(401);
  await signIn(page,'unknown@phase02.invalid','incorrect');
  await expect(page.getByRole('form',{name:'Sign in',exact:true}).getByRole('alert')).toContainText('Email or password is incorrect.');
});
test('login produces an HttpOnly Secure cookie and logout clears access/cache', async ({ page, context, request }) => {
  await signIn(page); await expect(page).toHaveURL(/\/$/);
  const cookie = (await context.cookies()).find(value=>value.name==='__Host-docshub_session');
  expect(cookie.httpOnly).toBe(true); expect(cookie.secure).toBe(true); expect(cookie.sameSite).toBe('Lax');
  expect(await page.evaluate(()=>document.cookie.includes('__Host-docshub_session'))).toBe(false);
  const response = await page.goto('/admin/users');
  expect(response.headers()['cache-control']).toContain('no-store');
  await expect(page.getByRole('heading',{level:1,name:'Users',exact:true})).toBeVisible();
  await signOut(page);
  expect((await request.get('/api/v1/auth/me',{headers:{Cookie:`${cookie.name}=${cookie.value}`}})).status()).toBe(401);
  await page.goto('/admin/users'); await expect(page).toHaveURL(/\/login$/);
  await signIn(page,'member@phase02.invalid',MEMBER_PASSWORD); await expect(page).toHaveURL(/\/$/);
  expect((await page.goto('/admin/users')).status()).toBe(404);
});
test('member cannot access admin HTML/API or use a forged role cookie', async ({ page, context }) => {
  await signIn(page,'member@phase02.invalid',MEMBER_PASSWORD); await expect(page).toHaveURL(/\/$/);
  await context.addCookies([{name:'role',value:'platform_admin',url:process.env.PLAYWRIGHT_BASE_URL}]);
  expect(await page.evaluate(async()=>(await fetch('/api/v1/users',{cache:'no-store'})).status)).toBe(403);
  expect((await page.goto('/admin')).status()).toBe(404);
  await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
});
test('forced password change and account session revocation work in the browser', async ({ page }) => {
  await signIn(page); await expect(page).toHaveURL(/\/$/); await page.goto('/admin/users');
  await page.getByRole('button',{name:'Create account',exact:true}).click();
  await page.getByLabel('Name',{exact:true}).fill('Browser managed account');
  await page.getByLabel('Email',{exact:true}).fill('managed@phase02.invalid');
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  const temporary = await page.locator('#temporary-password').inputValue();
  expect(temporary.length).toBe(43);
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await signOut(page);
  await signIn(page,'managed@phase02.invalid',temporary);
  await expect(page).toHaveURL(/\/account\/password$/);
  await page.goto('/'); await expect(page).toHaveURL(/\/account\/password$/);
  await page.getByLabel('Current password',{exact:true}).fill(temporary);
  await page.getByLabel('New password',{exact:true}).fill('Browser changed synthetic password 02!');
  await page.getByLabel('Confirm new password',{exact:true}).fill('Browser changed synthetic password 02!');
  await page.getByRole('button',{name:'Change password',exact:true}).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('button',{name:'Revoke current session'}).click();
  await expect(page).toHaveURL(/\/login$/);
});
test('admin last-account protection and readonly role catalog are visible', async ({ page }) => {
  await signIn(page); await expect(page).toHaveURL(/\/$/); await page.goto('/admin/users');
  await page.getByRole('button',{name:`Deactivate ${ADMIN_EMAIL}`,exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('At least one active administrator');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('button',{name:`Roles for ${ADMIN_EMAIL}`,exact:true}).click();
  const memberRole=page.getByRole('checkbox',{name:'Member',exact:true});
  await expect(memberRole).toBeChecked();
  await memberRole.focus();
  await page.keyboard.press('Space');
  await expect(memberRole).not.toBeChecked();
  await page.keyboard.press('Space');
  await expect(memberRole).toBeChecked();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.goto('/admin/roles'); await expect(page.getByRole('table')).toContainText('Platform administrator');
  await expect(page.getByRole('table')).toContainText('Workspace administrator');
});
test('login, account and identity administration are usable at 320px in both themes', async ({ page }) => {
  await page.setViewportSize({width:320,height:1000});
  for(const theme of ['light','dark']) {
    await page.addInitScript(value=>localStorage.setItem('docshub-theme',value),theme);
    await page.goto('/login');
    let result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
    await signIn(page); await expect(page).toHaveURL(/\/$/);
    for(const route of ['/account','/account/password','/admin/users','/admin/roles']) {
      await page.goto(route);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      expect(result.violations).toEqual([]);
    }
    await signOut(page);
  }
});
test('cross-site login and state changes are rejected without trusting client identity fields', async ({ page, request }) => {
  expect((await request.post('/api/v1/auth/login',{headers:{Origin:'https://attacker.invalid'},data:{email:ADMIN_EMAIL,password:ADMIN_PASSWORD}})).status()).toBe(403);
  await signIn(page); await expect(page).toHaveURL(/\/$/);
  const response = await page.evaluate(async()=>{
    const result=await fetch('/api/v1/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'spoof@phase02.invalid',display_name:'Spoof',role:'platform_admin'})});
    return {status:result.status,body:await result.json()};
  });
  expect(response.status).toBe(403); expect(response.body.error.code).toBe('CSRF_REJECTED');
});

test('account dialogs return focus to their opener after Escape, Cancel, close and successful saves',async({page})=>{
  await signIn(page);await expect(page).toHaveURL(/\/$/);await page.goto('/admin/users');
  const create=page.getByRole('button',{name:'Create account',exact:true});
  await create.focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(create).toBeFocused();
  await create.click();
  await page.getByLabel('Name',{exact:true}).fill('Focus restoration account');
  await page.getByLabel('Email',{exact:true}).fill('focus@phase03.invalid');
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog').getByText('Shown once in this dialog.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await expect(create).toBeFocused();
  const edit=page.getByRole('button',{name:'Edit focus@phase03.invalid',exact:true});
  await edit.click();await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(edit).toBeFocused();
  await edit.click();await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  await expect(edit).toBeFocused();
  await edit.click();await page.getByLabel('Name',{exact:true}).fill('Focus restoration updated');
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('table')).toContainText('Focus restoration updated');
  await expect(edit).toBeFocused();
  const roles=page.getByRole('button',{name:'Roles for focus@phase03.invalid',exact:true});
  await roles.click();await page.keyboard.press('Escape');
  await expect(roles).toBeFocused();
  const reset=page.getByRole('button',{name:'Reset password for focus@phase03.invalid',exact:true});
  await reset.click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await expect(reset).toBeFocused();
});
