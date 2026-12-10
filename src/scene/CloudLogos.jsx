import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { poseAt } from './poses.js';
import { LOGO_POSES, logoWeight } from './cloudLogos.js';

// Símbolo de cada proveedor, trazado sobre su logo oficial (lienzo de ~1930 px, y hacia abajo) y extruido: sin caja ni texto.
// `stroke` = trazo de ese grosor sobre la línea central (letras de «aws»); `z` adelanta la pieza para tapar las uniones.
const arrow = (cx, ty) =>
  `M${cx} ${ty} L${cx + 151} ${ty + 148} L${cx + 106} ${ty + 152} L${cx + 106} 1195 C${cx + 106} 1230 ${cx + 125} 1250 ${cx + 151} 1275 L${cx - 25} 1278 C${cx - 70} 1278 ${cx - 107} 1245 ${cx - 107} 1200 L${cx - 107} ${ty + 152} L${cx - 152} ${ty + 148} Z`;

const LOGOS = {
  firebase: [
    { color: '#E12C00', d: 'M985 352 C1080 465 1170 570 1215 630 C1270 705 1295 780 1295 850 C1295 980 1220 1090 1105 1145 C1050 1125 1000 1095 960 1055 C985 1015 997 975 997 925 C997 820 930 718 812 685 C815 600 880 440 985 352 Z' },
    { color: '#FCC52A', d: 'M682 686 C725 676 770 676 812 685 C808 830 860 960 960 1055 C925 1105 890 1132 845 1152 C720 1100 638 980 638 850 C638 790 655 735 682 686 Z' },
    { color: '#FD9E00', z: 14, d: 'M812 685 C930 718 997 820 997 925 C997 975 985 1015 960 1055 C860 960 808 830 812 685 Z' },
    { color: '#FD9E00', z: 14, d: 'M960 1055 C1000 1095 1050 1125 1105 1145 C1030 1180 925 1185 845 1152 C890 1132 925 1105 960 1055 Z' },
  ],
  cloudinary: [
    { color: '#3448C5', d: 'M402 1263 C250 1200 160 1060 160 900 C160 700 300 545 490 517 C590 340 760 243 957 243 C1190 243 1390 390 1467 612 C1640 630 1770 780 1770 950 C1770 1100 1670 1220 1523 1263 L1523 1157 C1615 1120 1670 1040 1670 950 C1670 815 1560 708 1425 708 L1390 708 C1340 490 1170 342 957 342 C780 342 630 450 557 608 C380 618 260 750 260 900 C260 1010 320 1100 402 1152 Z' },
    ...[[635, 710], [962, 794], [1290, 878]].map(([cx, ty]) => ({ color: '#3448C5', d: arrow(cx, ty) })),
  ],
  aws: [
    { color: '#232F3E', stroke: 108, d: 'M150 490 C230 455 290 445 330 445 C450 445 495 500 495 620 L495 960' },
    { color: '#232F3E', stroke: 110, d: 'M495 700 C420 690 360 685 300 688 C190 692 145 750 145 825 C145 905 195 955 265 955 C350 955 430 920 495 860' },
    { color: '#232F3E', stroke: 70, d: 'M500 880 C505 910 520 935 548 958' },
    { color: '#232F3E', d: 'M612 422 L722 422 L830 868 L932 430 L1052 430 L1155 872 L1265 422 L1375 422 L1215 980 L1090 980 L990 543 L893 980 L765 980 Z' },
    { color: '#232F3E', stroke: 105, d: 'M1800 470 C1740 450 1690 448 1645 448 C1540 448 1482 500 1482 565 C1482 640 1550 668 1640 696 C1740 726 1790 760 1790 830 C1790 905 1720 945 1615 945 C1540 945 1480 930 1430 905' },
    { color: '#FF9900', d: 'M28 1158 C330 1340 650 1405 980 1405 C1230 1405 1490 1360 1710 1265 C1750 1250 1770 1295 1735 1310 C1500 1480 1240 1540 960 1540 C620 1540 290 1420 22 1185 C5 1172 15 1150 28 1158 Z' },
    { color: '#FF9900', d: 'M1575 1210 C1680 1140 1840 1118 1905 1150 C1925 1160 1925 1180 1922 1200 C1910 1300 1870 1400 1800 1455 C1780 1470 1765 1460 1772 1440 C1810 1350 1850 1250 1840 1210 C1825 1180 1720 1185 1590 1203 C1565 1206 1560 1218 1575 1210 Z' },
  ],
  cloudflare: [
    { color: '#F6821F', d: 'M350 1157 C338 1157 332 1150 331 1140 C328 1115 330 1095 330 1090 C340 990 420 918 522 913 C510 860 520 780 600 745 C660 718 715 730 757 757 C800 630 920 543 1053 543 C1210 543 1330 660 1356 800 L1320 880 C1290 945 1230 985 1165 985 L700 990 C688 990 688 1015 700 1015 L1167 1020 C1210 1022 1245 1065 1222 1110 L1203 1157 Z' },
    { color: '#FBAD41', d: 'M1390 806 C1520 795 1640 880 1650 1030 C1655 1080 1648 1120 1637 1145 C1633 1152 1628 1155 1620 1155 L1245 1155 C1270 1070 1330 1025 1400 1020 L1515 1015 C1530 1012 1530 990 1515 990 L1408 985 C1360 980 1335 935 1352 895 Z' },
  ],
};

