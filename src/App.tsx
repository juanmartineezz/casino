import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CasinoProvider } from './context/CasinoContext';
import Header from './components/Header';
import Lobby from './pages/Lobby';
import Roulette from './pages/Roulette';
import Blackjack from './pages/Blackjack';
import HorseRacing from './pages/HorseRacing';
import Slots from './pages/Slots';
import './index.css';

function App() {
  return (
    <CasinoProvider>
      <Router>
        <div className="app">
          <Header />
          <Routes>
            <Route path="/" element={<Lobby />} />
            <Route path="/roulette" element={<Roulette />} />
            <Route path="/blackjack" element={<Blackjack />} />
            <Route path="/horse-racing" element={<HorseRacing />} />
            <Route path="/slots" element={<Slots />} />
          </Routes>
        </div>
      </Router>
    </CasinoProvider>
  );
}

export default App;
