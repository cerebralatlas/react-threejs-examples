// import RotateCubeExample from "./examples/RotateCubeExample"
// import OrbitInteractiveExample from "./examples/OrbitInteractiveExample"
// import StarfieldExample from "./examples/StarfieldExample"
import ModelLoaderExample from "./examples/ModelLoaderExample"

export default function App() {
  return (
    <div style={{
      margin: 0,
      padding: 0,
      width: '100vw',
      height: '100vh',
      overflow: 'hidden'
    }}>
      <ModelLoaderExample/>
    </div>
  )
}
