import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCasino } from '../context/CasinoContext';
import './HorseRacing.css';

interface Horse {
  id: number;
  name: string;
  color: string;
  position: number;
  speed: number;
  odds: number;
}

interface DustParticle {
  id: number;
  horseId: number;
  x: number;
}

const HorseRacing = () => {
  const navigate = useNavigate();
  const { addBalance, subtractBalance } = useCasino();

  const [horses, setHorses] = useState<Horse[]>([
    { id: 1, name: 'Thunder', color: '#e74c3c', position: 0, speed: 0, odds: 2.5 },
    { id: 2, name: 'Lightning', color: '#3498db', position: 0, speed: 0, odds: 3.0 },
    { id: 3, name: 'Shadow', color: '#2c3e50', position: 0, speed: 0, odds: 4.0 },
    { id: 4, name: 'Golden Star', color: '#f39c12', position: 0, speed: 0, odds: 3.5 },
    { id: 5, name: 'Midnight', color: '#8e44ad', position: 0, speed: 0, odds: 5.0 },
  ]);

  const [racing, setRacing] = useState(false);
  const [winner, setWinner] = useState<Horse | null>(null);
  const [selectedHorse, setSelectedHorse] = useState<number | null>(null);
  const [bet, setBet] = useState(0);
  const [message, setMessage] = useState('');
  const [dustParticles, setDustParticles] = useState<DustParticle[]>([]);
  const [showVictoryEffect, setShowVictoryEffect] = useState(false);

  const chipValues = [10, 25, 50, 100, 500];

  useEffect(() => {
    if (racing) {
      const raceInterval = setInterval(() => {
        setHorses(prevHorses => {
          const updatedHorses = prevHorses.map(horse => {
            const randomSpeed = Math.random() * 3 + horse.speed;
            const newPosition = Math.min(horse.position + randomSpeed, 100);
            
            // Crear partículas de polvo
            if (newPosition < 100) {
              setDustParticles(prev => [
                ...prev.slice(-20),
                {
                  id: Date.now() + Math.random(),
                  horseId: horse.id,
                  x: newPosition
                }
              ]);
            }
            
            return { ...horse, position: newPosition };
          });

          const finishedHorse = updatedHorses.find(h => h.position >= 100);
          if (finishedHorse && !winner) {
            setWinner(finishedHorse);
            setRacing(false);
            determineResult(finishedHorse);
          }

          return updatedHorses;
        });
      }, 100);

      return () => clearInterval(raceInterval);
    }
  }, [racing, winner]);

  const placeBet = (horseId: number, amount: number) => {
    if (racing) return;

    if (subtractBalance(amount)) {
      setSelectedHorse(horseId);
      setBet(amount);
      const horse = horses.find(h => h.id === horseId);
      setMessage(`✓ Apostaste €${amount} a ${horse?.name} (${horse?.odds}x)`);
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage('❌ Saldo insuficiente');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const startRace = () => {
    if (!selectedHorse || bet === 0) {
      setMessage('⚠️ Selecciona un caballo y coloca tu apuesta');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    setRacing(true);
    setWinner(null);
    setMessage('¡La carrera ha comenzado!');

    setHorses(prevHorses =>
      prevHorses.map(horse => ({
        ...horse,
        position: 0,
        speed: Math.random() * 1.5 + 0.5
      }))
    );
  };

  const determineResult = (winningHorse: Horse) => {
    if (selectedHorse === winningHorse.id) {
      const winAmount = Math.floor(bet * winningHorse.odds);
      addBalance(winAmount);
      setMessage(`🏆 ¡${winningHorse.name} GANÓ! Ganaste €${winAmount}`);
      setShowVictoryEffect(true);
      setTimeout(() => setShowVictoryEffect(false), 4000);
    } else {
      setMessage(`😔 ${winningHorse.name} ganó. Mejor suerte la próxima vez.`);
    }
  };

  const resetRace = () => {
    setHorses(prevHorses =>
      prevHorses.map(horse => ({
        ...horse,
        position: 0,
        speed: 0
      }))
    );
    setWinner(null);
    setSelectedHorse(null);
    setBet(0);
    setMessage('');
    setDustParticles([]);
    setShowVictoryEffect(false);
  };

  return (
    <div className="horse-racing-container">
      {showVictoryEffect && (
        <div className="victory-celebration">
          <motion.div
            className="victory-text"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            🏆 ¡VICTORIA! 🏆
          </motion.div>
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              className="trophy-particle"
              initial={{ 
                x: window.innerWidth / 2, 
                y: window.innerHeight / 2,
                scale: 0 
              }}
              animate={{ 
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: [0, 1, 0]
              }}
              transition={{ 
                duration: 2,
                delay: Math.random() * 0.5 
              }}
            />
          ))}
        </div>
      )}

      <div className="horse-racing-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Volver al Lobby
        </button>
        <h2 className="game-title-header">Carreras de Caballos</h2>
        {bet > 0 && selectedHorse && (
          <div className="current-bet">
            Apuesta: €{bet} a {horses.find(h => h.id === selectedHorse)?.name}
          </div>
        )}
      </div>

      {message && (
        <motion.div
          className="message-banner"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
        >
          {message}
        </motion.div>
      )}

      <div className="race-track">
        <div className="track-header">
          <h3 className="track-title">Pista de Carreras</h3>
          <div className="track-weather">☀️ Condiciones: Óptimas</div>
        </div>

        <div className="track-lanes">
          {horses.map((horse, index) => (
            <div key={horse.id} className="lane">
              <div className="lane-number">{index + 1}</div>
              <div className="lane-track">
                <div className="track-markers">
                  <div className="marker start">Inicio</div>
                  <div className="marker quarter">25%</div>
                  <div className="marker half">50%</div>
                  <div className="marker three-quarter">75%</div>
                  <div className="marker finish">Meta</div>
                </div>
                
                {/* Partículas de polvo */}
                <AnimatePresence>
                  {dustParticles
                    .filter(p => p.horseId === horse.id)
                    .slice(-5)
                    .map(particle => (
                      <motion.div
                        key={particle.id}
                        className="dust-particle"
                        initial={{ 
                          left: `${particle.x}%`,
                          opacity: 0.6,
                          scale: 1
                        }}
                        animate={{ 
                          opacity: 0,
                          scale: 2,
                          y: -20
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8 }}
                      />
                    ))}
                </AnimatePresence>
                
                <motion.div
                  className="horse-icon"
                  style={{ backgroundColor: horse.color }}
                  animate={{ left: `${horse.position}%` }}
                  transition={{ duration: 0.1 }}
                >
                  <span className="horse-emoji">🐎</span>
                  <motion.div
                    className="speed-lines"
                    animate={racing && horse.position < 100 ? {
                      opacity: [0.5, 0, 0.5]
                    } : {}}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity
                    }}
                  />
                </motion.div>
                {winner && winner.id === horse.id && (
                  <motion.div
                    className="winner-flag"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    🏁
                  </motion.div>
                )}
              </div>
              <div className="lane-info">
                <div className="horse-name" style={{ color: horse.color }}>
                  {horse.name}
                </div>
                <div className="horse-odds">{horse.odds}x</div>
              </div>
            </div>
          ))}
        </div>

        <div className="finish-line"></div>
      </div>

      <div className="betting-area">
        <div className="horse-selection">
          <h3 className="section-title">Selecciona tu Caballo</h3>
          <div className="horse-cards">
            {horses.map(horse => (
              <div
                key={horse.id}
                className={`horse-card ${selectedHorse === horse.id ? 'selected' : ''} ${racing ? 'disabled' : ''}`}
                onClick={() => !racing && setSelectedHorse(horse.id)}
              >
                <div className="horse-card-header" style={{ borderTopColor: horse.color }}>
                  <div className="horse-card-icon" style={{ backgroundColor: horse.color }}>
                    🐎
                  </div>
                </div>
                <div className="horse-card-body">
                  <div className="horse-card-name">{horse.name}</div>
                  <div className="horse-card-odds">Cuota: {horse.odds}x</div>
                  {selectedHorse === horse.id && (
                    <div className="selected-badge">✓ Seleccionado</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedHorse && !racing && (
          <motion.div
            className="chip-selection-area"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="section-title">Coloca tu Apuesta</h3>
            <div className="chips-grid">
              {chipValues.map(value => (
                <button
                  key={value}
                  className={`chip-bet-btn ${bet === value ? 'selected' : ''}`}
                  onClick={() => placeBet(selectedHorse, value)}
                  disabled={racing}
                >
                  <div className="chip-face-racing">
                    <span>€{value}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <div className="race-controls">
          {!racing && !winner && bet > 0 && (
            <button className="control-btn start-btn" onClick={startRace}>
              🏁 Iniciar Carrera
            </button>
          )}
          {winner && (
            <button className="control-btn reset-btn" onClick={resetRace}>
              🔄 Nueva Carrera
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HorseRacing;
