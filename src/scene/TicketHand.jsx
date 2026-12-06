import { Block } from './HandGrip.jsx';

const SLEEVE = { color: '#1E293B', roughness: 0.78, metalness: 0.05 };

/** Mano derecha en bloques (palma + pulgar) pellizcando la esquina inferior derecha del ticket. */
export default function TicketHand() {
  return (
    <group>
      {/* Palma detrás del papel */}
      <Block size={[0.5, 0.6, 0.2]} position={[0.86, -0.7, -0.14]} rotation={[0.06, -0.12, -0.22]} />

      {/* Pulgar delante del papel, cerrando la pinza contra la palma */}
      <Block size={[0.34, 0.13, 0.12]} position={[0.66, -0.52, 0.04]} rotation={[0, -0.1, -0.12]} />

      {/* Muñeca → manga saliendo abajo a la derecha */}
      <group position={[1.0, -1.02, -0.16]} rotation={[0.1, -0.12, 0.42]}>
        <Block size={[0.4, 0.5, 0.28]} position={[0, -0.16, 0]} />
        <Block size={[0.52, 1.1, 0.36]} position={[0, -0.9, 0]} material={SLEEVE} />
      </group>
    </group>
  );
}
