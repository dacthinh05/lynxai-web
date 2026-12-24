/* Attach only the independent approved demos; leave all shared router state alone. */
(() => {
 'use strict';
 const registry=window.LynxSceneModules ||= Object.create(null);
 if(typeof window.openBepCamera==='function')registry.bep=(_frame,d,view)=>window.openBepCamera(d,view);
 if(typeof window.openVanCamera==='function')registry.vay=(_frame,d,view)=>window.openVanCamera(d,view);
})();
