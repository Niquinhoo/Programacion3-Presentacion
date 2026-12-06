import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// iPhone 18 Pro: 150,0 × 71,9 × 8,75 mm. 150 mm = 3,1 unidades de escena.
const MM = 3.1 / 150;
export const W = 71.9 * MM;
export const H = 150 * MM;
export const D = 8.75 * MM;
const CORNER = 12 * MM;
const EDGE = 1.4 * MM;
export const SCREEN_W = W - 2 * 2.4 * MM;
export const SCREEN_H = SCREEN_W * (2622 / 1206);
const PLATEAU_H = 38 * MM;
const PLATEAU_D = 2.6 * MM;
export const BACK = -D / 2 - PLATEAU_D;

export const FINISHES = {
  blue: { color: '#34548A', metalness: 0.75, roughness: 0.34 },
  graphite: { color: '#3D4554', metalness: 0.78, roughness: 0.32 },
};

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function slab(w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, r - bevel), {
    depth: depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 32,
  });
  g.translate(0, 0, -(depth - bevel));
  return g;
}

function panel(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 32);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

const BUTTONS = [
  [-1, 1.0, 0.13],
  [-1, 0.72, 0.24],
  [-1, 0.44, 0.24],
  [1, 0.62, 0.4],
];

const PLATEAU_Y = H / 2 - EDGE - PLATEAU_H / 2;
const LENSES = [
  [0.47, PLATEAU_Y + 0.19],
  [0.47, PLATEAU_Y - 0.19],
  [0.15, PLATEAU_Y],
];

function Lens({ x, y, aluminum }) {
  return (
    <group position={[x, y, BACK]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 48]} />
        <meshStandardMaterial {...aluminum} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.024, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.045, 48]} />
        <meshStandardMaterial color="#07080C" metalness={0.3} roughness={0.05} />
      </mesh>
      <mesh position={[0, -0.047, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.055, 32]} />
        <meshStandardMaterial color="#2A3A6E" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

/** Modelo 3D del teléfono reutilizable para la PWA y su par React Native. */
export default function IPhoneModel({ screen, screenMaterial, finish = FINISHES.blue }) {
  const geo = useMemo(
    () => ({
      body: slab(W, H, CORNER, D, EDGE),
      plateau: slab(W - 2 * EDGE, PLATEAU_H, CORNER - EDGE, PLATEAU_D + 0.01, 0.012),
      glass: panel(W - 2 * EDGE, H - 2 * EDGE, CORNER - EDGE),
      screen: panel(SCREEN_W, SCREEN_H, CORNER - 2.4 * MM),
      island: panel(0.24, 0.072, 0.036),
    }),
    [],
  );

  return (
    <group>
      <mesh geometry={geo.body} position={[0, 0, D / 2]}>
        <meshStandardMaterial {...finish} />
      </mesh>

      <mesh geometry={geo.glass} position={[0, 0, D / 2 + 0.001]}>
        <meshStandardMaterial color="#050608" metalness={0.2} roughness={0.08} />
      </mesh>
      <mesh geometry={geo.screen} position={[0, 0, D / 2 + 0.002]}>
        <meshBasicMaterial ref={screenMaterial} map={screen} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.island} position={[0, SCREEN_H / 2 - 0.085, D / 2 + 0.003]}>
        <meshBasicMaterial color="#000" />
      </mesh>

      {BUTTONS.map(([side, y, len]) => (
        <RoundedBox key={y} args={[0.03, len, 0.07]} radius={0.012} position={[side * (W / 2 + 0.006), y, 0]}>
          <meshStandardMaterial {...finish} roughness={0.25} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.02, 0.26, 0.07]} radius={0.008} position={[W / 2 + 0.002, -0.55, 0]}>
        <meshStandardMaterial color="#0C1220" metalness={0.4} roughness={0.08} />
      </RoundedBox>

      <mesh geometry={geo.plateau} position={[0, PLATEAU_Y, -D / 2 + 0.01]}>
        <meshStandardMaterial {...finish} />
      </mesh>
      {LENSES.map(([x, y]) => (
        <Lens key={y + x} x={x} y={y} aluminum={finish} />
      ))}
      <mesh position={[-0.46, PLATEAU_Y + 0.17, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial color="#F4EBD2" emissive="#6E6550" roughness={0.3} />
      </mesh>
      <mesh position={[-0.46, PLATEAU_Y - 0.17, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial color="#08090C" roughness={0.1} />
      </mesh>
      <mesh position={[-0.2, PLATEAU_Y + 0.25, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.016, 16]} />
        <meshBasicMaterial color="#000" />
      </mesh>

      <RoundedBox args={[0.19, 0.02, 0.065]} radius={0.009} position={[0, -H / 2 + 0.006, 0]}>
        <meshStandardMaterial color="#050608" />
      </RoundedBox>
      {[-1, 1].flatMap((side) =>
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={`${side}${i}`} position={[side * (0.22 + i * 0.045), -H / 2 + 0.006, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.02, 12]} />
            <meshBasicMaterial color="#000" />
          </mesh>
        )),
      )}
    </group>
  );
}
