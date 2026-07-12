import * as THREE from "three";
import type {
  TerrainType,
  WorldData,
  WorldObject,
  WorldObjectType,
} from "@/lib/game/types";

export type RenderQuality = {
  antialias: boolean;
  shadows: boolean;
  pixelRatio: number;
};

export function getRenderQuality(input: {
  coarsePointer: boolean;
  width: number;
  devicePixelRatio: number;
}): RenderQuality {
  const mobile = input.coarsePointer || input.width < 768;
  return {
    antialias: !mobile,
    shadows: !mobile,
    pixelRatio: Math.min(input.devicePixelRatio || 1, mobile ? 1.25 : 1.75),
  };
}

export function cellKey(x: number, z: number) {
  return `${x}:${z}`;
}

export function rotationToRadians(rotation: WorldObject["rotation"]) {
  return rotation * (Math.PI / 2);
}

const TERRAIN_COLOR: Record<TerrainType, number> = {
  grass: 0x4d7c5a,
  dirt: 0x8a5d3b,
  water: 0x3e7c91,
  stone: 0x747b83,
  sand: 0xc6a86a,
};

function tileHeight(terrain: TerrainType) {
  if (terrain === "water") return 0.1;
  if (terrain === "stone") return 0.28;
  return 0.2;
}

function standardMaterial(color: number, roughness = 0.8) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 });
}

function addBuilding(group: THREE.Group, y: number, simplified: boolean) {
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.65, 0.58),
    standardMaterial(0xe8d9b5),
  );
  body.position.y = y + 0.36;
  body.castShadow = !simplified;
  body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 0.38, 4),
    standardMaterial(0xc48b34, 0.65),
  );
  roof.position.y = y + 0.86;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = !simplified;
  group.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.3, 0.035),
    standardMaterial(0x493526),
  );
  door.position.set(0, y + 0.2, 0.307);
  group.add(door);

  if (!simplified) {
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5c95c,
      emissive: 0x5f430e,
      emissiveIntensity: 0.5,
    });
    for (const x of [-0.18, 0.18]) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.13, 0.035),
        windowMaterial,
      );
      windowMesh.position.set(x, y + 0.48, 0.307);
      group.add(windowMesh);
    }
  }
}

function addTree(group: THREE.Group, y: number, simplified: boolean) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.12, 0.52, simplified ? 5 : 7),
    standardMaterial(0x74513b),
  );
  trunk.position.y = y + 0.27;
  trunk.castShadow = !simplified;
  group.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.37, simplified ? 0 : 1),
    standardMaterial(0x2d8a5b, 0.9),
  );
  crown.position.y = y + 0.73;
  crown.scale.set(1, 1.2, 1);
  crown.castShadow = !simplified;
  group.add(crown);
}

function addRoad(group: THREE.Group, y: number) {
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.06, 0.52),
    standardMaterial(0x2f3338, 0.95),
  );
  road.position.y = y + 0.04;
  road.receiveShadow = true;
  group.add(road);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.015, 0.035),
    standardMaterial(0xe1b84b, 0.7),
  );
  stripe.position.y = y + 0.079;
  group.add(stripe);
}

function addDecoration(group: THREE.Group, y: number, simplified: boolean) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.22, simplified ? 6 : 10),
    standardMaterial(0x49535f),
  );
  base.position.y = y + 0.12;
  base.castShadow = !simplified;
  group.add(base);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.055, simplified ? 5 : 8, simplified ? 10 : 18),
    new THREE.MeshStandardMaterial({
      color: 0xe3b54b,
      metalness: 0.55,
      roughness: 0.35,
      emissive: 0x3d2b05,
      emissiveIntensity: 0.35,
    }),
  );
  ring.position.y = y + 0.49;
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = !simplified;
  group.add(ring);
}

function makeObject(type: WorldObjectType, y: number, simplified: boolean) {
  const group = new THREE.Group();
  if (type === "building") addBuilding(group, y, simplified);
  if (type === "tree") addTree(group, y, simplified);
  if (type === "road") addRoad(group, y);
  if (type === "decoration") addDecoration(group, y, simplified);
  return group;
}

export type BuiltWorld = {
  group: THREE.Group;
  interactables: THREE.Object3D[];
};

export function buildWorldScene(
  world: WorldData,
  selected: { x: number; z: number } | null,
  simplified: boolean,
): BuiltWorld {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const offset = (world.size - 1) / 2;

  for (let x = 0; x < world.size; x += 1) {
    for (let z = 0; z < world.size; z += 1) {
      const cell = world.cells[x][z];
      const height = tileHeight(cell.terrain);
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.94, height, 0.94),
        standardMaterial(TERRAIN_COLOR[cell.terrain]),
      );
      tile.position.set(x - offset, height / 2, z - offset);
      tile.receiveShadow = true;
      tile.userData.cell = { x, z };
      group.add(tile);
      interactables.push(tile);

      if (cell.terrain === "water" && !simplified) {
        const water = new THREE.Mesh(
          new THREE.PlaneGeometry(0.86, 0.86),
          new THREE.MeshStandardMaterial({
            color: 0x6bb7c9,
            transparent: true,
            opacity: 0.72,
            roughness: 0.25,
            metalness: 0.1,
          }),
        );
        water.rotation.x = -Math.PI / 2;
        water.position.set(x - offset, height + 0.012, z - offset);
        water.userData.cell = { x, z };
        group.add(water);
        interactables.push(water);
      }

      if (cell.object) {
        const object = makeObject(cell.object.type, height, simplified);
        object.position.set(x - offset, 0, z - offset);
        object.rotation.y = rotationToRadians(cell.object.rotation);
        object.userData.cell = { x, z };
        object.traverse((child) => {
          child.userData.cell = { x, z };
          interactables.push(child);
        });
        group.add(object);
      }
    }
  }

  if (selected) {
    const selectedCell = world.cells[selected.x]?.[selected.z];
    if (selectedCell) {
      const height = tileHeight(selectedCell.terrain);
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, height + 0.08, 1.02)),
        new THREE.LineBasicMaterial({ color: 0xf5c451 }),
      );
      outline.position.set(
        selected.x - offset,
        (height + 0.08) / 2 + 0.01,
        selected.z - offset,
      );
      group.add(outline);
    }
  }

  return { group, interactables };
}

export function disposeObject(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((item) => materials.add(item));
    else if (material) materials.add(material);
  });
  materials.forEach((material) => material.dispose());
}
