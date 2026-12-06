import * as T from './3d/three.module.js';
import { GLTFLoader } from './3d/GLTFLoader.js';

const models=new Map();
export const streetGeometry=new Set();
export const streetMaterials=new Set();
export const streetTextures=new Set();

const files={
  lantern:'street_lamp_02',
  bench:'painted_wooden_bench',
  plant:'potted_plant_01',
  bin:'metal_trash_can',
  // Poly Haven (CC0), für den Browser verkleinert
  hydrant:'fire_hydrant',
  aircon:'exterior_aircon_unit',
  utility:'utility_box_01',
  cafe:'outdoor_table_chair_set_01',
  shrub:'shrub_02',
  shrub2:'shrub_04',
  planter:'planter_box_01',
  trashbag:'trashbag',
};

export async function loadStreetModels(simplified){
  const loader=new GLTFLoader();
  const jobs=Object.entries(files).map(async ([key,file])=>{
    try{
      const {scene}=await loader.loadAsync(`assets/3d/props/${file}.glb`);
      const bounds=new T.Box3().setFromObject(scene);
      const center=bounds.getCenter(new T.Vector3());
      const height=bounds.max.y-bounds.min.y;
      if(!Number.isFinite(height)||height<.001)return;
      const substitutions=new Map();
      scene.traverse(node=>{
        if(!node.isMesh)return;
        if(simplified){
          const source=node.material;
          if(!substitutions.has(source)){
            substitutions.set(source,new T.MeshLambertMaterial({
              color:source.color,map:source.map,side:source.side,opacity:source.opacity,
              transparent:source.transparent,alphaTest:source.alphaTest,
            }));
          }
          node.material=substitutions.get(source);
        }
        node.userData.coastalProp=true;
        node.castShadow=true;node.receiveShadow=true;
        streetGeometry.add(node.geometry);
        streetMaterials.add(node.material);
        for(const value of Object.values(node.material))if(value?.isTexture)streetTextures.add(value);
      });
      center.y=bounds.min.y;
      scene.position.sub(center);
      models.set(key,{source:scene,height});
    }catch{
      // The world has a lightweight prop for each optional downloaded model.
    }
  });
  let timeout;
  await Promise.race([Promise.all(jobs),new Promise(resolve=>{timeout=setTimeout(resolve,7000);})]);
  clearTimeout(timeout);
}
export function addStreetModel(parent,name,x,y,z,height,angle=0){
  const model=models.get(name);
  if(!model)return null;
  const prop=new T.Group();
  prop.position.set(x,y,z);prop.rotation.y=angle;
  prop.scale.setScalar(height/model.height);
  prop.add(model.source.clone(true));
  parent.add(prop);
  return prop;
}
