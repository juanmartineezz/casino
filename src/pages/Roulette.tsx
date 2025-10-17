import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCasino } from '../context/CasinoContext';
import './Roulette.css';

interface Bet {
  type: string;
  amount: number;
  numbers: number[];
}

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
}

const Roulette = () => {
  const navigate = useNavigate();
  const { addBalance, subtractBalance } = useCasino();
  
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [ballRotation, setBallRotation] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [selectedChip, setSelectedChip] = useState(10);
  const [message, setMessage] = useState('');
  const [winAmount, setWinAmount] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);

  const rouletteNumbers = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
  ];

  const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const blackNumbers = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

  const getNumberColor = (num: number) => {
    if (num === 0) return 'green';
    return redNumbers.includes(num) ? 'red' : 'black';
  };

  const chipValues = [10, 25, 50, 100, 500];

  const placeBet = (type: string, numbers: number[]) => {
    if (spinning) return;
    
    if (!subtractBalance(selectedChip)) {
      setMessage('❌ Saldo insuficiente');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    const newBet: Bet = { type, amount: selectedChip, numbers };
    setBets([...bets, newBet]);
    setMessage(`✓ Apuesta de €${selectedChip} en ${type}`);
    setTimeout(() => setMessage(''), 2000);
  };

  const clearBets = () => {
    const totalBets = bets.reduce((sum, bet) => sum + bet.amount, 0);
    addBalance(totalBets);
    setBets([]);
    setMessage('Apuestas canceladas');
    setTimeout(() => setMessage(''), 2000);
  };

  const createParticles = (isWin: boolean) => {
    const newParticles: Particle[] = [];
    const colors = isWin 
      ? ['#d4af37', '#f2d06b', '#ffd700', '#ffed4e'] 
      : ['#e74c3c', '#c0392b', '#ff6b6b'];
    
    for (let i = 0; i < 30; i++) {
      newParticles.push({
        id: Date.now() + i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    setParticles(newParticles);
    setTimeout(() => setParticles([]), 3000);
  };

  const spin = () => {
    if (bets.length === 0) {
      setMessage('⚠️ Coloca al menos una apuesta');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    setSpinning(true);
    setMessage('¡Girando la ruleta!');
    setWinAmount(0);
    setShowConfetti(false);

    const winningNumber = rouletteNumbers[Math.floor(Math.random() * rouletteNumbers.length)];
    const indexInWheel = rouletteNumbers.indexOf(winningNumber);
    const segmentAngle = 360 / rouletteNumbers.length;
    const targetRotation = 360 * 5 + (360 - indexInWheel * segmentAngle);
    
    // Animación de la bola en dirección opuesta
    const ballTargetRotation = -(360 * 7 + Math.random() * 360);

    setRotation(targetRotation);
    setBallRotation(ballTargetRotation);

    setTimeout(() => {
      setResult(winningNumber);
      calculateWinnings(winningNumber);
      setSpinning(false);
    }, 5000);
  };

  const calculateWinnings = (winningNumber: number) => {
    let totalWin = 0;

    bets.forEach(bet => {
      if (bet.numbers.includes(winningNumber)) {
        let payout = 0;
        
        if (bet.type.startsWith('Número')) {
          payout = bet.amount * 36;
        } else if (bet.type === 'Rojo' || bet.type === 'Negro' || bet.type === 'Par' || bet.type === 'Impar' || bet.type === '1-18' || bet.type === '19-36') {
          payout = bet.amount * 2;
        } else if (bet.type.startsWith('Docena') || bet.type.startsWith('Columna')) {
          payout = bet.amount * 3;
        }
        
        totalWin += payout;
      }
    });

    if (totalWin > 0) {
      addBalance(totalWin);
      setWinAmount(totalWin);
      setMessage(`🎉 ¡GANASTE €${totalWin}!`);
      setShowConfetti(true);
      createParticles(true);
    } else {
      setMessage('😔 No ganaste esta vez');
      createParticles(false);
    }

    setTimeout(() => {
      setMessage('');
      setShowConfetti(false);
    }, 4000);

    setBets([]);
  };

  const getTotalBets = () => bets.reduce((sum, bet) => sum + bet.amount, 0);

  return (
    <div className="roulette-container">
      <div className="roulette-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Volver al Lobby
        </button>
        <h2 className="game-title-header">Ruleta Europea</h2>
        <div className="total-bets">
          Total apostado: €{getTotalBets()}
        </div>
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

      <div className="roulette-main">
        <div className="wheel-section">
          {/* Partículas de celebración */}
          <AnimatePresence>
            {particles.map(particle => (
              <motion.div
                key={particle.id}
                className="particle"
                initial={{ 
                  x: '50%', 
                  y: '50%', 
                  scale: 0,
                  opacity: 1 
                }}
                animate={{ 
                  x: `${particle.x}%`, 
                  y: `${particle.y}%`,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0]
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2 }}
                style={{ 
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: particle.color,
                  boxShadow: `0 0 10px ${particle.color}`,
                  pointerEvents: 'none',
                  zIndex: 100
                }}
              />
            ))}
          </AnimatePresence>

          {/* Confetti effect */}
          {showConfetti && (
            <div className="confetti-container">
              {Array.from({ length: 50 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="confetti"
                  initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
                  animate={{ 
                    y: 600, 
                    x: (Math.random() - 0.5) * 400,
                    opacity: 0,
                    rotate: Math.random() * 360
                  }}
                  transition={{ 
                    duration: 3,
                    delay: Math.random() * 0.5,
                    ease: 'easeOut'
                  }}
                  style={{
                    backgroundColor: ['#d4af37', '#f2d06b', '#ffd700', '#ff6b6b', '#4ecdc4'][i % 5]
                  }}
                />
              ))}
            </div>
          )}

          <div className="wheel-container">
            <motion.div
              className="roulette-wheel"
              animate={{ rotate: rotation }}
              transition={{
                duration: 5,
                ease: [0.25, 0.1, 0.25, 1]
              }}
            >
              {rouletteNumbers.map((num, index) => {
                const angle = (index * 360) / rouletteNumbers.length;
                return (
                  <div
                    key={index}
                    className={`wheel-number ${getNumberColor(num)}`}
                    style={{
                      transform: `rotate(${angle}deg) translateY(-140px)`
                    }}
                  >
                    <span style={{ transform: `rotate(-${angle}deg)` }}>
                      {num}
                    </span>
                  </div>
                );
              })}
              <div className="wheel-center">
                <div className="wheel-center-inner">
                  <div className="wheel-logo">♦</div>
                </div>
              </div>
              
              {/* Bola de la ruleta */}
              <motion.div
                className="roulette-ball"
                animate={{ 
                  rotate: ballRotation,
                }}
                transition={{
                  duration: 5,
                  ease: [0.25, 0.1, 0.25, 1]
                }}
              >
                <div className="ball"></div>
              </motion.div>
            </motion.div>
            <div className="wheel-pointer">
              <div className="pointer-glow"></div>
            </div>
            
            {/* Luces decorativas alrededor de la ruleta */}
            <div className="wheel-lights">
              {Array.from({ length: 12 }).map((_, i) => (
                <div 
                  key={i} 
                  className="wheel-light"
                  style={{
                    transform: `rotate(${i * 30}deg) translateY(-220px)`
                  }}
                >
                  <div className="light-bulb"></div>
                </div>
              ))}
            </div>
          </div>

          {result !== null && !spinning && (
            <motion.div
              className="result-display"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <div className={`result-number ${getNumberColor(result)}`}>
                {result}
              </div>
              {winAmount > 0 && (
                <div className="win-display">+€{winAmount}</div>
              )}
            </motion.div>
          )}
        </div>

        <div className="betting-section">
          <div className="chip-selector">
            <div className="chip-label">Fichas:</div>
            <div className="chips">
              {chipValues.map(value => (
                <button
                  key={value}
                  className={`chip-button ${selectedChip === value ? 'selected' : ''}`}
                  onClick={() => setSelectedChip(value)}
                  disabled={spinning}
                >
                  <div className="chip-face">
                    <span>€{value}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="betting-table">
            <div className="numbers-grid">
              <div className="zero-cell">
                <button
                  className="bet-button green"
                  onClick={() => placeBet('Número 0', [0])}
                  disabled={spinning}
                >
                  0
                </button>
              </div>
              
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36].map(num => (
                <button
                  key={num}
                  className={`bet-button ${getNumberColor(num)}`}
                  onClick={() => placeBet(`Número ${num}`, [num])}
                  disabled={spinning}
                >
                  {num}
                </button>
              ))}
            </div>

            <div className="outside-bets">
              <button
                className="outside-bet"
                onClick={() => placeBet('1-18', Array.from({ length: 18 }, (_, i) => i + 1))}
                disabled={spinning}
              >
                1-18
              </button>
              <button
                className="outside-bet"
                onClick={() => placeBet('Par', [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36])}
                disabled={spinning}
              >
                PAR
              </button>
              <button
                className="outside-bet red-bg"
                onClick={() => placeBet('Rojo', redNumbers)}
                disabled={spinning}
              >
                ROJO
              </button>
              <button
                className="outside-bet black-bg"
                onClick={() => placeBet('Negro', blackNumbers)}
                disabled={spinning}
              >
                NEGRO
              </button>
              <button
                className="outside-bet"
                onClick={() => placeBet('Impar', [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35])}
                disabled={spinning}
              >
                IMPAR
              </button>
              <button
                className="outside-bet"
                onClick={() => placeBet('19-36', Array.from({ length: 18 }, (_, i) => i + 19))}
                disabled={spinning}
              >
                19-36
              </button>
            </div>

            <div className="dozen-bets">
              <button
                className="dozen-bet"
                onClick={() => placeBet('Docena 1', Array.from({ length: 12 }, (_, i) => i + 1))}
                disabled={spinning}
              >
                1ª DOCENA
              </button>
              <button
                className="dozen-bet"
                onClick={() => placeBet('Docena 2', Array.from({ length: 12 }, (_, i) => i + 13))}
                disabled={spinning}
              >
                2ª DOCENA
              </button>
              <button
                className="dozen-bet"
                onClick={() => placeBet('Docena 3', Array.from({ length: 12 }, (_, i) => i + 25))}
                disabled={spinning}
              >
                3ª DOCENA
              </button>
            </div>
          </div>

          <div className="action-buttons">
            <button
              className="action-btn clear-btn"
              onClick={clearBets}
              disabled={spinning || bets.length === 0}
            >
              Limpiar Apuestas
            </button>
            <button
              className="action-btn spin-btn"
              onClick={spin}
              disabled={spinning || bets.length === 0}
            >
              {spinning ? 'Girando...' : 'GIRAR'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Roulette;
