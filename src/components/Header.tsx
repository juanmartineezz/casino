import { motion } from 'framer-motion';
import { useCasino } from '../context/CasinoContext';
import './Header.css';

const Header = () => {
  const { balance, resetBalance } = useCasino();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <motion.header
      className="casino-header"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="header-container">
        <div className="logo-section">
          <div className="logo-icon">
            <span className="diamond">◆</span>
          </div>
          <h1 className="logo-text">
            <span className="gradient-text">LUXURY</span> CASINO
          </h1>
        </div>

        <div className="balance-section">
          <div className="balance-display">
            <span className="balance-label">Balance</span>
            <motion.span
              className="balance-amount"
              key={balance}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {formatCurrency(balance)}
            </motion.span>
          </div>
          <button 
            className="reset-button"
            onClick={resetBalance}
            title="Restablecer balance"
          >
            <span>↻</span>
          </button>
        </div>
      </div>
      
      <div className="header-decoration">
        <div className="decoration-line"></div>
      </div>
    </motion.header>
  );
};

export default Header;
