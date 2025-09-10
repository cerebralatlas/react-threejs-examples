import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef, useEffect, useState, createContext, useContext } from "react";

// 创建球体管理的上下文
const BallsContext = createContext();

// 碰撞检测和响应函数
function handleCollisions(balls) {
  const radius = 0.5; // 球的半径

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const ball1 = balls[i];
      const ball2 = balls[j];

      // 计算两球中心距离
      const dx = ball1.position.x - ball2.position.x;
      const dy = ball1.position.y - ball2.position.y;
      const dz = ball1.position.z - ball2.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

      // 检测碰撞
      if (distance < radius * 2) {
        // 防止除零错误
        const actualDistance = Math.max(distance, 0.01);

        // 计算碰撞法向量
        const nx = dx / actualDistance;
        const ny = dy / actualDistance;
        const nz = dz / actualDistance;

        // 分离重叠的球体
        const overlap = radius * 2 - actualDistance;
        const separation = overlap * 0.5;

        ball1.position.x += nx * separation;
        ball1.position.y += ny * separation;
        ball1.position.z += nz * separation;

        ball2.position.x -= nx * separation;
        ball2.position.y -= ny * separation;
        ball2.position.z -= nz * separation;

        // 计算相对速度
        const relVelX = ball1.velocity.x - ball2.velocity.x;
        const relVelY = ball1.velocity.y - ball2.velocity.y;
        const relVelZ = ball1.velocity.z - ball2.velocity.z;

        // 相对速度在法向的投影
        const velAlongNormal = relVelX * nx + relVelY * ny + relVelZ * nz;

        // 如果球体正在分离，不处理碰撞
        if (velAlongNormal > 0) continue;

        // 碰撞响应（简单版本：交换速度分量）
        const restitution = 0.8; // 恢复系数
        const impulse = (-(1 + restitution) * velAlongNormal) / 2;

        // 更新速度
        ball1.velocity.x += impulse * nx;
        ball1.velocity.y += impulse * ny;
        ball1.velocity.z += impulse * nz;

        ball2.velocity.x -= impulse * nx;
        ball2.velocity.y -= impulse * ny;
        ball2.velocity.z -= impulse * nz;
      }
    }
  }
}

