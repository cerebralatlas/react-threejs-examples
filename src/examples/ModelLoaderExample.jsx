import { Canvas, useFrame } from "@react-three/fiber";
import { 
  OrbitControls, 
  useGLTF, 
  Environment, 
  ContactShadows,
  Html,
  useProgress,
  Center,
  Text
} from "@react-three/drei";
import { Suspense, useRef, useState, useEffect } from "react";

// 加载进度组件
function LoadingScreen() {
  const { progress } = useProgress();
  
  return (
    <Html center>
      <div style={{
        color: 'white',
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        textAlign: 'center',
        background: 'rgba(0,0,0,0.8)',
        padding: '20px',
        borderRadius: '10px',
        minWidth: '200px'
      }}>
        <div style={{ marginBottom: '10px' }}>🪑 加载餐桌模型中...</div>
        <div style={{
          width: '100%',
          height: '4px',
          background: 'rgba(255,255,255,0.2)',
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #4CAF50, #45a049)',
            borderRadius: '2px',
            transition: 'width 0.3s ease'
          }} />
        </div>
        <div style={{ marginTop: '8px', fontSize: '12px' }}>
          {progress.toFixed(0)}% 完成
        </div>
      </div>
    </Html>
  );
}

// 餐桌模型组件
function DiningSetModel({ modelProps, animationState }) {
  const groupRef = useRef();
  const { scene, nodes, materials } = useGLTF('/src/assets/Dining_Set.glb');
  
  // 模型动画效果
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // 根据动画状态应用不同效果
    switch (animationState) {
      case 'rotate':
        groupRef.current.rotation.y = time * 0.3;
        break;
      case 'float':
        groupRef.current.position.y = Math.sin(time * 2) * 0.1;
        break;
      case 'pulse':
        const scale = 1 + Math.sin(time * 3) * 0.05;
        groupRef.current.scale.setScalar(scale);
        break;
      default:
        // 重置所有变换
        groupRef.current.rotation.y = 0;
        groupRef.current.position.y = 0;
        groupRef.current.scale.setScalar(1);
    }
  });

  // 输出模型信息到控制台（用于调试）
  useEffect(() => {
    console.log('模型节点:', nodes);
    console.log('模型材质:', materials);
    console.log('完整场景:', scene);
  }, [nodes, materials, scene]);

  return (
    <group ref={groupRef}>
      <primitive 
        object={scene} 
        {...modelProps}
      />
    </group>
  );
}

// 模型信息显示组件
function ModelInfo({ nodes, materials }) {
  const [showInfo, setShowInfo] = useState(false);
  
  if (!showInfo) {
    return (
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        zIndex: 100
      }}>
        <button
          onClick={() => setShowInfo(true)}
          style={{
            padding: '8px 16px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '12px'
          }}
        >
          📊 模型信息
        </button>
      </div>
    );
  }

  return (
    <div style={{
      position: 'absolute',
      bottom: 20,
      left: 20,
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      padding: '15px',
      borderRadius: '8px',
      fontSize: '12px',
      fontFamily: 'monospace',
      maxWidth: '300px',
      zIndex: 100
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '10px'
      }}>
        <strong>🪑 餐桌模型信息</strong>
        <button
          onClick={() => setShowInfo(false)}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ✕
        </button>
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>节点数量:</strong> {nodes ? Object.keys(nodes).length : 0}
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>材质数量:</strong> {materials ? Object.keys(materials).length : 0}
      </div>
      
      {nodes && (
        <div style={{ marginBottom: '8px' }}>
          <strong>主要节点:</strong>
          <div style={{ marginLeft: '10px', fontSize: '11px' }}>
            {Object.keys(nodes).slice(0, 5).map(name => (
              <div key={name}>• {name}</div>
            ))}
            {Object.keys(nodes).length > 5 && <div>... 还有 {Object.keys(nodes).length - 5} 个</div>}
          </div>
        </div>
      )}
      
      {materials && (
        <div>
          <strong>材质列表:</strong>
          <div style={{ marginLeft: '10px', fontSize: '11px' }}>
            {Object.keys(materials).slice(0, 3).map(name => (
              <div key={name}>• {name}</div>
            ))}
            {Object.keys(materials).length > 3 && <div>... 还有 {Object.keys(materials).length - 3} 个</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// 控制面板组件
function ControlPanel({ 
  modelProps, 
  setModelProps, 
  animationState, 
  setAnimationState,
  environment,
  setEnvironment,
  onReset 
}) {
  return (
    <div style={{
      position: 'absolute',
      top: 20,
      right: 20,
      background: 'rgba(0,0,0,0.8)',
      color: 'white',
      padding: '20px',
      borderRadius: '10px',
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      minWidth: '250px',
      zIndex: 100
    }}>
      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>
        🪑 餐桌模型控制
      </h3>
      
      {/* 模型变换控制 */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>
          缩放: {modelProps.scale?.[0]?.toFixed(1) || 1.0}
        </label>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={modelProps.scale?.[0] || 1}
          onChange={(e) => {
            const scale = parseFloat(e.target.value);
            setModelProps(prev => ({
              ...prev,
              scale: [scale, scale, scale]
            }));
          }}
          style={{ width: '100%' }}
        />
      </div>

      {/* Y轴旋转 */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px' }}>
          旋转: {((modelProps.rotation?.[1] || 0) * 180 / Math.PI).toFixed(0)}°
        </label>
        <input
          type="range"
          min="0"
          max={Math.PI * 2}
          step="0.1"
          value={modelProps.rotation?.[1] || 0}
          onChange={(e) => {
            const rotation = parseFloat(e.target.value);
            setModelProps(prev => ({
              ...prev,
              rotation: [0, rotation, 0]
            }));
          }}
          style={{ width: '100%' }}
        />
      </div>

      {/* 动画控制 */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '8px' }}>
          动画效果:
        </label>
        {['none', 'rotate', 'float', 'pulse'].map(animation => (
          <label key={animation} style={{ display: 'block', marginBottom: '5px' }}>
            <input
              type="radio"
              name="animation"
              value={animation}
              checked={animationState === animation}
              onChange={(e) => setAnimationState(e.target.value)}
              style={{ marginRight: '8px' }}
            />
            {animation === 'none' ? '无' : 
             animation === 'rotate' ? '旋转' :
             animation === 'float' ? '漂浮' : '脉冲'}
          </label>
        ))}
      </div>

      {/* 环境控制 */}
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: '8px' }}>
          环境预设:
        </label>
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value)}
          style={{
            width: '100%',
            padding: '5px',
            borderRadius: '3px',
            border: '1px solid #ccc'
          }}
        >
          <option value="studio">工作室</option>
          <option value="city">城市</option>
          <option value="sunset">日落</option>
          <option value="dawn">黎明</option>
          <option value="night">夜晚</option>
          <option value="warehouse">仓库</option>
        </select>
      </div>

      {/* 重置按钮 */}
      <button
        onClick={onReset}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '14px'
        }}
      >
        🔄 重置所有设置
      </button>
    </div>
  );
}

