import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import SupermarketPov from './SupermarketPov.jsx';
import Phone from './Phone.jsx';
import TwinNativePhone from './TwinNativePhone.jsx';
import NeuralNet from './NeuralNet.jsx';
import RequestFlows from './RequestFlows.jsx';
import CloudLogos from './CloudLogos.jsx';

// Un solo canvas fijo detrás de todas las diapositivas: los objetos 3D viajan entre ellas.
// eventSource en #root: el canvas no recibe clics (pointer-events: none) pero igual sabe dónde está el puntero.
export default function Stage({ progress, step, stepView, indices, vibrationTrigger }) {
  return (
    <Canvas
      className="stage"
      camera={{ position: [0, 0, 10], fov: 35 }}
      dpr={[1, 2]}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 8]} intensity={1.4} />
      <directionalLight position={[-6, -2, 4]} intensity={0.45} />
      {/* Estudio armado con paneles de luz: reflejos en el aluminio sin bajar un HDR de internet */}
      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 2, 1]} />
        <Lightformer intensity={1.5} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={1.5} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={0.8} position={[0, 0, -6]} scale={[10, 10, 1]} color="#BFD0FF" />
      </Environment>
      <Suspense fallback={null}>
        <SupermarketPov progress={progress} index={indices.camera} />
        <TwinNativePhone progress={progress} index={indices.reactRn} />
        <CloudLogos progress={progress} allies={indices.allies} scale={indices.scale} />
      </Suspense>
      <Phone progress={progress} indices={indices} step={step} vibrationTrigger={vibrationTrigger} />
      <NeuralNet progress={progress} index={indices.neural} />
      <RequestFlows progress={progress} index={indices.requests} flow={stepView} />
    </Canvas>
  );
}
