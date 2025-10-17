import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCasino } from '../context/CasinoContext';
import './Slots.css';

interface FallingCoin {
  id: number;
  x: number;
  delay: number;
}

const Slots = () => {
  const navigate = useNavigate();
  const { addBalance, subtractBalance } = useCasino();

  const symbols = ['🍒', '🍋', '🍊', '🍇', '⭐', '💎', '7️⃣'];
  const [reels, setReels] = useState<string[]>(['🍒', '🍒', '🍒']);
  const [spinning, setSpinning] = useState(false);
  const [bet, setBet] = useState(10);
  const [message, setMessage] = useState('');
  const [winAmount, setWinAmount] = useState(0);
  const [fallingCoins, setFallingCoins] = useState<FallingCoin[]>([]);
  const [isJackpot, setIsJackpot] = useState(false);

  const payouts = {
    '7️⃣7️⃣7️⃣': 100,
    '💎💎💎': 50,
    '⭐⭐⭐': 25,
    '🍇🍇🍇': 15,
    '🍊🍊🍊': 10,
    '🍋🍋🍋': 8,
    '🍒🍒🍒': 5,
  };

  const betOptions = [10, 25, 50, 100, 500];

  const spin = () => {
    if (spinning) return;

    if (!subtractBalance(bet)) {
      setMessage('❌ Saldo insuficiente');
      setTimeout(() => setMessage(''), 2000);
      return;
    }

    setSpinning(true);
    setMessage('');
    setWinAmount(0);

    const spinDuration = 2000;
    const intervalTime = 100;
    let elapsed = 0;

    const spinInterval = setInterval(() => {
      setReels([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
      ]);

      elapsed += intervalTime;

      if (elapsed >= spinDuration) {
        clearInterval(spinInterval);
        
        const finalReels = [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
        ];

        setReels(finalReels);
        setSpinning(false);
        checkWin(finalReels);
      }
    }, intervalTime);
  };

  const checkWin = (finalReels: string[]) => {
    const combination = finalReels.join('');
    const payout = payouts[combination as keyof typeof payouts];

    if (payout) {
      const winnings = bet * payout;
      addBalance(winnings);
      setWinAmount(winnings);
      setMessage(`🎉 ¡JACKPOT! Ganaste €${winnings} (${payout}x)`);
      
      // Crear monedas cayendo
      const coins: FallingCoin[] = [];
      const numCoins = payout >= 50 ? 50 : 30;
      for (let i = 0; i < numCoins; i++) {
        coins.push({
          id: Date.now() + i,
          x: Math.random() * 100,
          delay: Math.random() * 1
        });
      }
      setFallingCoins(coins);
      
      // Jackpot effect para premios grandes
      if (payout >= 50) {
        setIsJackpot(true);
        setTimeout(() => setIsJackpot(false), 5000);
      }
      
      setTimeout(() => setFallingCoins([]), 4000);
    } else if (finalReels[0] === finalReels[1] || finalReels[1] === finalReels[2] || finalReels[0] === finalReels[2]) {
      const smallWin = Math.floor(bet * 1.5);
      addBalance(smallWin);
      setWinAmount(smallWin);
      setMessage(`✨ ¡Par! Ganaste €${smallWin}`);
    } else {
      setMessage('😔 Intenta de nuevo');
    }

    setTimeout(() => {
      setMessage('');
    }, 4000);
  };

  return (
    <div className="slots-container">
      {isJackpot && (
        <motion.div
          className="jackpot-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="jackpot-text"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity
            }}
          >
            💰 JACKPOT! 💰
          </motion.div>
        </motion.div>
      )}

      <AnimatePresence>
        {fallingCoins.map(coin => (
          <motion.div
            key={coin.id}
            className="falling-coin"
            initial={{ 
              top: -50,
              left: `${coin.x}%`,
              rotate: 0
            }}
            animate={{ 
              top: '100vh',
              rotate: 720
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 2,
              delay: coin.delay,
              ease: 'easeIn'
            }}
          >
            💰
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="slots-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Volver al Lobby
        </button>
        <h2 className="game-title-header">Tragamonedas de Lujo</h2>
        <div className="current-bet-display">
          Apuesta: €{bet}
        </div>
      </div>

      <div className="slots-machine">
        <div className="machine-top">
          <div className="machine-sign">
            <span className="gradient-text">LUXURY SLOTS</span>
          </div>
          <div className="machine-lights">
            {[0, 1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                className="light"
                animate={spinning || isJackpot ? {
                  opacity: [0.3, 1, 0.3],
                  scale: [1, 1.2, 1]
                } : {}}
                transition={{
                  duration: 0.5,
                  delay: i * 0.1,
                  repeat: Infinity
                }}
              />
            ))}
          </div>
        </div>

        <div className="machine-body">
          <div className="display-panel">
            {message && (
              <motion.div
                className="message-display"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                {message}
              </motion.div>
            )}
            {winAmount > 0 && !spinning && (
              <motion.div
                className="win-animation"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
              >
                +€{winAmount}
              </motion.div>
            )}
          </div>

          <div className="reels-container">
            <div className="reels-frame">
              {reels.map((symbol, index) => (
                <div key={index} className="reel">
                  <motion.div
                    className="reel-symbol"
                    animate={spinning ? {
                      y: [0, -20, 0],
                    } : {}}
                    transition={spinning ? {
                      duration: 0.2,
                      repeat: Infinity,
                      ease: 'linear',
                    } : {}}
                  >
                    {symbol}
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          <div className="payout-table">
            <h3 className="payout-title">Tabla de Pagos</h3>
            <div className="payout-grid">
              {Object.entries(payouts).map(([combo, multiplier]) => (
                <div key={combo} className="payout-row">
                  <div className="payout-combo">
                    {combo.split('').map((char, idx) => (
                      <span key={idx} className="payout-symbol">{char}</span>
                    ))}
                  </div>
                  <div className="payout-value">{multiplier}x</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="machine-bottom">
          <div className="bet-selector">
            <label className="bet-label">Selecciona Apuesta:</label>
            <div className="bet-buttons">
              {betOptions.map(amount => (
                <button
                  key={amount}
                  className={`bet-option ${bet === amount ? 'active' : ''}`}
                  onClick={() => setBet(amount)}
                  disabled={spinning}
                >
                  €{amount}
                </button>
              ))}
            </div>
          </div>

          <button
            className="spin-button"
            onClick={spin}
            disabled={spinning}
          >
            <div className="spin-button-inner">
              <span className="spin-text">{spinning ? 'GIRANDO...' : 'GIRAR'}</span>
              <span className="spin-icon">🎰</span>
            </div>
          </button>
        </div>
      </div>

      <div className="slots-info">
        <div className="info-card">
          <div className="info-icon">💡</div>
          <div className="info-content">
            <h4>Cómo Jugar</h4>
            <p>Selecciona tu apuesta y presiona GIRAR. Tres símbolos iguales ganan el multiplicador completo.</p>
          </div>
        </div>
        <div className="info-card">
          <div className="info-icon">🎁</div>
          <div className="info-content">
            <h4>Premio Especial</h4>
            <p>Dos símbolos iguales ganan 1.5x tu apuesta. ¡Mantén girando!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Slots;
