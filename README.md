# 🌟 React Three.js 学习项目

这是一个基于 **React Three Fiber (R3F)** 的 3D 学习项目，包含多个交互式示例，帮助学习 Three.js 在 React 中的应用。

## 🚀 技术栈

- **React 18** - 现代 React 框架
- **React Three Fiber** - Three.js 的 React 渲染器
- **@react-three/drei** - R3F 的实用工具库
- **Three.js** - 3D 图形库
- **Vite** - 快速构建工具

## 📦 安装和运行

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm run dev

# 构建生产版本
pnpm run build
```

## 🎮 示例列表

### 1. 旋转立方体 (RotateCubeExample)

**学习内容：** 基础 3D 渲染和动画

- ✨ 基础几何体和材质
- 🔄 使用 `useFrame` 实现动画
- 💡 光照系统基础
- 🎮 OrbitControls 相机控制

### 2. 太阳系轨道 (OrbitInteractiveExample)  

**学习内容：** 复杂动画和层级结构

- 🌍 多层级 3D 对象组织
- 🌙 天体运动模拟
- 🎨 材质属性 (roughness, metalness, emissive)
- 🌈 渐变背景和光影效果

### 3. 物理弹球 (BouncingBallExample)

**学习内容：** 物理模拟和碰撞检测

- ⚽ 真实物理运动 (重力、阻尼)
- 💥 球体间碰撞检测和响应
- 🔄 Context API 状态管理
- 🎯 边界检测和反弹效果

### 4. 3D 星空 (StarfieldExample) ⭐

**学习内容：** 粒子系统和鼠标交互

- ✨ 大规模粒子系统 (2000+ 粒子)
- 🖱️ 鼠标跟随效果
- 🌟 动态闪烁和颜色变化
- 🌠 流星效果
- 🎨 加法混合模式发光效果

## 🎯 核心知识点

### 基础概念

- **Mesh = Geometry + Material**
- **useFrame** - 动画循环
- **useRef** - 3D 对象引用
- **Canvas** - 3D 场景容器

### 几何体 (Geometry)

```jsx
<boxGeometry args={[2, 2, 2]} />
<sphereGeometry args={[1, 32, 32]} />
<planeGeometry args={[10, 10]} />
```

### 材质 (Material)

```jsx
<meshBasicMaterial color="red" />
<meshStandardMaterial roughness={0.5} metalness={0.8} />
<pointsMaterial size={2} transparent />
```

### 光照系统

```jsx
<ambientLight intensity={0.4} />
<directionalLight position={[10, 10, 10]} />
<pointLight position={[0, 0, 0]} />
```

### 粒子系统

```jsx
<points>
  <bufferGeometry>
    <bufferAttribute attach="attributes-position" />
  </bufferGeometry>
  <pointsMaterial />
</points>
```

## 🔧 性能优化技巧

### 1. 使用 BufferGeometry

```jsx
// ✅ 高性能：直接操作显存数据
const positions = new Float32Array(count * 3)
positionAttribute.needsUpdate = true
```

### 2. 避免不必要的重渲染

```jsx
// ✅ 使用 useRef 而不是 useState 进行高频更新
const physics = useRef({ position: {...}, velocity: {...} })
```

### 3. 批量渲染

```jsx
// ✅ 2000 个粒子只需一次绘制调用
<points>...</points>
```

## 🎨 视觉效果技巧

### 材质属性调优

```jsx
// 金属效果
<meshStandardMaterial roughness={0.1} metalness={1.0} />

// 发光效果  
<meshBasicMaterial emissive="yellow" />

// 透明发光
<pointsMaterial blending={THREE.AdditiveBlending} />
```

### 动画技巧

```jsx
// 自然闪烁
const twinkle = Math.sin(time * speed + offset) * 0.5 + 0.5

// 距离衰减
const influence = 1 / (1 + distance * 0.01)
```

## 🎮 交互控制

### OrbitControls 配置

```jsx
<OrbitControls
  enableDamping={true}      // 惯性效果
  dampingFactor={0.05}      // 阻尼强度
  minDistance={10}          // 最小距离
  maxDistance={100}         // 最大距离
  enablePan={true}          // 启用平移
/>
```

### 鼠标交互

```jsx
const { pointer } = useThree()
// pointer.x, pointer.y 范围: -1 到 1
```

## 📚 学习路径建议

### 初级 (Week 1-2)

1. 理解 Mesh = Geometry + Material
2. 掌握基础动画 (useFrame)
3. 学会使用 OrbitControls

### 中级 (Week 3-4)

1. 物理模拟和碰撞检测
2. 复杂场景组织
3. 材质属性深入理解

### 高级 (Week 5+)

1. 大规模粒子系统
2. 自定义着色器
3. 性能优化技巧

## 🐛 常见问题

### Q: Hook 错误

```
Error: R3F: Hooks can only be used within the Canvas component!
```

**解决方案：** `useThree`, `useFrame` 等 hooks 只能在 `<Canvas>` 内部使用

### Q: 性能问题

**解决方案：**

- 使用 `useRef` 代替 `useState` 进行高频更新
- 合理使用 `BufferGeometry`
- 避免在 `useFrame` 中创建新对象

### Q: 材质不显示

**解决方案：**

- 检查光照设置
- 确认相机位置
- 验证几何体大小

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！
