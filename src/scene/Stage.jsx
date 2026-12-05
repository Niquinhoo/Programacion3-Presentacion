import { Canvas } from '@react-three/fiber';
import Phone from './Phone.jsx';
import NeuralNet from './NeuralNet.jsx';

// Un solo canvas fijo detrás de todas las diapositivas: los objetos 3D viajan entre ellas.
export default function Stage({ progress }) {
  return (
    <Canvas className="stage" camera={{ position: [0, 0, 10], fov: 35 }} dpr={[1, 2]}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 8]} intensity={1.6} />
      <directionalLight position={[-6, -2, 4]} intensity={0.5} />
      <Phone progress={progress} />
      <NeuralNet progress={progress} index={3} />
    </Canvas>
  );
}
