import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCasino } from '../context/CasinoContext';
import './Blackjack.css';

interface Card {
  suit: string;
  value: string;
  numValue: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
}

const Blackjack = () => {
  const navigate = useNavigate();
  const { addBalance, subtractBalance } = useCasino();

  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [bet, setBet] = useState(0);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealer' | 'finished'>('betting');
  const [message, setMessage] = useState('Coloca tu apuesta');
  const [dealerRevealed, setDealerRevealed] = useState(false);
  const [winParticles, setWinParticles] = useState<Particle[]>([]);
  const [isWinner, setIsWinner] = useState(false);

  const suits = ['♠', '♥', '♦', '♣'];
  const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  const createDeck = (): Card[] => {
    const newDeck: Card[] = [];
    for (let suit of suits) {
      for (let value of values) {
        let numValue = parseInt(value);
        if (value === 'A') numValue = 11;
        else if (['J', 'Q', 'K'].includes(value)) numValue = 10;
        
        newDeck.push({ suit, value, numValue });
      }
    }
    return shuffleDeck(newDeck);
  };

  const shuffleDeck = (deck: Card[]): Card[] => {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const calculateHandValue = (hand: Card[]): number => {
    let value = 0;
    let aces = 0;

    hand.forEach(card => {
      value += card.numValue;
      if (card.value === 'A') aces++;
    });

    while (value > 21 && aces > 0) {
      value -= 10;
      aces--;
    }

    return value;
  };

  const placeBet = (amount: number) => {
    if (subtractBalance(amount)) {
      setBet(amount);
      startGame(amount);
    } else {
      setMessage('❌ Saldo insuficiente');
      setTimeout(() => setMessage('Coloca tu apuesta'), 2000);
    }
  };

  const startGame = (betAmount: number) => {
    const newDeck = createDeck();
    const playerCards = [newDeck[0], newDeck[2]];
    const dealerCards = [newDeck[1], newDeck[3]];
    
    setDeck(newDeck.slice(4));
    setPlayerHand(playerCards);
    setDealerHand(dealerCards);
    setDealerRevealed(false);
    setGameState('playing');
    setMessage('¡Juega tu mano!');

    const playerValue = calculateHandValue(playerCards);
    if (playerValue === 21) {
      setTimeout(() => dealerPlay(dealerCards, newDeck.slice(4), betAmount, playerCards), 1000);
    }
  };

  const hit = () => {
    if (deck.length === 0) return;

    const newCard = deck[0];
    const newPlayerHand = [...playerHand, newCard];
    const newDeck = deck.slice(1);

    setPlayerHand(newPlayerHand);
    setDeck(newDeck);

    const playerValue = calculateHandValue(newPlayerHand);
    if (playerValue > 21) {
      setMessage(`💥 Te pasaste! (${playerValue})`);
      setGameState('finished');
      setDealerRevealed(true);
    } else if (playerValue === 21) {
      stand(newPlayerHand, newDeck);
    }
  };

  const stand = (currentPlayerHand = playerHand, currentDeck = deck) => {
    setGameState('dealer');
    dealerPlay(dealerHand, currentDeck, bet, currentPlayerHand);
  };

  const dealerPlay = (currentDealerHand: Card[], currentDeck: Card[], betAmount: number, currentPlayerHand: Card[]) => {
    setDealerRevealed(true);
    let dealerCards = [...currentDealerHand];
    let deckCopy = [...currentDeck];
    let dealerValue = calculateHandValue(dealerCards);

    const dealerDrawCard = () => {
      if (dealerValue < 17 && deckCopy.length > 0) {
        setTimeout(() => {
          const newCard = deckCopy[0];
          dealerCards = [...dealerCards, newCard];
          deckCopy = deckCopy.slice(1);
          setDealerHand(dealerCards);
          setDeck(deckCopy);
          dealerValue = calculateHandValue(dealerCards);
          dealerDrawCard();
        }, 800);
      } else {
        setTimeout(() => determineWinner(currentPlayerHand, dealerCards, betAmount), 500);
      }
    };

    if (dealerValue < 17) {
      setTimeout(() => dealerDrawCard(), 1000);
    } else {
      setTimeout(() => determineWinner(currentPlayerHand, dealerCards, betAmount), 1000);
    }
  };

  const createWinParticles = () => {
    const particles: Particle[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        id: Date.now() + i,
        x: Math.random() * 100,
        y: Math.random() * 100
      });
    }
    setWinParticles(particles);
    setTimeout(() => setWinParticles([]), 3000);
  };

  const determineWinner = (playerCards: Card[], dealerCards: Card[], betAmount: number) => {
    const playerValue = calculateHandValue(playerCards);
    const dealerValue = calculateHandValue(dealerCards);

    setGameState('finished');
    setIsWinner(false);

    if (playerValue > 21) {
      setMessage(`💥 Te pasaste! Perdiste €${betAmount}`);
    } else if (dealerValue > 21) {
      const winAmount = betAmount * 2;
      addBalance(winAmount);
      setMessage(`🎉 ¡El dealer se pasó! Ganaste €${winAmount}`);
      setIsWinner(true);
      createWinParticles();
    } else if (playerValue > dealerValue) {
      const winAmount = betAmount * 2;
      addBalance(winAmount);
      setMessage(`🎉 ¡Ganaste! €${winAmount}`);
      setIsWinner(true);
      createWinParticles();
    } else if (playerValue < dealerValue) {
      setMessage(`😔 Perdiste €${betAmount}`);
    } else {
      addBalance(betAmount);
      setMessage(`🤝 Empate! Recuperas €${betAmount}`);
    }
  };

  const newRound = () => {
    setPlayerHand([]);
    setDealerHand([]);
    setBet(0);
    setGameState('betting');
    setMessage('Coloca tu apuesta');
    setDealerRevealed(false);
    setIsWinner(false);
    setWinParticles([]);
  };

  const getCardColor = (suit: string) => {
    return ['♥', '♦'].includes(suit) ? 'red' : 'black';
  };

  const chipValues = [10, 25, 50, 100, 500];

  return (
    <div className="blackjack-container">
      {/* Partículas de victoria */}
      <AnimatePresence>
        {winParticles.map(particle => (
          <motion.div
            key={particle.id}
            className="win-particle"
            initial={{ 
              x: '50%', 
              y: '50%', 
              scale: 0,
              opacity: 1 
            }}
            animate={{ 
              x: `${particle.x}%`, 
              y: `${particle.y}%`,
              scale: [0, 1.5, 0],
              opacity: [1, 1, 0]
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5 }}
            style={{ 
              position: 'fixed',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #2ecc71, #27ae60)',
              boxShadow: '0 0 15px #2ecc71',
              pointerEvents: 'none',
              zIndex: 1000
            }}
          />
        ))}
      </AnimatePresence>

      {isWinner && (
        <div className="winner-overlay">
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              className="floating-chip"
              initial={{ y: '100vh', x: Math.random() * window.innerWidth, rotate: 0 }}
              animate={{ 
                y: -100, 
                x: Math.random() * window.innerWidth,
                rotate: 720
              }}
              transition={{ 
                duration: 3,
                delay: Math.random() * 0.5,
                ease: 'easeOut'
              }}
            />
          ))}
        </div>
      )}

      <div className="blackjack-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Volver al Lobby
        </button>
        <h2 className="game-title-header">Blackjack</h2>
        {bet > 0 && (
          <div className="current-bet">
            Apuesta: €{bet}
          </div>
        )}
      </div>

      <div className="blackjack-table">
        {/* Dealer Section */}
        <div className="dealer-section">
          <div className="dealer-info">
            <h3 className="hand-title">Dealer</h3>
            <div className="hand-value">
              {dealerRevealed ? calculateHandValue(dealerHand) : '?'}
            </div>
          </div>
          <div className="hand-cards">
            <AnimatePresence>
              {dealerHand.map((card, index) => (
                <motion.div
                  key={`dealer-${index}`}
                  className={`playing-card ${!dealerRevealed && index === 1 ? 'face-down' : ''}`}
                  initial={{ x: -100, opacity: 0, rotateY: 180 }}
                  animate={{ x: 0, opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.2 }}
                  style={{ marginLeft: index > 0 ? '-40px' : '0' }}
                >
                  {!dealerRevealed && index === 1 ? (
                    <div className="card-back">
                      <div className="card-pattern"></div>
                    </div>
                  ) : (
                    <div className={`card-front ${getCardColor(card.suit)}`}>
                      <div className="card-corner top">
                        <div className="card-value">{card.value}</div>
                        <div className="card-suit">{card.suit}</div>
                      </div>
                      <div className="card-center">{card.suit}</div>
                      <div className="card-corner bottom">
                        <div className="card-value">{card.value}</div>
                        <div className="card-suit">{card.suit}</div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Message Display */}
        <div className="game-message">
          <motion.div
            className="message-text"
            key={message}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            {message}
          </motion.div>
        </div>

        {/* Player Section */}
        <div className="player-section">
          <div className="hand-cards">
            <AnimatePresence>
              {playerHand.map((card, index) => (
                <motion.div
                  key={`player-${index}`}
                  className="playing-card"
                  initial={{ x: 100, opacity: 0, rotateY: -180 }}
                  animate={{ x: 0, opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.2 }}
                  style={{ marginLeft: index > 0 ? '-40px' : '0' }}
                >
                  <div className={`card-front ${getCardColor(card.suit)}`}>
                    <div className="card-corner top">
                      <div className="card-value">{card.value}</div>
                      <div className="card-suit">{card.suit}</div>
                    </div>
                    <div className="card-center">{card.suit}</div>
                    <div className="card-corner bottom">
                      <div className="card-value">{card.value}</div>
                      <div className="card-suit">{card.suit}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="player-info">
            <h3 className="hand-title">Tu Mano</h3>
            <div className="hand-value">
              {playerHand.length > 0 ? calculateHandValue(playerHand) : '-'}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="blackjack-controls">
        {gameState === 'betting' && (
          <div className="betting-controls">
            <h3 className="controls-title">Selecciona tu apuesta</h3>
            <div className="chip-selection">
              {chipValues.map(value => (
                <button
                  key={value}
                  className="chip-bet-button"
                  onClick={() => placeBet(value)}
                >
                  <div className="chip-bet-face">
                    <span>€{value}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {gameState === 'playing' && (
          <div className="action-controls">
            <button className="action-button hit-btn" onClick={hit}>
              Pedir Carta
            </button>
            <button className="action-button stand-btn" onClick={() => stand()}>
              Plantarse
            </button>
          </div>
        )}

        {gameState === 'finished' && (
          <div className="finished-controls">
            <button className="action-button new-round-btn" onClick={newRound}>
              Nueva Ronda
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blackjack;
