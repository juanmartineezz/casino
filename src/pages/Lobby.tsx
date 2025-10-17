import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './Lobby.css';

interface GameCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

interface GoldParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
}

const Lobby = () => {
  const navigate = useNavigate();
  const [goldParticles, setGoldParticles] = useState<GoldParticle[]>([]);

  useEffect(() => {
    // Crear partículas doradas ambientales
    const createParticles = () => {
      const particles: GoldParticle[] = [];
      for (let i = 0; i < 20; i++) {
        particles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 4 + 2,
          duration: Math.random() * 10 + 10
        });
      }
      setGoldParticles(particles);
    };
    
    createParticles();
  }, []);

  const games: GameCard[] = [
    {
      id: 'roulette',
      title: 'Ruleta Europea',
      description: 'Gira la rueda de la fortuna',
      icon: '🎰',
      color: '#e74c3c'
    },
    {
      id: 'blackjack',
      title: 'Blackjack',
      description: 'Vence al crupier en 21',
      icon: '🃏',
      color: '#2ecc71'
    },
    {
      id: 'horse-racing',
      title: 'Carreras de Caballos',
      description: 'Apuesta por tu caballo favorito',
      icon: '🐎',
      color: '#3498db'
    },
    {
      id: 'slots',
      title: 'Tragamonedas',
      description: 'Haz girar los rodillos',
      icon: '🎰',
      color: '#9b59b6'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  };

  return (
    <div className="lobby-container">
      {/* Partículas doradas de fondo */}
      <div className="gold-particles-bg">
        {goldParticles.map(particle => (
          <motion.div
            key={particle.id}
            className="gold-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      <div className="lobby-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="hero-title">
            Bienvenido al <span className="gradient-text">Casino de Lujo</span>
          </h1>
          <p className="hero-subtitle">
            Experimenta la emoción de los mejores juegos de casino
          </p>
        </motion.div>
      </div>

      <motion.div
        className="games-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {games.map((game) => (
          <motion.div
            key={game.id}
            className="game-card"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.08, 
              y: -15,
              boxShadow: '0 20px 60px rgba(212, 175, 55, 0.5)'
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/${game.id}`)}
          >
            <div className="game-card-inner">
              <motion.div 
                className="game-icon" 
                style={{ background: game.color }}
                whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                transition={{ duration: 0.5 }}
              >
                <span>{game.icon}</span>
              </motion.div>
              <div className="game-info">
                <h3 className="game-title">{game.title}</h3>
                <p className="game-description">{game.description}</p>
              </div>
              <div className="game-play-button">
                <span>Jugar Ahora</span>
                <span className="arrow">→</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="lobby-footer">
        <div className="decorative-chips">
          <div className="chip chip-1"></div>
          <div className="chip chip-2"></div>
          <div className="chip chip-3"></div>
        </div>
      </div>
    </div>
  );
};

export default Lobby;
