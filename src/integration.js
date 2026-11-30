/* LOKI_FEAST x LOKI_AUTH — same-origin, cookie-backed Creator integration. */
(function (root) {
  'use strict';
  const API = '/auth-api';
  const state = {
    user: null, creator: null, csrf: '', csrfPromise: null, ready: false,
    publicContent: { recipes: [], collections: [], profile: null },
    recipeStatus: new Map(), collectionStatus: new Map()
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const data = x => x && x.data ? x.data : {};
  const $ = (sel, host) => (host || document).querySelector(sel);
  function notice(message, bad) { if (typeof root.toast === 'function') root.toast(message, bad ? 'bad' : ''); }

  async function getCsrf(force) {
    if (force) state.csrf = '';
    if (state.csrf) return state.csrf;
    if (!state.csrfPromise) state.csrfPromise = fetch(API + '/csrf', {
      method: 'GET', credentials: 'same-origin', cache: 'no-store',
      headers: { Accept: 'application/json' }
    }).then(async response => {
      let json; try { json = await response.json(); } catch (_) { throw new Error('Could not read the security-token response.'); }
      if (!response.ok || !json.success || !json.data || typeof json.data.token !== 'string') throw new Error(json.message || 'Could not obtain a security token.');
      state.csrf = json.data.token;
      return state.csrf;
    }).finally(() => { state.csrfPromise = null; });
    return state.csrfPromise;
  }

  async function request(path, options) {
    options = options || {};
    const method = String(options.method || 'GET').toUpperCase();
    const headers = { Accept: 'application/json' };
    let body = options.body;
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-CSRF-Token'] = await getCsrf();
    const response = await fetch(API + path, {
      method, credentials: 'same-origin', cache: 'no-store', headers,
      body: body === undefined ? undefined : body
    });
    let json; try { json = await response.json(); } catch (_) { throw new Error('The LOKI_AUTH server returned an unreadable response.'); }
    if (!response.ok || json.success !== true) {
      const error = new Error(json.message || (json.error && json.error.message) || 'Request failed (' + response.status + ').');
      error.status = response.status;
      error.code = json.error && json.error.code;
      if (response.status === 401) { state.user = null; state.creator = null; }
      if (response.status === 403 && /csrf/i.test(String(error.code || error.message))) state.csrf = '';
      throw error;
    }
    return json;
  }

  function hasRemoteOnlyPhoto(value) {
    return typeof value === 'string' && value.trim() !== '' && !/^https:\/\//i.test(value);
  }
  function assertPublishableRecipe(recipe) {
    if (!recipe || !recipe.id) throw new Error('This recipe is missing its ID.');
    if (hasRemoteOnlyPhoto(recipe.photo)) throw new Error('This recipe uses a device-local photo. LOKI_AUTH accepts HTTPS photo URLs only. Your local photo is preserved; add a hosted HTTPS image URL before publishing.');
    if (recipe.story && hasRemoteOnlyPhoto(recipe.story.photo)) throw new Error('This recipe story uses a device-local photo. Add an HTTPS image URL before publishing; the local photo will remain untouched.');
  }
  function recipePayload(r) {
    assertPublishableRecipe(r);
    return {
      id: r.id, title: r.title, desc: r.desc, cats: r.cats, cuisine: r.cuisine || 'Home style',
      prep: r.prep, cook: r.cook, servings: r.servings, diff: r.diff, art: r.art,
      ings: r.ings, steps: r.steps, pop: r.pop || 0, by: r.by || '',
      created: r.created || Date.now(), note: r.note || '', photo: r.photo || '',
      story: r.story ? Object.assign({}, r.story, { photo: r.story.photo || '' }) : null
    };
  }
  function collectionPayload(c) {
    return { id: c.id, name: c.name, desc: c.desc || '', ids: Array.isArray(c.ids) ? c.ids : [] };
  }
  function profilePayload(p) {
    if (hasRemoteOnlyPhoto(p.photo)) throw new Error('Your profile photo is stored locally. Add an HTTPS image URL before saving it to the creator profile; the local photo remains unchanged.');
    return { name: p.name || '', role: p.role || '', intro: p.intro || '', philosophy: p.philosophy || '', why: p.why || '', photo: p.photo || '' };
  }
  function isCreatorError(e) { return e && (e.status === 401 || e.status === 403); }

  async function loadPublic() {
      const [recipes, collections, profile] = await Promise.all([
        request('/feast/recipes'), request('/feast/collections'), request('/feast/profile')
      ]);

      state.publicContent = {
        recipes: Array.isArray(data(recipes).recipes) ? data(recipes).recipes : [],
        collections: Array.isArray(data(collections).collections) ? data(collections).collections : [],
        profile: data(profile).profile || null
      };

      state.publicContent.recipes.forEach(r => state.recipeStatus.set(r.id, 'published'));
      state.publicContent.collections.forEach(c => state.collectionStatus.set(c.id, 'published'));

      // Sync published recipes into the main LOKI_FEAST catalogue.
      // Previously synced entries are refreshed; built-in/local recipes are preserved.
      const appState = root.LF && root.LF.S;
      if (appState && Array.isArray(appState.recipes)) {
        appState.recipes = appState.recipes.filter(r => !r || !r._lokiRemotePublished);

        const existingIds = new Set(
          appState.recipes.filter(r => r && r.id).map(r => r.id)
        );

        state.publicContent.recipes.forEach(recipe => {
          if (!recipe || !recipe.id || existingIds.has(recipe.id)) return;

          const synced = Object.assign({
            cuisine: 'Home style',
            cats: [],
            prep: 0,
            cook: 0,
            servings: 2,
            diff: 'Easy',
            art: { kind: 'bowl', cols: ['#D9A15B', '#B5742F', '#6C8A4B'] },
            ings: [],
            steps: [],
            pop: 0,
            by: '',
            created: Date.now(),
            note: '',
            photo: '',
            story: null
          }, recipe, { _lokiRemotePublished: true });

          if (!synced.art || !synced.art.kind || !Array.isArray(synced.art.cols)) {
            synced.art = { kind: 'bowl', cols: ['#D9A15B', '#B5742F', '#6C8A4B'] };
          }
          if (!Array.isArray(synced.cats)) synced.cats = [];
          if (!Array.isArray(synced.ings)) synced.ings = [];
          if (!Array.isArray(synced.steps)) synced.steps = [];

          appState.recipes.unshift(synced);
          existingIds.add(synced.id);
        });

        // Persist the merged catalogue for reloads and offline access.
        if (typeof root.LF.save === 'function') root.LF.save();

        // Refresh the visible recipe catalogue after synchronization.
        if (typeof root.refresh === 'function') root.refresh();
      }

      return state.publicContent;
    }

  async function restore() {
    state.user = null; state.creator = null;
    try {
      const me = await request('/auth/me');
      state.user = data(me).user || null;
      const creator = await request('/creator/me');
      state.creator = data(creator).creator || null;
    } catch (e) {
      if (!isCreatorError(e) && e.status !== 404) console.warn('LOKI_FEAST session restore:', e);
      state.user = null; state.creator = null;
    }
    try { await loadPublic(); }
    catch (e) { console.warn('LOKI_FEAST public content:', e); }
    repaint();
    return !!state.creator;
  }

  function repaint() {
    if (typeof root.paintHeader === 'function') root.paintHeader();
    if (typeof root.refresh === 'function') root.refresh();
  }
  function closeCurrentLayer() {
    const layer = $('#layers .layer:last-child');
    if (!layer) return;
    const button = $('[data-act="layer-close"]', layer);
    if (button) button.click();
  }
  function loginDialog() {
    const html = '<form data-form="feast-login"><div class="sh-h"><div><p class="eyebrow">Creator access</p><h2>Welcome back</h2></div><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">×</button></div><div class="sh-b" style="display:grid;gap:14px"><p class="muted" style="margin:0">Sign in with your LOKI_AUTH Creator account to manage and publish LOKI_FEAST content.</p><label class="fld"><span>Email or username</span><input id="lf-identifier" name="identifier" type="text" autocomplete="username" required maxlength="254"></label><label class="fld"><span>Password</span><input id="lf-password" name="password" type="password" autocomplete="current-password" required maxlength="128"></label><label style="display:flex;gap:9px;align-items:center"><input id="lf-remember" type="checkbox"> Remember this device</label><p class="err" id="lf-error" hidden></p></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button class="btn btn-a" type="submit">Sign in</button></div></form>';
    root.openLayer(html, { cls: 'sm', label: 'Creator sign in' });
  }
  async function signIn(form) {
    const identifier = $('#lf-identifier', form).value.trim();
    const password = $('#lf-password', form).value;
    const error = $('#lf-error', form), submit = $('[type="submit"]', form);
    error.hidden = true; submit.disabled = true; submit.textContent = 'Signing in…';
    try {
      await request('/auth/login', { method: 'POST', body: { identifier, password, remember: $('#lf-remember', form).checked } });
      await getCsrf(true);
      const ok = await restore();
      if (!ok) throw new Error('This account does not have LOKI_FEAST Creator access.');
      closeCurrentLayer(); notice('Creator access confirmed.'); dashboard();
    } catch (e) { error.textContent = e.message; error.hidden = false; }
    finally { if (submit.isConnected) { submit.disabled = false; submit.textContent = 'Sign in'; } }
  }
  async function signOut() {
    try { await request('/auth/logout', { method: 'POST', body: {} }); }
    catch (e) { if (e.status !== 401) { notice(e.message, true); return; } }
    state.user = null; state.creator = null; state.csrf = ''; repaint(); notice('Signed out.');
  }

  async function saveRecipe(id, recipe, status) {
    if (!state.creator) throw new Error('Sign in with Creator access first.');
    const result = await request('/feast/recipes/' + encodeURIComponent(id), {
      method: 'PUT', body: { recipe: recipePayload(recipe), status: status || 'draft' }
    });
    state.recipeStatus.set(id, status || 'draft');
    return data(result);
  }
  async function removeRecipe(id) {
    if (!state.creator) throw new Error('Sign in with Creator access first.');
    await request('/feast/recipes/' + encodeURIComponent(id), { method: 'DELETE', body: {} });
    state.recipeStatus.delete(id);
  }
  async function saveCollection(collection, status) {
    if (!state.creator) throw new Error('Sign in with Creator access first.');
    const c = collectionPayload(collection);
    const result = await request('/feast/collections/' + encodeURIComponent(c.id), {
      method: 'PUT', body: { collection: c, status: status || 'draft' }
    });
    state.collectionStatus.set(c.id, status || 'draft');
    return data(result);
  }
  async function removeCollection(id) {
    if (!state.creator) throw new Error('Sign in with Creator access first.');
    await request('/feast/collections/' + encodeURIComponent(id), { method: 'DELETE', body: {} });
    state.collectionStatus.delete(id);
  }
  async function saveProfile(profile) {
    if (!state.creator) throw new Error('Sign in with Creator access first.');
    return data(await request('/feast/profile', { method: 'PUT', body: { profile: profilePayload(profile) } }));
  }

  function recipeRows(S) {
    return S.recipes.map(r => {
      const status = state.recipeStatus.get(r.id) || 'Not synced';
      return '<div class="panel" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:8px 0"><div style="min-width:0;flex:1"><b>'+esc(r.title)+'</b><div class="muted" style="font-size:.82rem">'+esc(r.id)+' · '+esc(status)+'</div></div><div class="acts"><button type="button" class="btn btn-g btn-s" data-feast-recipe="draft" data-id="'+esc(r.id)+'">Save draft</button><button type="button" class="btn btn-a btn-s" data-feast-recipe="published" data-id="'+esc(r.id)+'">Publish</button>'+(status==='published'?'<button type="button" class="btn btn-g btn-s" data-feast-delete="recipe" data-id="'+esc(r.id)+'">Delete online</button>':'')+'</div></div>';
    }).join('');
  }
  function collectionRows(S) {
    return S.collections.map(c => {
      const status = state.collectionStatus.get(c.id) || 'Not synced';
      return '<div class="panel" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:8px 0"><div style="min-width:0;flex:1"><b>'+esc(c.name)+'</b><div class="muted" style="font-size:.82rem">'+esc(c.id)+' · '+esc(status)+' · '+(c.ids || []).length+' recipes</div></div><div class="acts"><button type="button" class="btn btn-g btn-s" data-feast-collection="draft" data-id="'+esc(c.id)+'">Save draft</button><button type="button" class="btn btn-a btn-s" data-feast-collection="published" data-id="'+esc(c.id)+'">Publish</button>'+(status==='published'?'<button type="button" class="btn btn-g btn-s" data-feast-delete="collection" data-id="'+esc(c.id)+'">Delete online</button>':'')+'</div></div>';
    }).join('');
  }
  function dashboard() {
    if (!state.creator || !root.LF) return loginDialog();
    const S = root.LF.S;
    const remote = state.publicContent;
    const html = '<div class="sh-h"><div><p class="eyebrow">LOKI_FEAST studio</p><h2>Creator dashboard</h2><p class="muted" style="margin:4px 0 0">Signed in as '+esc(state.creator.username || (state.user && state.user.username) || 'Creator')+'</p></div><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">×</button></div>'+
      '<div class="sh-b"><div class="note" style="margin-bottom:14px">Your family recipes remain on this device. Publishing sends a separate copy to LOKI_AUTH. Drafts are private; published content is public.</div>'+
      '<div class="panel" style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:16px"><div><b>'+S.recipes.length+'</b><div class="muted">Local recipes</div></div><div><b>'+remote.recipes.length+'</b><div class="muted">Public recipes</div></div><div><b>'+remote.collections.length+'</b><div class="muted">Public collections</div></div></div>'+
      '<h3>Recipe publishing</h3>'+recipeRows(S)+'<h3 style="margin-top:22px">Collections</h3>'+collectionRows(S)+'<h3 style="margin-top:22px">Creator profile</h3><p class="muted">'+esc((S.profile && S.profile.name) || 'Your local profile')+'</p><button type="button" class="btn btn-a" data-act="feast-profile">Edit and publish profile</button>'+
      '<h3 style="margin-top:22px">Public content currently on LOKI_AUTH</h3><p class="muted">'+remote.recipes.length+' published recipes · '+remote.collections.length+' published collections'+(remote.profile ? ' · profile published' : ' · no public profile yet')+'</p><button type="button" class="btn btn-g" data-act="feast-refresh">Refresh public content</button></div>'+
      '<div class="sh-f"><button type="button" class="btn btn-g" data-act="feast-logout">Sign out</button><button type="button" class="btn btn-a" data-act="layer-close">Done</button></div>';
    root.openLayer(html, { cls: 'lg', label: 'Creator dashboard' });
  }
  function refreshDashboard() {
    const layer = $('#layers .layer:last-child');
    if (layer) closeCurrentLayer();
    dashboard();
  }
  async function syncRecipe(button) {
    const id = button.dataset.id, status = button.dataset.feastRecipe;
    const recipe = root.LF.S.recipes.find(r => r.id === id); if (!recipe) return;
    button.disabled = true;
    try { await saveRecipe(id, recipe, status); await loadPublic(); notice(status === 'published' ? 'Recipe published.' : 'Draft saved.'); refreshDashboard(); }
    catch (e) { notice(e.message, true); button.disabled = false; }
  }
  async function syncCollection(button) {
    const id = button.dataset.id, status = button.dataset.feastCollection;
    const collection = root.LF.S.collections.find(c => c.id === id); if (!collection) return;
    button.disabled = true;
    try { await saveCollection(collection, status); await loadPublic(); notice(status === 'published' ? 'Collection published.' : 'Collection draft saved.'); refreshDashboard(); }
    catch (e) { notice(e.message, true); button.disabled = false; }
  }
  function profileDialog() {
    const p = root.LF.S.profile || {};
    const html = '<form data-form="feast-profile"><div class="sh-h"><div><p class="eyebrow">Creator profile</p><h2>About the cook</h2></div><button type="button" class="ibtn sm" data-act="layer-close" aria-label="Close">×</button></div><div class="sh-b" style="display:grid;gap:12px"><label class="fld"><span>Name</span><input name="name" maxlength="60" required value="'+esc(p.name)+'"></label><label class="fld"><span>Role</span><input name="role" maxlength="100" value="'+esc(p.role)+'"></label><label class="fld"><span>Introduction</span><textarea name="intro" maxlength="600">'+esc(p.intro)+'</textarea></label><label class="fld"><span>Food philosophy</span><textarea name="philosophy" maxlength="400">'+esc(p.philosophy)+'</textarea></label><label class="fld"><span>Why LOKI_FEAST exists</span><textarea name="why" maxlength="500">'+esc(p.why)+'</textarea></label><label class="fld"><span>Photo URL (HTTPS)</span><input name="photo" type="url" maxlength="2048" placeholder="https://…" value="'+esc(p.photo)+'"></label><p class="muted">Local device photos are not uploaded. Use an HTTPS image URL for a public creator profile.</p><p class="err" data-profile-error hidden></p></div><div class="sh-f"><button type="button" class="btn btn-g" data-act="layer-close">Cancel</button><button class="btn btn-a" type="submit">Save public profile</button></div></form>';
    root.openLayer(html, { cls: 'md', label: 'Edit creator profile' });
  }
  async function submitProfile(form) {
    const p = root.LF.S.profile || {};
    const value = {
      name: form.elements.name.value.trim(), role: form.elements.role.value.trim(),
      intro: form.elements.intro.value.trim(), philosophy: form.elements.philosophy.value.trim(),
      why: form.elements.why.value.trim(), photo: form.elements.photo.value.trim()
    };
    const error = $('[data-profile-error]', form), submit = $('[type="submit"]', form);
    error.hidden = true;
    if (!value.name) { error.textContent = 'Enter a creator name.'; error.hidden = false; return; }
    submit.disabled = true; submit.textContent = 'Saving…';
    try {
      await saveProfile(value);
      // Update only the local profile after a successful explicit publish action.
      Object.assign(p, value); root.LF.S.profile = p;
      await loadPublic(); closeCurrentLayer(); notice('Creator profile published.'); refreshDashboard();
    } catch (e) { error.textContent = e.message; error.hidden = false; }
    finally { if (submit.isConnected) { submit.disabled = false; submit.textContent = 'Save public profile'; } }
  }

  function headerButton() {
    const host = $('#hdr .hact'); if (!host || $('[data-act="feast-account"]', host)) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn btn-g btn-s'; button.dataset.act = 'feast-account';
    button.textContent = state.creator ? 'Creator studio' : 'Creator login';
    const theme = $('[data-act="theme"]', host);
    if (theme) host.insertBefore(button, theme); else host.prepend(button);
  }
  function init() {
    if (state.initialized) return;
    state.initialized = true;
    const originalPaint = root.paintHeader;
    if (typeof originalPaint === 'function') root.paintHeader = function () { originalPaint(); headerButton(); };
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-act], [data-feast-recipe], [data-feast-collection], [data-feast-delete]');
      if (!t) return;
      if (t.dataset.act === 'feast-account') { e.preventDefault(); state.creator ? dashboard() : loginDialog(); }
      else if (t.dataset.act === 'feast-logout') { e.preventDefault(); closeCurrentLayer(); signOut(); }
      else if (t.dataset.act === 'feast-profile') { e.preventDefault(); profileDialog(); }
      else if (t.dataset.act === 'feast-refresh') { e.preventDefault(); loadPublic().then(() => { notice('Public content refreshed.'); refreshDashboard(); }).catch(err => notice(err.message, true)); }
      else if (t.hasAttribute('data-feast-recipe')) { e.preventDefault(); syncRecipe(t); }
      else if (t.hasAttribute('data-feast-collection')) { e.preventDefault(); syncCollection(t); }
      else if (t.hasAttribute('data-feast-delete')) {
        e.preventDefault();
        const kind = t.dataset.feastDelete, id = t.dataset.id;
        if (!confirm('Delete this ' + kind + ' from LOKI_AUTH? This does not delete your local copy.')) return;
        (kind === 'recipe' ? removeRecipe(id) : removeCollection(id)).then(async () => { await loadPublic(); notice('Removed from the public account.'); refreshDashboard(); }).catch(err => notice(err.message, true));
      }
    });
    document.addEventListener('submit', e => {
      const login = e.target.closest('[data-form="feast-login"]');
      if (login) { e.preventDefault(); signIn(login); return; }
      const profile = e.target.closest('[data-form="feast-profile"]');
      if (profile) { e.preventDefault(); submitProfile(profile); }
    });
    headerButton();
    restore().catch(e => console.warn('LOKI_FEAST initialization:', e));
  }

  root.LOKIFEAST_AUTH = Object.freeze({
    init, restore, login: loginDialog, logout: signOut, dashboard,
    saveRecipe, removeRecipe, saveCollection, removeCollection, saveProfile,
    loadPublic, get state() { return state; }
  });
})(typeof window !== 'undefined' ? window : globalThis);
