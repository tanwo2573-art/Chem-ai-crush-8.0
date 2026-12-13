import test from 'node:test';
import assert from 'node:assert/strict';

test('OTP, session restoration and classroom role boundaries with mock Supabase', async()=>{
  const storage = new Map<string,string>();
  let role='student';
  const browser=Object.assign(new EventTarget(),{
    async fetch(url:string,init:RequestInit){
      const path=new URL(url).pathname;
      if(path==='/auth/v1/verify'){
        assert.deepEqual(JSON.parse(String(init.body)),{email:'demo@example.org',token:'01234567',type:'email'});
        return Response.json({access_token:'demo',refresh_token:'refresh'});
      }
      if(path==='/auth/v1/user')return Response.json({id:'demo'});
      if(path==='/rest/v1/profiles')return Response.json([{id:'demo',role}]);
      if(path==='/rest/v1/rpc/chem81_account_status')return Response.json({isAdmin:false});
      if(path==='/auth/v1/logout')return Response.json({});
      throw Error('Unexpected request '+path);
    }
  });
  Object.assign(globalThis,{window:browser,location:new URL('https://example.org/'),sessionStorage:{
    getItem:(k:string)=>storage.get(k),setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)
  }});
  const api=await import('../auth/chem81Api');
  api.installChem81Api();
  await assert.rejects(api.verifySignupCode('demo@example.org','123'),/6–8/);
  const result=await api.verifySignupCode(' DEMO@example.org ','0123 4567');
  assert.equal(result.user.role,'student');
  assert.equal((await window.fetch('/api/teacher/overview')).status,403);
  role='teacher';
  assert.equal((await api.restoreEmailSession())?.user.role,'teacher');
  assert.equal((await window.fetch('/api/student/dashboard')).status,403);
  await api.logoutChem();
  assert.equal(api.getCurrentUser(),null);
  assert.equal(await api.restoreEmailSession(),null);
  role='invalid';
  await assert.rejects(api.verifySignupCode('demo@example.org','01234567'),/рөлі/);
  assert.equal(storage.size,0);
});