// 场景内容组件
function SceneContent({ modelProps, animationState, environment }) {
  return (
    <>
      {/* 环境光照 */}
      <Environment preset={environment} />
      
      {/* 基础光照 */}
      <ambientLight intensity={0.2} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      
      {/* 餐桌模型 */}
      <Center>
        <DiningSetModel 
          modelProps={modelProps}
          animationState={animationState}
        />
      </Center>
      
      {/* 地面阴影 */}
      <ContactShadows 
        position={[0, -1, 0]}
        opacity={0.4}
        scale={10}
        blur={2}
        far={4}
      />
      
      {/* 地面 */}
      <mesh position={[0, -1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
    </>
  );
}

// 模型信息提供者组件
function ModelInfoProvider() {
  const { nodes, materials } = useGLTF('/src/assets/Dining_Set.glb');
  
  return (
    <Html>
      <ModelInfo nodes={nodes} materials={materials} />
    </Html>
  );
}

// 主组件
export default function ModelLoaderExample() {
  const [modelProps, setModelProps] = useState({
    scale: [1, 1, 1],
    position: [0, 0, 0],
    rotation: [0, 0, 0]
  });
  
  const [animationState, setAnimationState] = useState('none');
  const [environment, setEnvironment] = useState('studio');

  const resetSettings = () => {
    setModelProps({
      scale: [1, 1, 1],
      position: [0, 0, 0],
      rotation: [0, 0, 0]
    });
    setAnimationState('none');
    setEnvironment('studio');
  };

  // 预加载模型
  useEffect(() => {
    useGLTF.preload('/src/assets/Dining_Set.glb');
  }, []);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ControlPanel
        modelProps={modelProps}
        setModelProps={setModelProps}
        animationState={animationState}
        setAnimationState={setAnimationState}
        environment={environment}
        setEnvironment={setEnvironment}
        onReset={resetSettings}
      />

      <Canvas
        camera={{ position: [5, 5, 5], fov: 50 }}
        shadows
        style={{ background: 'linear-gradient(180deg, #87CEEB 0%, #f0f8ff 100%)' }}
      >
        <Suspense fallback={<LoadingScreen />}>
          <SceneContent 
            modelProps={modelProps}
            animationState={animationState}
            environment={environment}
          />
          
          {/* 模型信息组件 - 单独的模型加载实例 */}
          <ModelInfoProvider />
        </Suspense>
        
        {/* 相机控制 */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={2}
          maxDistance={100}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  );
}

// 预加载模型以提高性能
useGLTF.preload('/src/assets/Dining_Set.glb');
