import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import getStarfield from "./src/getStarfield.js";
import { getFresnelMat } from "./src/getFresnelMat.js";
const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

renderer.physicallyCorrectLights = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

new OrbitControls(camera, renderer.domElement);
//Lights
const sunLight = new THREE.DirectionalLight(0xffffff);
sunLight.intensity = 1;
sunLight.position.set(-2, 1, 1.5);
sunLight.target.position.set(-2, 1, 1);
scene.add(sunLight);

// earth
const earthGroup = new THREE.Group();
earthGroup.rotation.z = THREE.MathUtils.degToRad(-23.5);
scene.add(earthGroup);
const loader = new THREE.TextureLoader();
const detail = 12;
const geometry = new THREE.IcosahedronGeometry(1, detail);
const earth = new THREE.Mesh(
  geometry,
  new THREE.MeshStandardMaterial({
    map: loader.load("./textures/00_earthmap1k.jpg"),
  })
);
earthGroup.add(earth);
const stars = getStarfield({ numStars: 2000 });
scene.add(stars);
const lightMaterial = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0.5,
  map: loader.load("./textures/03_earthlights1k.jpg"),
  blending: THREE.AdditiveBlending,
});


const lightMesh = new THREE.Mesh(geometry, lightMaterial);
earthGroup.add(lightMesh);

const cloudMaterial = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0.7,
 
    map: loader.load("./textures/04_earthcloudmap.jpg"),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
});
const cloudMesh = new THREE.Mesh(geometry, cloudMaterial);
cloudMesh.scale.set(1.01, 1.01, 1.01);
earthGroup.add(cloudMesh);

const fresnelMat = getFresnelMat();
const atmosphereMesh = new THREE.Mesh(geometry, fresnelMat);
atmosphereMesh.scale.setScalar(1.05);
earthGroup.add(atmosphereMesh);
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
  earth.rotation.y += 0.002;
  lightMesh.rotation.y += 0.002;    
  cloudMesh.rotation.y += 0.0028;
}
animate();
