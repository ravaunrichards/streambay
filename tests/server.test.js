import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const temp=await mkdtemp(path.join(os.tmpdir(),'streambay-test-'));
const port=31000+Math.floor(Math.random()*10000);
const child=spawn(process.execPath,['server.js'],{cwd:new URL('..',import.meta.url),env:{...process.env,PORT:String(port),SESSION_SECRET:'test-secret-long-random-string',DATA_DIR:path.join(temp,'data'),UPLOAD_DIR:path.join(temp,'uploads')},stdio:'ignore'});
const base=`http://127.0.0.1:${port}`;
async function waitServer(){for(let i=0;i<60;i++){try{const r=await fetch(base+'/api/health');if(r.ok)return}catch{}await delay(100)}throw new Error('Server did not start')}
async function call(p,options={}){return fetch(base+p,options)}
test('health, registration, login and channel subscription routes work',async t=>{t.after(async()=>{child.kill('SIGTERM');await Promise.race([once(child,'exit'),delay(1000)]);await rm(temp,{recursive:true,force:true})});await waitServer();let r=await call('/api/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true);
r=await call('/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Avery Creator',handle:'averycreator',email:'avery@example.com',password:'correct-horse-battery'})});assert.equal(r.status,201);const a=await r.json();assert.ok(a.token);assert.equal(a.user.handle,'averycreator');
r=await call('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({login:'avery@example.com',password:'correct-horse-battery'})});assert.equal(r.status,200);const b=await r.json();assert.ok(b.token);
r=await call('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({login:'avery@example.com',password:'wrong-password'})});assert.equal(r.status,401);
r=await call('/api/me',{headers:{authorization:'Bearer '+a.token}});assert.equal(r.status,200);
r=await call('/api/videos');assert.equal(r.status,200);assert.deepEqual((await r.json()).videos,[]);
});

test('production refuses to start without an explicit session secret',async()=>{const result=spawnSync(process.execPath,['server.js'],{cwd:new URL('..',import.meta.url),env:{...process.env,NODE_ENV:'production',SESSION_SECRET:''},encoding:'utf8',timeout:5000});assert.notEqual(result.status,0);assert.match(result.stderr,/SESSION_SECRET must be explicitly configured/);});


