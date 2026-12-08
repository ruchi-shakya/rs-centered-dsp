function readAudienceApi(fd) {
  const get = key => String(fd.get('audapi_' + key) || '').trim();
  const config = Object.fromEntries(['endpoint','method','auth','header','body','recordsPath','idPath','namePath','sizePath'].map(key => [key,get(key)]));
  if (config.endpoint) {
    try { const url = new URL(config.endpoint); if (url.protocol !== 'https:' || url.username || url.password) throw new Error(); }
    catch { return {error:'Audience API: enter an HTTPS endpoint without embedded credentials.'}; }
    if (config.method === 'POST' && config.body) { try { JSON.parse(config.body); } catch { return {error:'Audience API: request body must be valid JSON.'}; } }
  }
  return {config};
}

function audiencePath(value, path) {
  const clean = String(path || '').replace(/^\$\.?/, '');
  return clean ? clean.split('.').reduce((current,key) => current != null && Object.prototype.hasOwnProperty.call(Object(current),key) ? current[key] : undefined, value) : value;
}

function installAudienceApi(form, saved = {}) {
  const group = document.createElement('div'); group.className = 'source-group';
  const heading = document.createElement('h4'); heading.textContent = 'Audience API connection';
  const note = document.createElement('p'); note.className = 'muted'; note.textContent = 'Configure a provider endpoint to fetch a JSON audience preview. Tokens are used for this session only and are not saved. The provider must allow browser requests (CORS); scheduled server-side syncing is not connected.';
  const fields = document.createElement('div'); fields.className = 'form';
  const controls = {};
  const add = (key,label,options,placeholder) => {
    const wrapper = document.createElement('label'); wrapper.textContent = label;
    const input = options ? document.createElement('select') : document.createElement(key === 'body' ? 'textarea' : 'input');
    if (options) options.forEach(value => { const option = document.createElement('option'); option.value = value; option.textContent = value; input.append(option); });
    input.name = 'audapi_' + key; input.value = saved?.[key] || (options ? options[0] : '');
    if (placeholder) input.placeholder = placeholder;
    wrapper.append(input); fields.append(wrapper); controls[key] = input;
  };
  add('endpoint','API endpoint URL',null,'https://provider.example.com/audiences');
  add('method','HTTP method',['GET','POST']);
  add('auth','Authentication',['None','Bearer token','API key header']);
  add('header','API key header name',null,'X-API-Key');
  const tokenLabel = document.createElement('label'); tokenLabel.textContent = 'Access token / API key (not saved)';
  const token = document.createElement('input'); token.type = 'password'; token.autocomplete = 'off'; tokenLabel.append(token); fields.append(tokenLabel);
  add('body','POST JSON body',null,'{}');
  add('recordsPath','Audience array path',null,'data.audiences (blank for root array)');
  add('idPath','Audience ID field',null,'id');
  add('namePath','Audience name field',null,'name');
  add('sizePath','Audience size field',null,'size');
  const fetchButton = document.createElement('button'); fetchButton.type = 'button'; fetchButton.className = 'pri'; fetchButton.textContent = 'Fetch audience preview';
  const output = document.createElement('pre'); output.setAttribute('aria-live','polite'); output.textContent = 'No API request made yet.';
  const sync = () => { tokenLabel.hidden = controls.auth.value === 'None'; controls.header.closest('label').hidden = controls.auth.value !== 'API key header'; controls.body.closest('label').hidden = controls.method.value !== 'POST'; };
  controls.auth.onchange = sync; controls.method.onchange = sync; sync();
  let activeRequest;
  fetchButton.onclick = async () => {
    const result = readAudienceApi(new FormData(form));
    if (result.error || !result.config.endpoint) { output.textContent = result.error || 'Enter an API endpoint URL.'; return; }
    const config = result.config;
    if (config.auth !== 'None' && !token.value.trim()) { output.textContent = 'Enter a token or API key for this request.'; return; }
    activeRequest = new AbortController(); const timeout = setTimeout(() => activeRequest.abort(), 15000);
    fetchButton.disabled = true; output.textContent = 'Fetching audience data…';
    try {
      const headers = new Headers({Accept:'application/json'});
      if (config.auth === 'Bearer token') headers.set('Authorization','Bearer ' + token.value.trim());
      if (config.auth === 'API key header') { if (!config.header || /[\r\n]/.test(config.header)) throw new Error('Enter a valid API key header name.'); headers.set(config.header,token.value.trim()); }
      if (config.method === 'POST') headers.set('Content-Type','application/json');
      const response = await fetch(config.endpoint,{method:config.method,headers,body:config.method === 'POST' ? config.body || '{}' : undefined,credentials:'omit',redirect:'error',signal:activeRequest.signal});
      if (!response.ok) throw new Error('Provider returned HTTP ' + response.status + '.');
      const data = await response.json();
      const records = audiencePath(data,config.recordsPath);
      if (!Array.isArray(records)) throw new Error('The audience array path does not point to an array. Check the provider response mapping.');
      const preview = records.slice(0,10).map(record => ({id:audiencePath(record,config.idPath || 'id') ?? null,name:audiencePath(record,config.namePath || 'name') ?? null,size:audiencePath(record,config.sizePath || 'size') ?? null}));
      output.textContent = `${records.length} records received. Previewing ${preview.length}.\n` + JSON.stringify(preview,null,2);
    } catch (error) { output.textContent = error.name === 'AbortError' ? 'Request timed out or was cancelled.' : error instanceof TypeError ? 'The browser could not read this API. Check the endpoint, network and provider CORS settings.' : error.message; }
    finally { clearTimeout(timeout); fetchButton.disabled = false; }
  };
  const cleanup = new MutationObserver(() => { if (!form.isConnected) { activeRequest?.abort(); token.value = ''; cleanup.disconnect(); } });
  cleanup.observe(document.getElementById('pop'),{childList:true});
  group.append(heading,note,fields,fetchButton,output); form.querySelector('[data-pane="aud"]').append(group);
}
