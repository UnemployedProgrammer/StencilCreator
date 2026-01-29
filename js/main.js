/*

Stencil Creator - A tool for generating 3D printable stencils with customizable text.
Copyright (C) 2026 Sebastian

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.

*/

import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";
import { exportTo3MF } from "three-3mf-exporter";
import { CSG } from "three-csg-ts";
import { FONTS } from "./fonts.js";

// ============================================================================
// Event Listeners - Input Controls
// ============================================================================

const fontSizeInput = document.getElementById("fontSlider");
fontSizeInput.addEventListener("input", () => updateStencil(fontSizeInput));

const fontChoiceInput = document.getElementById("fontSelection");
fontChoiceInput.addEventListener("change", () => updateStencil(fontChoiceInput));

const textPosXInput = document.getElementById("textPosX");
textPosXInput.addEventListener("input", () => updateStencil(textPosXInput));

const textPosYInput = document.getElementById("textPosY");
textPosYInput.addEventListener("input", () => updateStencil(textPosYInput));

const textInput = document.getElementById("textbox");
textInput.addEventListener("input", () => updateStencil(textInput));

const backPlateXInput = document.getElementById("backPlateX");
backPlateXInput.addEventListener("input", () => updateStencil(backPlateXInput));

const backPlateYInput = document.getElementById("backPlateY");
backPlateYInput.addEventListener("input", () => updateStencil(backPlateYInput));

const backPlateZInput = document.getElementById("backPlateZ");
backPlateZInput.addEventListener("input", () => updateStencil(backPlateZInput));

const exportButtonInput = document.getElementById("exportButton");
exportButtonInput.addEventListener("click", exportSTL);

const exportOBJButtonInput = document.getElementById("exportOBJButton");
exportOBJButtonInput.addEventListener("click", exportOBJ);

const export3MFButtonInput = document.getElementById("export3MFButton");
export3MFButtonInput.addEventListener("click", export3MF);

const autoGenButton = document.getElementById("autoGen");
autoGenButton.addEventListener("click", () => {
  autoGenDef(textInput.value, Number(fontSizeInput.value));
  console.log(`AutoGen executed: ${textInput.value}, ${fontSizeInput.value}`);
});

// ============================================================================
// Export Functions
// ============================================================================

// Exports the scene as an STL file
function exportSTL() {
  orientSceneForExport();
  const str = exporter.parse(scene);
  const blob = new Blob([str], { type: "text/plain" });
  orientSceneAfterExport();

  const link = document.createElement("a");
  link.style.display = "none";
  document.body.appendChild(link);
  link.href = URL.createObjectURL(blob);
  link.download = `${textInput.value}_${fontSizeInput.value}mm.stl`;
  link.click();
}

// Exports the scene as a 3MF file
async function export3MF() {
  orientSceneForExport();
  const blob = await exportTo3MF(scene);
  orientSceneAfterExport();

  const link = document.createElement("a");
  link.style.display = "none";
  document.body.appendChild(link);
  link.href = URL.createObjectURL(blob);
  link.download = `${textInput.value}_${fontSizeInput.value}mm.3mf`;
  link.click();
}

// Exports the scene as an OBJ file
function exportOBJ() {
  orientSceneForExport();
  const str = objExporter.parse(scene);
  orientSceneAfterExport();

  const blob = new Blob([str], { type: "text/plain" });
  const link = document.createElement("a");
  link.style.display = "none";
  document.body.appendChild(link);
  link.href = URL.createObjectURL(blob);
  link.download = `${textInput.value}_${fontSizeInput.value}mm.obj`;
  link.click();
}

// ============================================================================
// Stencil Update Logic
// ============================================================================

// Updates the stencil by deleting the current one and regenerating it
function updateStencil(e) {
  deleteStencil();
  window.e = e;
  updateText();
}

// ============================================================================
// Three.js Setup
// ============================================================================

const fontLoader = new FontLoader();

// Canvas dimensions for camera and renderer
const sizes = {
  width: document.getElementById("rightSide").clientWidth,
  height: document.getElementById("rightSide").clientHeight,
};

// Global exporters
const exporter = new STLExporter();
window.exporter = exporter;

const objExporter = new OBJExporter();
window.objExporter = objExporter;

// Initialize scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd4d4d4);
window.scene = scene;

// Create camera
const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height);

// Create lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
const light = new THREE.PointLight(0xffffff, 0.5);
light.position.set(0, 300, 0);
scene.add(ambient);
scene.add(light);

// Add grid helper
const gridHelper = new THREE.GridHelper(200, 30);
scene.add(gridHelper);