test('playlist creation, visibility, video ordering and owner permissions work', async t => {
 const temp=await mkdtemp(path.join(os.tmpdir(),'streambay-playlist-test-')); const port=41000+Math.floor(Math.random()*10000); const child=spawn(process.execPath,['server.js'],{cwd:new URL('..',import.meta.url),env:{...process.env,PORT:String(port),SESSION_SECRET:'playlist-test-secret-long-random',DATA_DIR:path.join(temp,'data'),UPLOAD_DIR:path.join(temp,'uploads')},stdio:'ignore'}); const base='http://127.0.0.1:'+port;
 t.after(async()=>{child.kill('SIGTERM');await Promise.race([once(child,'exit'),delay(1000)]);await rm(temp,{recursive:true,force:true})});
 let ready=false;for(let i=0;i<60;i++){try{const r=await fetch(base+'/api/health');if(r.ok){ready=true;break}}catch{}await delay(100)}assert.equal(ready,true);
 let r=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Playlist Owner',handle:'playlistowner',email:'playlist@example.com',password:'correct-horse-battery'})});assert.equal(r.status,201);const account=await r.json();const auth={authorization:'Bearer '+account.token};
 r=await fetch(base+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Other Creator',handle:'othercreator',email:'other@example.com',password:'correct-horse-battery'})});assert.equal(r.status,201);const other=await r.json();
 r=await fetch(base+'/api/playlists',{method:'POST',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({title:'Private collection',visibility:'private'})});assert.equal(r.status,201);const playlist=(await r.json()).playlist;
 r=await fetch(base+'/api/playlists/'+playlist.id);assert.equal(r.status,404);
 r=await fetch(base+'/api/playlists/'+playlist.id,{headers:{authorization:'Bearer '+other.token}});assert.equal(r.status,404);
 r=await fetch(base+'/api/playlists/'+playlist.id,{method:'PATCH',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({visibility:'invalid'})});assert.equal(r.status,400);
 r=await fetch(base+'/api/playlists/'+playlist.id,{method:'PATCH',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({title:'Creator picks',description:'A tested collection',visibility:'public'})});assert.equal(r.status,200);
 r=await fetch(base+'/api/playlists');assert.equal((await r.json()).playlists.length,1);
 const form=new FormData();form.set('title','Test upload');form.set('description','Test asset for playlist lifecycle');form.set('category','Music');form.set('video',new Blob([Buffer.from([0,0,0,24,102,116,121,112])],{type:'video/mp4'}),'test.mp4');
 r=await fetch(base+'/api/videos/upload',{method:'POST',headers:auth,body:form});assert.equal(r.status,201);const video=(await r.json()).video;
 r=await fetch(base+'/api/studio/overview');assert.equal(r.status,401,'Creator Studio must require authentication');
 for(let i=0;i<2;i++)r=await fetch(base+'/api/videos/'+video.id+'/view');
 r=await fetch(base+'/api/videos/'+video.id+'/like',{method:'POST',headers:{authorization:'Bearer '+other.token}});assert.equal(r.status,200);
 r=await fetch(base+'/api/videos/'+video.id+'/comments',{method:'POST',headers:{authorization:'Bearer '+other.token,'content-type':'application/json'},body:JSON.stringify({text:'Helpful video'})});assert.equal(r.status,201);
 r=await fetch(base+'/api/channels/'+account.user.id+'/subscribe',{method:'POST',headers:{authorization:'Bearer '+other.token}});assert.equal(r.status,200);
 r=await fetch(base+'/api/studio/overview',{headers:auth});assert.equal(r.status,200);const metrics=(await r.json()).overview;assert.equal(metrics.videoCount,1);assert.equal(metrics.views,2);assert.equal(metrics.likes,1);assert.equal(metrics.comments,1);assert.equal(metrics.subscribers,1);

 r=await fetch(base+'/api/playlists/'+playlist.id+'/items',{method:'POST',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({videoId:video.id})});assert.equal(r.status,200);assert.equal((await r.json()).itemCount,1);
 r=await fetch(base+'/api/playlists/'+playlist.id+'/items',{method:'POST',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({videoId:video.id})});assert.equal((await r.json()).added,false);
 r=await fetch(base+'/api/playlists/'+playlist.id);const detail=(await r.json()).playlist;assert.equal(detail.videos.length,1);assert.equal(detail.videos[0].id,video.id);
 r=await fetch(base+'/api/playlists/'+playlist.id+'/items/'+video.id,{method:'DELETE',headers:auth});assert.equal((await r.json()).itemCount,0);
 r=await fetch(base+'/api/playlists/'+playlist.id,{method:'DELETE',headers:{authorization:'Bearer '+other.token}});assert.equal(r.status,404);
 r=await fetch(base+'/api/playlists/'+playlist.id,{method:'DELETE',headers:auth});assert.equal(r.status,200);
 r=await fetch(base+'/api/playlists/'+playlist.id);assert.equal(r.status,404);
});


test('registration endpoint applies a bounded IP rate limit', async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'streambay-rate-test-'));
  const port = 42000 + Math.floor(Math.random() * 10000);
  const child = spawn(process.execPath, ['server.js'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, PORT: String(port), SESSION_SECRET: 'rate-limit-test-secret-long-random', DATA_DIR: path.join(temp, 'data'), UPLOAD_DIR: path.join(temp, 'uploads') },
    stdio: 'ignore'
  });
  const base = 'http://127.0.0.1:' + port;
  t.after(async () => {
    child.kill('SIGTERM');
    await Promise.race([once(child, 'exit'), delay(1000)]);
    await rm(temp, { recursive: true, force: true });
  });
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { const response = await fetch(base + '/api/health'); if (response.ok) { ready = true; break; } } catch {}
    await delay(100);
  }
  assert.equal(ready, true, 'rate-limit test server should start');
  const attempts = [];
  for (let i = 0; i < 5; i++) {
    attempts.push(await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Invalid', handle: 'x', email: 'invalid', password: 'short' })
    }));
  }
  assert.ok(attempts.every(response => response.status === 400), 'validation errors remain visible before the limit');
  const limited = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Invalid', handle: 'x', email: 'invalid', password: 'short' })
  });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
});
