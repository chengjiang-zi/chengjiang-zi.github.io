(function(){
 const cache=new Map();
 window.loadMilkFigure=function(T,name){
  if(!cache.has(name))cache.set(name,window.loadJumpModelBytes('model-preview/'+name+'.glb').then(data=>{
   const view=new DataView(data),len=view.getUint32(12,true);
   const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,len)));
   const offset=28+len;
   function attr(i){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],n={VEC3:3,SCALAR:1}[a.type];
    const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
    return new T.BufferAttribute(new Type(data,offset+(v.byteOffset||0)+(a.byteOffset||0),a.count*n),n);
   }
   function node(i){
    const d=doc.nodes[i],o=new T.Object3D();
    if(d.translation)o.position.fromArray(d.translation);
    if(d.rotation)o.quaternion.fromArray(d.rotation);
    if(d.scale)o.scale.fromArray(d.scale);
    if(d.mesh!==undefined)for(const p of doc.meshes[d.mesh].primitives){
     const g=new T.BufferGeometry();g.addAttribute('position',attr(p.attributes.POSITION));g.addAttribute('normal',attr(p.attributes.NORMAL));g.setIndex(attr(p.indices));
     const c=doc.materials[p.material].pbrMetallicRoughness.baseColorFactor;
     o.add(new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,color:new T.Color(...c.slice(0,3).map(x=>Math.pow(x,1/2.2)))})));
    }
    for(const child of d.children||[])o.add(node(child));return o;
   }
   const root=new T.Object3D();for(const id of doc.scenes[doc.scene||0].nodes)root.add(node(id));return root;
  }));
  return cache.get(name).then(o=>o.clone());
 };
})();
