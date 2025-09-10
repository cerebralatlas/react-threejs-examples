import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { OrbitControls } from "@react-three/drei";

function RotatingCube() {
  const cubeRef = useRef();

  // useFrame 每一帧都会执行（60FPS）
  useFrame(() => {
    cubeRef.current.rotation.x += 0.01;
    cubeRef.current.rotation.y += 0.01;
  });

  return (
    <mesh ref={cubeRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="orange" />
    </mesh>
  );
}

export default function RotateCubeExample() {
  return (
    <Canvas>
      {/* 光源 */}
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 5, 5]} />

      {/* 旋转立方体 */}
      <RotatingCube />

      {/* OrbitControls 使得相机可以交互控制 */}
      <OrbitControls />
    </Canvas>
  );
}
