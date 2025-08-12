import React, { useState } from 'react';
import './Wallet.css';

interface WalletProps {
  balance: number;
  onAddFunds?: (amount: number) => void;
  onWithdraw?: (amount: number) => void;
  className?: string;
}

const Wallet: React.FC<WalletProps> = ({ 
  balance, 
  onAddFunds, 
  onWithdraw, 
  className = '' 
}) => {
  const [addAmount, setAddAmount] = useState<number>(0);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('sr-RS', {
      style: 'currency',
      currency: 'RSD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className={`wallet-container ${className}`}>
      {/* Header */}
      <div className="wallet-header">
        <span className="wallet-title">Novčanik</span>
        <div className="wallet-icon">
          <svg width="41" height="30" viewBox="0 0 41 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M37.2969 0.375H3.70312C2.81216 0.375 1.95769 0.671316 1.32769 1.19876C0.697683 1.72621 0.34375 2.44158 0.34375 3.1875V5.685C1.26319 4.98646 2.46154 4.6012 3.70312 4.605V3.1875H37.2969V4.605C38.5385 4.6012 39.7368 4.98646 40.6562 5.685V3.1875C40.6562 2.44158 40.3023 1.72621 39.6723 1.19876C39.0423 0.671316 38.1878 0.375 37.2969 0.375Z" fill="#E67E22"/>
          </svg>
        </div>
      </div>

      {/* Main wallet card */}
      <div className="wallet-card">
        <div className="wallet-balance-section">
          <div className="available-balance-label">Raspoloživo stanje</div>
          <div className="wallet-balance">
            {formatCurrency(balance)}
          </div>
        </div>

        {/* Add funds section */}
        <div className="wallet-section">
          <input 
            type="number" 
            placeholder="Iznos za uplatu" 
            value={addAmount || ''} 
            onChange={(e) => setAddAmount(Number(e.target.value))}
            className="wallet-input"
          />
          <button 
            className="wallet-action-btn add-funds" 
            onClick={() => onAddFunds && onAddFunds(addAmount)}
          >
            Potvrdi uplatu
          </button>
        </div>

        {/* Withdraw funds section */}
        <div className="wallet-section">
          <input 
            type="number" 
            placeholder="Iznos za isplatu" 
            value={withdrawAmount || ''} 
            onChange={(e) => setWithdrawAmount(Number(e.target.value))}
            className="wallet-input"
          />
          <button 
            className="wallet-action-btn withdraw" 
            onClick={() => onWithdraw && onWithdraw(withdrawAmount)}
          >
            Potvrdi isplatu
          </button>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
