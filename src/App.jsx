import './sim/sim.css';
import SimulationApp from './sim/SimulationApp.jsx';

/* GreenPulse — the app is a single, focused artefact: the community
   decarbonisation simulation, plus the click-any-house Home Lab device
   simulator inside it. */
export default function App() {
  return (
    <div className="app-sim">
      <SimulationApp />
    </div>
  );
}