const SIZE = 1.75; // lado mayor de cada logo, en unidades de la escena
const EXTRUDE = { depth: 110, bevelEnabled: true, bevelThickness: 18, bevelSize: 8, bevelSegments: 4, curveSegments: 24 };

const parsePath = (d) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];

// Contorno de un trazo: la línea central desplazada medio grosor a cada lado.
function strokeShape(d, width) {
  const pts = parsePath(d).subPaths[0].getSpacedPoints(72);
  const left = [];
  const right = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(i - 1, 0)];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    const n = new THREE.Vector2(a.y - b.y, b.x - a.x).normalize().multiplyScalar(width / 2);
    left.push(p.clone().add(n));
    right.push(p.clone().sub(n));
  });
  return [new THREE.Shape([...left, ...right.reverse()])];
}

function buildLogo(parts) {
  const meshes = parts.map((part) => {
    const shapes = part.stroke ? strokeShape(part.d, part.stroke) : SVGLoader.createShapes(parsePath(part.d));
    const geometry = new THREE.ExtrudeGeometry(shapes, EXTRUDE);
    // Girar 180° en X pasa de y-abajo (SVG) a y-arriba sin invertir las normales.
    geometry.rotateX(Math.PI);
    geometry.translate(0, 0, part.z ?? 0);
    return { geometry, color: part.color };
  });
  const box = new THREE.Box3();
  for (const { geometry } of meshes) {
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox);
  }
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  for (const { geometry } of meshes) geometry.translate(-center.x, -center.y, -center.z);
  return { meshes, scale: SIZE / Math.max(size.x, size.y) };
}

function Logo({ id, progress, range }) {
  const group = useRef();
  const { meshes, scale } = useMemo(() => buildLogo(LOGOS[id]), [id]);
  const phase = useMemo(() => Object.keys(LOGOS).indexOf(id) * 1.7, [id]);
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useFrame((state, dt) => {
    const t = progress.current;
    const w = logoWeight(id, t, range);
    const g = group.current;
    g.visible = w > 0.01;
    if (!g.visible) return;
    const p = poseAt(LOGO_POSES[id], t - range[0]);
    const time = state.clock.elapsedTime;
    const float = reducedMotion ? 0 : Math.sin(time * 1.1 + phase) * 0.08;
    const sway = reducedMotion ? 0 : Math.sin(time * 0.6 + phase) * 0.3;
    const damp = (from, to) => THREE.MathUtils.damp(from, to, 6, dt);
    // Entra y sale volando hacia afuera de su lado de la pantalla.
    g.position.x = damp(g.position.x, p.x + Math.sign(p.x) * (1 - w) * 3);
    g.position.y = damp(g.position.y, p.y + float);
    g.position.z = damp(g.position.z, p.z);
    g.rotation.x = damp(g.rotation.x, 0.1 - state.pointer.y * 0.15 + (reducedMotion ? 0 : Math.sin(time * 0.8 + phase) * 0.06));
    g.rotation.y = damp(g.rotation.y, p.ry + sway + state.pointer.x * 0.25);
    g.scale.setScalar(damp(g.scale.x, p.s * (0.4 + 0.6 * w)));
  });

  return (
    <group ref={group} visible={false} scale={0.01}>
      <group scale={scale}>
        {meshes.map(({ geometry, color }, i) => (
          <mesh key={i} geometry={geometry}>
            <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// En «aliados» un paquete viaja de Cloudinary a Firebase: la imagen queda en el CDN y su secure_url, en Firestore.
function Handoff({ progress, index }) {
  const group = useRef();
  const packet = useRef();
  const line = useRef();
  const label = useRef();
  const [from, to] = [LOGO_POSES.cloudinary[0], LOGO_POSES.firebase[0]];
  const curve = useMemo(
    () => new THREE.QuadraticBezierCurve3(new THREE.Vector3(from.x + 0.7, from.y + 0.55, 0.3), new THREE.Vector3(0.1, 1.2, 0.6), new THREE.Vector3(to.x + 0.75, to.y - 0.1, 0.3)),
    [from, to],
  );
  const points = useMemo(() => curve.getPoints(40), [curve]);

  useFrame((state) => {
    const w = Math.max(0, 1 - Math.abs(progress.current - index) * 2);
    group.current.visible = w > 0.01;
    if (!group.current.visible) return;
    packet.current.position.copy(curve.getPoint((state.clock.elapsedTime * 0.45) % 1));
    line.current.material.opacity = 0.55 * w;
    packet.current.material.opacity = w;
    label.current.fillOpacity = w;
  });

  return (
    <group ref={group} visible={false}>
      <Line ref={line} points={points} color="#0057FF" lineWidth={2} dashed dashSize={0.12} gapSize={0.08} transparent />
      <mesh ref={packet}>
        <sphereGeometry args={[0.08, 24, 24]} />
        <meshStandardMaterial color="#0057FF" emissive="#0057FF" emissiveIntensity={0.4} transparent />
      </mesh>
      <Text ref={label} font="/fonts/JetBrainsMono_500Medium.ttf" position={[curve.getPoint(0.5).x, curve.getPoint(0.5).y + 0.2, 0.6]} fontSize={0.13} color="#0057FF" anchorX="center">
        secure_url →
      </Text>
    </group>
  );
}

export default function CloudLogos({ progress, allies, scale }) {
  const range = [allies, scale];
  return (
    <>
      {Object.keys(LOGOS).map((id) => (
        <Logo key={id} id={id} progress={progress} range={range} />
      ))}
      <Handoff progress={progress} index={allies} />
    </>
  );
}
