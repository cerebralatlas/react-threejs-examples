import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { useRef } from "react"

// 地球 + 月亮
function EarthSystem() {
  const earthGroup = useRef()
  const moonGroup = useRef()
  const earthRef = useRef()

  useFrame(() => {
    // 地球绕太阳转（慢一点更真实）
    earthGroup.current.rotation.y += 0.005
    // 月亮绕地球转
    moonGroup.current.rotation.y += 0.03
    // 地球自转
    earthRef.current.rotation.y += 0.02
  })

  return (
    <group ref={earthGroup}>
      {/* 地球，距离太阳有间隔 */}
      <mesh ref={earthRef} position={[8, 0, 0]}>
        <sphereGeometry args={[1.2, 64, 64]} />
        <meshStandardMaterial 
          color="#4A90E2" 
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
      {/* 月亮，围绕地球转 */}
      <group ref={moonGroup} position={[8, 0, 0]}>
        <mesh position={[2.8, 0, 0]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial 
            color="#C4C4C4" 
            roughness={1.0}
            metalness={0.0}
          />
        </mesh>
      </group>
    </group>
  )
}

// 太阳
function Sun() {
  const sunRef = useRef()
  
  useFrame(() => {
    // 太阳自转
    sunRef.current.rotation.y += 0.008
  })

  return (
    <mesh ref={sunRef}>
      <sphereGeometry args={[2.5, 64, 64]} />
      <meshStandardMaterial 
        color="#FFA500" 
        emissive="#FF6B00" 
        emissiveIntensity={0.3}
        roughness={0.9}
      />
    </mesh>
  )
}

export default function OrbitInteractiveExample() {
  return (
    <Canvas 
      camera={{ position: [15, 10, 15], fov: 60 }}
      style={{ 
        background: '#0B0B1F',
        width: '100%',     // 填满父容器
        height: '100%'     // 填满父容器
      }}
    >
      {/* 改进的光照 */}
      <ambientLight intensity={0.2} />
      <directionalLight 
        position={[0, 5, 5]} 
        intensity={1.2} 
        color="#FFFFFF"
        castShadow
      />
      <pointLight 
        position={[0, 0, 0]} 
        intensity={0.8} 
        color="#FFA500" 
        distance={20}
      />

      {/* 太阳 */}
      <Sun />
      {/* 地球系统（地球 + 月亮） */}
      <EarthSystem />

      {/* 相机交互 */}
      <OrbitControls 
        enableDamping
        dampingFactor={0.05}
        maxDistance={30}
        minDistance={5}
      />
    </Canvas>
  )
}
