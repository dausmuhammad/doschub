import { test,expect } from '../helpers/authenticated-test.js';
import AxeBuilder from '@axe-core/playwright';
import { MEMBER_PASSWORD } from '../helpers/identity-data.js';

async function createTeam(page,name,slug) {
  await page.goto('/admin');
  await page.getByRole('link',{name:'Manage workspaces',exact:true}).click();
  await expect(page).toHaveURL(/\/admin\/workspaces$/);
  await page.getByRole('button',{name:'Create workspace',exact:true}).click();
  await page.getByLabel('Workspace name',{exact:true}).fill(name);
  await page.getByLabel('Workspace slug',{exact:true}).fill(slug);
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link').filter({has:page.getByRole('heading',{name,exact:true})}).click();
  await expect(page.getByRole('heading',{level:1,name,exact:true})).toBeVisible();
  return new URL(page.url()).pathname;
}
async function addMember(page,base) {
  await page.goto(`${base}/members`);
  await page.getByRole('button',{name:'Add member',exact:true}).click();
  await page.getByLabel('Existing account email',{exact:true}).fill('member@phase02.invalid');
  await page.getByRole('checkbox',{name:'Author',exact:true}).check();
  const checkboxBox=await page.getByRole('checkbox',{name:'Author',exact:true}).boundingBox();
  expect(checkboxBox.width).toBeGreaterThanOrEqual(44);
  expect(checkboxBox.height).toBeGreaterThanOrEqual(44);
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('table')).toContainText('member@phase02.invalid');
  await expect(page.getByRole('table')).toContainText('Author');
}
test('creates a workspace, assigns membership, enforces restricted grants and removes access after revocation',async({page,browser})=>{
  const base=await createTeam(page,'Browser access team','browser-access');
  await addMember(page,base);
  await page.goto(`${base}/collections`);
  await page.getByRole('button',{name:'Create collection',exact:true}).click();
  await page.getByLabel('Collection name',{exact:true}).fill('Browser restricted collection');
  await page.getByLabel('Collection slug',{exact:true}).fill('browser-restricted');
  await page.getByRole('combobox',{name:'Collection owner',exact:true}).click();
  await page.getByRole('option',{name:'Synthetic administrator',exact:true}).click();
  await page.getByRole('combobox',{name:'Visibility',exact:true}).click();
  await page.getByRole('option',{name:'Restricted',exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const response=await page.evaluate(async id=>{
    const data=await (await fetch(`/api/v1/workspaces/${id}/collections?administration=true`)).json();
    return data.data.find(item=>item.slug==='browser-restricted').id;
  },base.split('/')[3]);
  expect(await page.evaluate(async id=>(await fetch(`/api/v1/collections/${id}`)).status,response)).toBe(404);
  await page.getByRole('button',{name:'Access for Browser restricted collection',exact:true}).click();
  await page.getByRole('dialog').getByLabel('Synthetic member',{exact:true}).check();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const memberContext=await browser.newContext();
  try {
    const memberPage=await memberContext.newPage();
    await memberPage.goto(`${new URL(page.url()).origin}/login`);
    await memberPage.getByLabel('Email',{exact:true}).fill('member@phase02.invalid');
    await memberPage.getByLabel('Password',{exact:true}).fill(MEMBER_PASSWORD);
    await memberPage.getByRole('button',{name:'Sign in',exact:true}).click();
    await expect(memberPage).toHaveURL(/\/$/);
    await memberPage.goto(`${new URL(page.url()).origin}${base}/collections`);
    await expect(memberPage.getByRole('table')).toContainText('Browser restricted collection');
    expect(await memberPage.evaluate(async id=>(await fetch(`/api/v1/collections/${id}`)).status,response)).toBe(200);
    await memberPage.goto(`${new URL(page.url()).origin}${base}/settings`);
    await expect(memberPage.getByRole('heading',{name:'Page not found',exact:true})).toBeVisible();
    expect(await memberPage.evaluate(async path=>(await fetch(`/api/v1/workspaces/${path.split('/')[3]}/members`)).status,base)).toBe(403);
    await page.goto(`${base}/members`);
    await page.getByRole('button',{name:'Remove Synthetic member',exact:true}).click();
    await page.getByRole('button',{name:'Confirm',exact:true}).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await memberPage.goto(`${new URL(page.url()).origin}${base}/collections`);
    await expect(memberPage.getByRole('heading',{name:'Page not found',exact:true})).toBeVisible();
    expect(await memberPage.evaluate(async id=>(await fetch(`/api/v1/collections/${id}`)).status,response)).toBe(404);
  } finally {await memberContext.close();}
});
test('owner protection, transfer, collection editing, and inactive workspace recovery are usable',async({page})=>{
  const base=await createTeam(page,'Browser ownership team','browser-ownership');
  await addMember(page,base);
  await page.getByRole('button',{name:'Remove Synthetic administrator',exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Transfer active workspace');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.goto(`${base}/settings`);
  await page.getByRole('button',{name:'Transfer ownership',exact:true}).click();
  await page.getByRole('combobox',{name:'New workspace owner',exact:true}).click();
  await page.getByRole('option',{name:'Synthetic member',exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button',{name:'Deactivate workspace',exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('note').filter({hasText:'Workspace inactive'})).toBeVisible();
  await page.getByRole('button',{name:'Activate workspace',exact:true}).click();
  await page.getByRole('button',{name:'Confirm',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Deactivate workspace',exact:true})).toBeVisible();
});
test('workspace forms and pages fit supported widths in both themes and pass axe checks',async({page})=>{
  test.setTimeout(240000);
  const base=await createTeam(page,'Browser visual team','browser-visual');
  for(const theme of ['light','dark']) for(const width of [320,768,1440]) {
    await page.addInitScript(value=>localStorage.setItem('docshub-theme',value),theme);
    await page.setViewportSize({width,height:1000});
    for(const route of ['/admin/workspaces','/studio/workspaces',base,`${base}/members`,`${base}/collections`,`${base}/settings`]) {
      await page.goto(route);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
    }
    await page.screenshot({path:`evidence/phase-03/workspace-${theme}-${width}.png`,fullPage:true});
    await page.goto(`${base}/collections`);
    await page.getByRole('button',{name:'Create collection',exact:true}).click();
    await expect(page.getByLabel('Collection name',{exact:true})).toBeFocused();
    expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
    const visibility=page.getByRole('combobox',{name:'Visibility',exact:true});
    await visibility.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.getByRole('option',{name:'Workspace',exact:true})).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('option',{name:'Restricted',exact:true})).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(visibility).toContainText('Restricted');
    await expect(visibility).toBeFocused();
    await visibility.click();
    expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
    await page.screenshot({path:`evidence/phase-03/ui-followup/select-${theme}-${width}.png`,fullPage:true});
    await page.keyboard.press('Escape');
    await expect(visibility).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button',{name:'Create collection',exact:true})).toBeFocused();
  }
});
test('DocsHub favicon loads and Browse actions have room beside workspace information',async({page,request})=>{
  const icon=await request.get('/icon.svg');
  expect(icon.status()).toBe(200);
  expect(icon.headers()['content-type']).toContain('image/svg+xml');
  expect(await icon.text()).toContain('viewBox="0 0 32 32"');
  for(const theme of ['light','dark']) for(const width of [320,768,1440]) {
    await page.addInitScript(value=>localStorage.setItem('docshub-theme',value),theme);
    await page.setViewportSize({width,height:1000});
    for(const route of ['/','/studio']) {
      await page.goto(route);
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href',/icon\.svg/);
      const prompt=page.locator('.workspace-prompt');
      const panel=await prompt.locator(':scope > :first-child').boundingBox();
      const browse=prompt.getByRole('link',{name:'Browse workspaces',exact:true});
      const action=await browse.boundingBox();
      expect(action.y-(panel.y+panel.height)).toBeGreaterThanOrEqual(16);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.screenshot({path:`evidence/phase-03/ui-followup/${route==='/' ? 'portal' : 'studio'}-${theme}-${width}.png`,fullPage:true});
      await browse.click();
      await expect(page).toHaveURL(/\/studio\/workspaces$/);
    }
  }
});

test('workspace titles follow page permissions and do not expose hidden names after membership revocation',async({page,browser})=>{
  const name='Metadata private team';
  const base=await createTeam(page,name,'metadata-private');
  for(const [suffix,section] of [['','Overview'],['/collections','Collections'],['/members','Members'],['/settings','Settings']]) {
    await page.goto(`${base}${suffix}`);
    await expect(page).toHaveTitle(`${name} · ${section} · DocsHub`);
  }
  const origin=new URL(page.url()).origin;
  const anonymous=await browser.newContext();
  const memberContext=await browser.newContext();
  try {
    const response=await anonymous.request.get(`${origin}${base}`,{maxRedirects:0});
    expect(await response.text()).not.toContain(name);
    const member=await memberContext.newPage();
    await member.goto(`${origin}/login`);
    await member.getByLabel('Email',{exact:true}).fill('member@phase02.invalid');
    await member.getByLabel('Password',{exact:true}).fill(MEMBER_PASSWORD);
    await member.getByRole('button',{name:'Sign in',exact:true}).click();
    await expect(member).toHaveURL(/\/$/);
    await member.goto(`${origin}${base}`);
    await expect(member.getByRole('heading',{name:'Page not found',exact:true})).toBeVisible();
    await expect(member).toHaveTitle('DocsHub');
    await addMember(page,base);
    await member.goto(`${origin}${base}`);
    await expect(member).toHaveTitle(`${name} · Overview · DocsHub`);
    await member.goto(`${origin}${base}/collections`);
    await expect(member).toHaveTitle(`${name} · Collections · DocsHub`);
    for(const suffix of ['/settings','/members']) {
      await member.goto(`${origin}${base}${suffix}`);
      await expect(member.getByRole('heading',{name:'Page not found',exact:true})).toBeVisible();
      await expect(member).toHaveTitle('DocsHub');
    }
    await page.goto(`${base}/members`);
    await page.getByRole('button',{name:'Remove Synthetic member',exact:true}).click();
    await page.getByRole('button',{name:'Confirm',exact:true}).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await member.goto(`${origin}${base}`);
    await expect(member.getByRole('heading',{name:'Page not found',exact:true})).toBeVisible();
    await expect(member).toHaveTitle('DocsHub');
    const hidden=await memberContext.request.get(`${origin}${base}`,{maxRedirects:0});
    expect(await hidden.text()).not.toContain(name);
  } finally {await anonymous.close();await memberContext.close();}
});
