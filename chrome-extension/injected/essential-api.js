(() => {
  "use strict";
  if (window.EssentialAPI?.__essentialApi) return;
  const VERSION="0.1.0", prefix="essential-api:", listeners=new Map();
  const api={
    __essentialApi:true,
    core:{version:()=>VERSION,ready:()=>true,info:()=>({name:"Essential API",version:VERSION,platform:"browser"})},
    utilities:{
      uuid:()=>crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)}),
      clamp:(v,min,max)=>Math.min(Number(max),Math.max(Number(min),Number(v))),
      sleep:ms=>new Promise(resolve=>setTimeout(resolve,Math.max(0,Number(ms)||0))),
      isPlainObject:v=>Object.prototype.toString.call(v)==="[object Object]"
    },
    json:{parse:text=>JSON.parse(String(text)),stringify:value=>JSON.stringify(value)},
    storage:{
      get(key,fallback=null){try{const v=localStorage.getItem(prefix+String(key));return v===null?fallback:JSON.parse(v)}catch(_){return fallback}},
      set(key,value){localStorage.setItem(prefix+String(key),JSON.stringify(value));return value},
      remove:key=>localStorage.removeItem(prefix+String(key)),
      clear(){Object.keys(localStorage).filter(k=>k.startsWith(prefix)).forEach(k=>localStorage.removeItem(k))}
    },
    events:{
      on(name,fn){if(typeof fn!=="function")throw new TypeError("callback must be a function");const k=String(name);if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(fn);return()=>listeners.get(k)?.delete(fn)},
      emit(name,detail){for(const fn of listeners.get(String(name))||[])try{fn(detail)}catch(e){console.error("[Essential API]",e)}},
      clear:name=>listeners.delete(String(name))
    },
    network:{async request(url,options={}){const r=await fetch(String(url),options),text=await r.text();return{ok:r.ok,status:r.status,statusText:r.statusText,url:r.url,headers:Object.fromEntries(r.headers.entries()),text,json:async()=>JSON.parse(text)}}},
    gandi:{isGandi:(location.hostname === "getgandi.com" || location.hostname.endsWith(".getgandi.com")),projectUrl:location.href}
  };
  Object.defineProperty(window,"EssentialAPI",{value:Object.freeze(api),configurable:false,enumerable:false,writable:false});
  window.dispatchEvent(new CustomEvent("essential-api:ready",{detail:{version:VERSION}}));
})();
