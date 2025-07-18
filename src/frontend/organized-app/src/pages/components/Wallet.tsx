import React from 'react';
import './Wallet.css';

interface WalletProps {
  balance: number;
  onAddFunds?: () => void;
  onWithdraw?: () => void;
  className?: string;
}

const Wallet: React.FC<WalletProps> = ({ 
  balance, 
  onAddFunds, 
  onWithdraw, 
  className = '' 
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className={`wallet-container ${className}`}>
      {/* Header */}
      <div className="wallet-header">
        {/* <span className="wallet-title">Novčanik</span>
        <div className="wallet-icon">
          {<svg width="41" height="30" viewBox="0 0 41 30" fill="none" xmlns="http://www.w3.org/2000/svg">
           <path d="M37.2969 0.375H3.70312C2.81216 0.375 1.95769 0.671316 1.32769 1.19876C0.697683 1.72621 0.34375 2.44158 0.34375 3.1875V5.685C1.26319 4.98646 2.46154 4.6012 3.70312 4.605V3.1875H37.2969V4.605C38.5385 4.6012 39.7368 4.98646 40.6562 5.685V3.1875C40.6562 2.44158 40.3023 1.72621 39.6723 1.19876C39.0423 0.671316 38.1878 0.375 37.2969 0.375ZM37.2969 6H3.70312C2.81216 6 1.95769 6.29632 1.32769 6.82376C0.697683 7.35121 0.34375 8.06658 0.34375 8.8125V11.31C1.26319 10.6115 2.46154 10.2262 3.70312 10.23V8.8125H37.2969V10.23C38.5385 10.2262 39.7368 10.6115 40.6562 11.31V8.8125C40.6562 8.06658 40.3023 7.35121 39.6723 6.82376C39.0423 6.29632 38.1878 6 37.2969 6ZM37.2969 11.625H27.2188C27.1556 13.0674 26.4139 14.4303 25.1553 15.4166C23.8966 16.4029 22.2232 16.9325 20.5 16.89C18.7768 16.9325 17.1034 16.4029 15.8447 15.4166C14.5861 14.4303 13.8444 13.0674 13.7812 11.625H3.70312C2.81216 11.625 1.95769 11.9213 1.32769 12.4488C0.697683 12.9762 0.34375 13.6916 0.34375 14.4375V26.8125C0.34375 27.5584 0.697683 28.2738 1.32769 28.8012C1.95769 29.3287 2.81216 29.625 3.70312 29.625H37.2969C38.1878 29.625 39.0423 29.3287 39.6723 28.8012C40.3023 28.2738 40.6562 27.5584 40.6562 26.8125V14.4375C40.6562 13.6916 40.3023 12.9762 39.6723 12.4488C39.0423 11.9213 38.1878 11.625 37.2969 11.625ZM37.2969 26.8125H3.70312V14.4375H11.04C11.8049 16.0078 13.1158 17.3494 14.8027 18.2882C16.4895 19.2271 18.4745 19.7198 20.5 19.7025C22.5263 19.7229 24.5129 19.2314 26.2004 18.2922C27.888 17.3529 29.1982 16.0096 29.96 14.4375H37.2969V26.8125Z" fill="#E67E22"/>
           </svg>
}
        </div> */}
      </div>

      {/* Main wallet card */}
      <div className="wallet-card">
        <div className="wallet-balance-section">
          <div className="available-balance-label">Raspoloživo stanje</div>
          <div className="wallet-balance">
            {formatCurrency(balance)}
          </div>
        </div>

        <div className="wallet-actions">
          <button 
            className="wallet-action-btn add-funds" 
            onClick={onAddFunds}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 2L8 14M4 6L8 2L12 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Dodaj sredstva</span>
          </button>

          <div className="wallet-divider"></div>

          <button 
            className="wallet-action-btn withdraw" 
            onClick={onWithdraw}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 14L8 2M4 10L8 14L12 10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Podigni novac</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Wallet;