// Create renderer
const canvas = document.querySelector(".webgl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.render(scene, camera);

// Create orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
camera.position.set(0, 150, 0);
controls.maxPolarAngle = Math.PI / 2;
controls.update();

// Window resize listener
window.addEventListener("resize", () => {
  sizes.width = document.getElementById("rightSide").clientWidth;
  sizes.height = document.getElementById("rightSide").clientHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
});

// Animation loop
function animate() {
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// ============================================================================
// Scene Manipulation Functions
// ============================================================================

// Deletes all meshes in the scene
function deleteStencil() {
  tempBackplate();
  for (let i = scene.children.length - 1; i >= 0; i--) {
    if (scene.children[i].type === "Mesh" && scene.children[i].name !== "temp") {
      scene.remove(scene.children[i]);
    }
  }
}
window.deleteStencil = deleteStencil;

// Creates a temporary backplate to prevent flashing when updating the stencil
function tempBackplate() {
  const geometry = new THREE.BoxGeometry(
    backPlateXInput.value,
    backPlateYInput.value,
    backPlateZInput.value
  );

  const material = new THREE.MeshStandardMaterial({ color: 0x7882ab });
  const tempPlate = new THREE.Mesh(geometry, material);
  tempPlate.position.set(0, backPlateZInput.value / 2, 0);
  tempPlate.rotation.set(Math.PI / 2, Math.PI, Math.PI);
  tempPlate.name = "temp";

  scene.add(tempPlate);

  setTimeout(() => {
    scene.remove(tempPlate);
  }, 5);
}
window.tempBackplate = tempBackplate;

// Orient scene before export
function orientSceneForExport() {
  scene.rotation.set(-Math.PI / 2, Math.PI, Math.PI);
  scene.updateMatrixWorld();
}
window.orientSceneForExport = orientSceneForExport;

// Orient scene after export
function orientSceneAfterExport() {
  scene.rotation.set(Math.PI, Math.PI, Math.PI);
  scene.updateMatrixWorld();
}
window.orientSceneAfterExport = orientSceneAfterExport;

// ============================================================================
// Text Generation
// ============================================================================

// Creates and adds a new stencil to the scene based on input specifications
function updateText() {
  const fileName = `fonts/${fontChoiceInput.value}.json`;

  fontLoader.load(fileName, (droidFont) => {
    const textGeometry = new TextGeometry(textInput.value, {
      height: 100,
      size: fontSizeInput.value,
      font: droidFont,
    });

    const geometry = new THREE.BoxGeometry(
      backPlateXInput.value,
      backPlateYInput.value,
      backPlateZInput.value
    );

    const plateMaterial = new THREE.MeshStandardMaterial({ color: 0x7882ab });
    const plate = new THREE.Mesh(geometry, plateMaterial);
    plate.position.set(0, backPlateZInput.value / 2, 0);

    const textMaterial = new THREE.MeshNormalMaterial();
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.geometry.center();

    textMesh.position.x = Number(textPosXInput.value);
    textMesh.position.y = Number(textPosYInput.value);
    textMesh.position.z = -1;
    textMesh.updateMatrix();
    plate.updateMatrix();

    const subRes = CSG.subtract(plate, textMesh);
    subRes.rotation.set(Math.PI / 2, Math.PI, Math.PI);

    scene.add(subRes);
    window.subRes = subRes;
  });
}
updateText();
window.updateText = updateText;

// ============================================================================
// AutoGen - Automatic Stencil Generation
// ============================================================================

// AutoGen configuration
export const autoGenDefaults = {
  height: 4,
  paddingVert: 12,
  paddingHorz: 18,
  widthMultiplier: 0.7, // Character width approximation multiplier
};

let exportAfterGeneration = false;

/**
 * Automatically generates a stencil with calculated dimensions
 * @param {string} text - The text to display on the stencil
 * @param {number} fontSize - Font size in millimeters
 * @param {number} height - Backplate height (Z-axis depth)
 * @param {number} paddingVert - Vertical padding around text
 * @param {number} paddingHorz - Horizontal padding around text
 */
export function autoGen(text, fontSize, height, paddingVert, paddingHorz) {
  // Calculate dimensions based on text and font size
  const width = text.length * fontSize * autoGenDefaults.widthMultiplier + paddingHorz * 2;
  const verticalSize = fontSize + paddingVert * 2;

  // Update input values
  updateInputValue(textInput, text);
  updateInputValue(fontSizeInput, fontSize);
  updateInputValue(backPlateZInput, height);
  updateInputValue(backPlateYInput, verticalSize);
  updateInputValue(backPlateXInput, width);

  // Trigger export if configured
  if (exportAfterGeneration) {
    exportButtonInput.dispatchEvent(new Event("click"));
  }
}

/**
 * AutoGen with default padding and height settings
 * @param {string} text - The text to display on the stencil
 * @param {number} fontSize - Font size in millimeters
 */
export function autoGenDef(text, fontSize) {
  autoGen(
    text,
    fontSize,
    autoGenDefaults.height,
    autoGenDefaults.paddingVert,
    autoGenDefaults.paddingHorz
  );
}

/**
 * Updates an input element's value and dispatches appropriate event
 * @param {HTMLElement} input - The input element to update
 * @param {*} value - The new value
 */
function updateInputValue(input, value) {
  input.value = value;
  const eventType = input.type === "range" || input.tagName === "SELECT" ? "change" : "input";
  input.dispatchEvent(new Event(eventType));
}

/**
 * Configure default padding and height values for autoGen
 * @param {number} height - Default backplate height
 * @param {number} paddingVert - Default vertical padding
 * @param {number} paddingHorz - Default horizontal padding
 */
export function setDefaults(height, paddingVert, paddingHorz) {
  autoGenDefaults.height = height;
  autoGenDefaults.paddingVert = paddingVert;
  autoGenDefaults.paddingHorz = paddingHorz;
}

/**
 * Configure whether to automatically export after generation
 * @param {boolean} shouldExport - Whether to export after generation
 */
export function setExport(shouldExport) {
  exportAfterGeneration = shouldExport;
}

// Expose functions globally for external access
window.setDefaults = setDefaults;
window.setExport = setExport;
window.autoGenDef = autoGenDef;
window.autoGen = autoGen;

// Populate font selection dropdown
let fontChoiceInnerHTML = "";

FONTS.forEach(font => {
  fontChoiceInnerHTML += `<option value="${font.value}">${font.name}</option>\n`;
});

fontChoiceInput.innerHTML = fontChoiceInnerHTML;

// Initialize with example stencil
autoGenDef("Example", 20);