// 单个弹跳球
function BouncingBall({
  position = [0, 0, 0],
  color = "orange",
  speed = 1,
  ballId,
}) {
  const ballRef = useRef();
  const ballsManager = useContext(BallsContext);

  // 使用 useRef 来存储物理状态
  const physics = useRef({
    id: ballId,
    position: { x: position[0], y: position[1] + 5, z: position[2] },
    velocity: { y: 0.15 * speed, x: 0.08 * speed, z: 0.05 * speed },
  });

  // 注册球体到管理器
  useEffect(() => {
    if (ballsManager) {
      ballsManager.addBall(physics.current);
      return () => ballsManager.removeBall(ballId);
    }
  }, [ballId, ballsManager]);

  useFrame(() => {
    if (!ballRef.current) return;

    // 物理参数
    const gravity = -0.008;
    const damping = 0.75;
    const groundLevel = 0.5;
    const wallBounce = 0.8;

    const pos = physics.current.position;
    const vel = physics.current.velocity;

    // 应用重力
    vel.y += gravity;

    // 更新位置
    pos.x += vel.x;
    pos.y += vel.y;
    pos.z += vel.z;

    // Y轴边界检测（地面反弹）
    if (pos.y <= groundLevel) {
      pos.y = groundLevel;
      vel.y = -vel.y * damping;

      if (Math.abs(vel.y) < 0.01) {
        vel.y = 0;
      }
    }

    // X轴边界检测（左右墙壁反弹）
    if (pos.x > 8 || pos.x < -8) {
      vel.x = -vel.x * wallBounce;
      pos.x = pos.x > 8 ? 8 : -8;
    }

    // Z轴边界检测（前后墙壁反弹）
    if (pos.z > 4 || pos.z < -4) {
      vel.z = -vel.z * wallBounce;
      pos.z = pos.z > 4 ? 4 : -4;
    }

    // 更新球的实际位置
    ballRef.current.position.set(pos.x, pos.y, pos.z);
  });

  return (
    <mesh ref={ballRef} castShadow>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

// 地面
function Ground() {
  return (
    <mesh position={[0, -0.1, 0]} receiveShadow>
      <boxGeometry args={[20, 0.2, 10]} />
      <meshStandardMaterial color="#444444" roughness={0.8} />
    </mesh>
  );
}

// 墙壁
function Walls() {
  return (
    <group>
      {/* 左墙 */}
      <mesh position={[-8.5, 3, 0]}>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color="#666666" opacity={0.5} transparent />
      </mesh>
      {/* 右墙 */}
      <mesh position={[8.5, 3, 0]}>
        <boxGeometry args={[0.2, 6, 10]} />
        <meshStandardMaterial color="#666666" opacity={0.5} transparent />
      </mesh>
      {/* 前墙 */}
      <mesh position={[0, 3, -4.5]}>
        <boxGeometry args={[18, 6, 0.2]} />
        <meshStandardMaterial color="#666666" opacity={0.5} transparent />
      </mesh>
      {/* 后墙 */}
      <mesh position={[0, 3, 4.5]}>
        <boxGeometry args={[18, 6, 0.2]} />
        <meshStandardMaterial color="#666666" opacity={0.5} transparent />
      </mesh>
    </group>
  );
}

// 重置按钮组件
function ResetButton({ onReset }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: 20,
        zIndex: 100,
      }}
    >
      <button
        onClick={onReset}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          backgroundColor: "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        重置动画
      </button>
    </div>
  );
}

// 球体管理器组件
function BallsManager({ children }) {
  const ballsRef = useRef([]);

  const addBall = (ball) => {
    ballsRef.current.push(ball);
  };

  const removeBall = (ballId) => {
    ballsRef.current = ballsRef.current.filter((ball) => ball.id !== ballId);
  };

  // 每帧处理碰撞
  useFrame(() => {
    if (ballsRef.current.length > 1) {
      handleCollisions(ballsRef.current);
    }
  });

  return (
    <BallsContext.Provider value={{ addBall, removeBall }}>
      {children}
    </BallsContext.Provider>
  );
}

export default function BouncingBallExample() {
  const [key, setKey] = useState(0); // 用于重置动画

  const resetAnimation = () => {
    setKey((prev) => prev + 1);
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <ResetButton onReset={resetAnimation} />

      <Canvas
        key={key} // key变化时重新渲染整个场景
        camera={{ position: [12, 10, 12], fov: 60 }}
        shadows // 启用阴影
        style={{
          background: "linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)",
        }}
      >
        {/* 光照设置 */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
        />

        {/* 球体管理器 */}
        <BallsManager>
          {/* 场景元素 */}
          <Ground />
          <Walls />

          {/* 多个弹跳球 */}
          <BouncingBall
            ballId="ball1"
            position={[0, 0, 0]}
            color="#FF6B6B"
            speed={1.2}
          />
          <BouncingBall
            ballId="ball2"
            position={[3, 0, 0]}
            color="#4ECDC4"
            speed={0.8}
          />
          <BouncingBall
            ballId="ball3"
            position={[-3, 0, 0]}
            color="#45B7D1"
            speed={1.5}
          />
          <BouncingBall
            ballId="ball4"
            position={[0, 0, 2]}
            color="#96CEB4"
            speed={1.0}
          />
          <BouncingBall
            ballId="ball5"
            position={[2, 0, -2]}
            color="#FFA07A"
            speed={0.9}
          />
        </BallsManager>

        {/* 相机控制 */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.2} // 限制相机不能看到地面下方
        />
      </Canvas>
    </div>
  );
}
