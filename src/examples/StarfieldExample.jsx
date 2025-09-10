import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";

// 单个星星组件
function Star({ position, size, speed }) {
  const starRef = useRef();
  const originalPosition = useRef([...position]);
  
  useFrame((state) => {
    if (!starRef.current) return;
    
    const time = state.clock.elapsedTime;
    const pointer = state.pointer;
    
    // 基础闪烁效果
    const twinkle = Math.sin(time * speed + position[0] * 10) * 0.5 + 0.5;
    starRef.current.material.opacity = 0.3 + twinkle * 0.7;
    
    // 鼠标跟随效果
    const mouseInfluence = 2; // 鼠标影响强度
    const offsetX = pointer.x * mouseInfluence * (1 + position[2] * 0.1);
    const offsetY = pointer.y * mouseInfluence * (1 + position[2] * 0.1);
    
    starRef.current.position.set(
      originalPosition.current[0] + offsetX,
      originalPosition.current[1] + offsetY,
      originalPosition.current[2]
    );
  });

  return (
    <mesh ref={starRef} position={position}>
      <sphereGeometry args={[size, 4, 4]} />
      <meshBasicMaterial 
        color="white" 
        transparent 
        opacity={0.8}
      />
    </mesh>
  );
}

// 粒子系统星空
function ParticleStarfield() {
  const pointsRef = useRef();
  const { pointer } = useThree();
  
  // 生成星星位置和属性
  const [positions, colors, sizes] = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // 随机分布在球形空间中
      const radius = 50 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
      
      // 随机星星颜色（白色到淡蓝色）
      const colorVariation = Math.random();
      colors[i3] = 0.8 + colorVariation * 0.2;     // R
      colors[i3 + 1] = 0.8 + colorVariation * 0.2; // G
      colors[i3 + 2] = 1.0;                         // B
      
      // 随机大小
      sizes[i] = 1 + Math.random() * 3;
    }
    
    return [positions, colors, sizes];
  }, []);
  
  // 存储原始位置
  const originalPositions = useRef(new Float32Array(positions));
  
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const time = state.clock.elapsedTime;
    const mouseX = state.pointer.x;
    const mouseY = state.pointer.y;
    
    const positionAttribute = pointsRef.current.geometry.attributes.position;
    const colorAttribute = pointsRef.current.geometry.attributes.color;
    
    for (let i = 0; i < positions.length / 3; i++) {
      const i3 = i * 3;
      
      // 鼠标跟随效果
      const distance = Math.sqrt(
        originalPositions.current[i3] ** 2 + 
        originalPositions.current[i3 + 1] ** 2 + 
        originalPositions.current[i3 + 2] ** 2
      );
      const influence = 1 / (1 + distance * 0.01); // 距离越远影响越小
      
      positionAttribute.array[i3] = originalPositions.current[i3] + mouseX * 20 * influence;
      positionAttribute.array[i3 + 1] = originalPositions.current[i3 + 1] + mouseY * 20 * influence;
      positionAttribute.array[i3 + 2] = originalPositions.current[i3 + 2];
      
      // 闪烁效果
      const twinkle = Math.sin(time * 2 + i * 0.1) * 0.3 + 0.7;
      colorAttribute.array[i3] = colors[i3] * twinkle;
      colorAttribute.array[i3 + 1] = colors[i3 + 1] * twinkle;
      colorAttribute.array[i3 + 2] = colors[i3 + 2] * twinkle;
    }
    
    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={2}
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 流星效果
function ShootingStar() {
  const starRef = useRef();
  const [isVisible, setIsVisible] = useState(false);
  const trailPositions = useRef([]);
  
  useFrame((state) => {
    if (!starRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // 每 5-10 秒随机出现流星
    if (!isVisible && Math.random() < 0.002) {
      setIsVisible(true);
      // 随机起始位置
      starRef.current.position.set(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
      );
    }
    
    if (isVisible) {
      // 流星移动
      starRef.current.position.x += 0.8;
      starRef.current.position.y -= 0.3;
      starRef.current.position.z += 0.2;
      
      // 如果移动太远就隐藏
      if (starRef.current.position.length() > 150) {
        setIsVisible(false);
      }
    }
  });

  if (!isVisible) return null;

  return (
    <mesh ref={starRef}>
      <sphereGeometry args={[0.5, 8, 8]} />
      <meshBasicMaterial 
        color="#FFD700" 
        transparent 
        opacity={0.9}
      />
    </mesh>
  );
}

// 鼠标位置跟踪组件（在 Canvas 内部使用）
function MouseTracker({ setMousePos }) {
  const { pointer } = useThree();
  
  useFrame(() => {
    setMousePos({ x: pointer.x, y: pointer.y });
  });
  
  return null; // 这个组件不渲染任何 3D 内容，只是用来获取鼠标位置
}

// 鼠标位置显示 UI 组件
function MouseDisplay({ mousePos }) {
  return (
    <div style={{
      position: 'absolute',
      top: 20,
      right: 20,
      color: 'white',
      fontFamily: 'monospace',
      fontSize: '14px',
      background: 'rgba(0,0,0,0.3)',
      padding: '10px',
      borderRadius: '5px',
      zIndex: 100
    }}>
      <div>鼠标位置:</div>
      <div>X: {mousePos.x.toFixed(3)}</div>
      <div>Y: {mousePos.y.toFixed(3)}</div>
    </div>
  );
}

// 控制面板
function ControlPanel({ onReset }) {
  return (
    <div style={{
      position: 'absolute',
      top: 20,
      left: 20,
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      zIndex: 100
    }}>
      <div style={{
        background: 'rgba(0,0,0,0.5)',
        padding: '15px',
        borderRadius: '10px',
        marginBottom: '10px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>🌟 3D 星空</h3>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>移动鼠标看星星跟随</p>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>滚轮缩放视角</p>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>拖拽旋转视角</p>
      </div>
      
      <button 
        onClick={onReset}
        style={{
          padding: '8px 16px',
          fontSize: '14px',
          backgroundColor: '#4A90E2',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        重置视角
      </button>
    </div>
  );
}

export default function StarfieldExample() {
  const [key, setKey] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const resetView = () => {
    setKey(prev => prev + 1);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ControlPanel onReset={resetView} />
      <MouseDisplay mousePos={mousePos} />
      
      <Canvas
        key={key}
        camera={{ position: [0, 0, 30], fov: 75 }}
        style={{ 
          background: 'radial-gradient(circle, #001122 0%, #000000 100%)' 
        }}
      >
        {/* 基础光照 */}
        <ambientLight intensity={0.1} />
        
        {/* 粒子星空 */}
        <ParticleStarfield />
        
        {/* 流星效果 */}
        <ShootingStar />
        
        {/* 几个特殊的大星星 */}
        <Star position={[20, 15, -10]} size={0.3} speed={1.5} />
        <Star position={[-25, -10, 5]} size={0.4} speed={1.2} />
        <Star position={[15, -20, -15]} size={0.2} speed={2.0} />
        
        {/* 鼠标位置跟踪（不渲染任何内容） */}
        <MouseTracker setMousePos={setMousePos} />
        
        {/* 相机控制 */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={10}
          maxDistance={100}
          enablePan={true}
        />
      </Canvas>
    </div>
  );
}
