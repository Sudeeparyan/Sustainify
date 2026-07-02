import './sim/sim.css';
import SimulationApp from './sim/SimulationApp.jsx';

/* Suzi Collective — the app is now a single, focused artefact: the community
   decarbonisation simulation. (The original individual-home advisor screens are
   preserved under src/_archive for reference.) */
export default function App() {
  return (
    <div className="app-sim">
      <SimulationApp />
    </div>
  );
}
