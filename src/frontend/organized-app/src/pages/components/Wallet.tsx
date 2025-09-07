import React, { useEffect, useState } from "react";
import { getWalletBalance, addFunds, withdrawFunds } from "../../services/api";
import { useLang } from "../../context/LanguageContext";
import "./Wallet.css";

interface WalletProps {
  className?: string;
  onBalanceChange?: (balance: number) => void; // DODATO ranije
  refreshKey?: number; // DODATO: signal iz parent-a da refetch-uje
}

const Wallet: React.FC<WalletProps> = ({ className = "", onBalanceChange, refreshKey }) => {
  const { t } = useLang();
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState<number>(0);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const b = await getWalletBalance();
      setBalance(b);
      onBalanceChange?.(b); // DODATO
    } catch {
      // prikazi samo neutralnu poruku ili ništa (bez backend teksta)
      setError("Greška pri učitavanju stanja novčanika");
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async () => {
    if (addAmount <= 0) return;
    try {
      setProcessing(true);
      await addFunds(addAmount);
      setAddAmount(0);
      await fetchBalance(); // onBalanceChange će se pozvati iz fetchBalance
    } finally {
      setProcessing(false);
    }
  };

  const handleWithdraw = async () => {
    if (withdrawAmount <= 0 || withdrawAmount > balance) return;
    try {
      setProcessing(true);
      await withdrawFunds(withdrawAmount);
      setWithdrawAmount(0);
      await fetchBalance(); // onBalanceChange će se pozvati iz fetchBalance
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("sr-RS", {
      style: "currency",
      currency: "RSD",
      minimumFractionDigits: 2,
    }).format(amount);

  // Emituj promenu parent-u kad god se lokalni balance promeni
  React.useEffect(() => {
    onBalanceChange?.(balance);
  }, [balance, onBalanceChange]);

  // Omogući parent-u da forsira refetch (npr. posle kupovine)
  React.useEffect(() => {
    // ignoriše undefined na mount-u; radi refetch kad refreshKey promeni vrednost
    if (refreshKey !== undefined) {
      fetchBalance();
    }
  }, [refreshKey]);

  if (loading) {
    return (
      <div className={`wallet-container ${className}`}>
        <div className="wallet-card">
          <div className="wallet-balance-section">
            <div className="available-balance-label">{t("walletLoading")}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`wallet-container ${className}`}>
      <div className="wallet-header">
        <span className="wallet-title">{t("walletTitle")}</span>
        <div className="wallet-icon">
          <svg
            width="41"
            height="30"
            viewBox="0 0 41 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M37.2969 0.375H3.70312C2.81216 0.375 1.95769 0.671316 1.32769 1.19876C0.697683 1.72621 0.34375 2.44158 0.34375 3.1875V5.685C1.26319 4.98646 2.46154 4.6012 3.70312 4.605V3.1875H37.2969V4.605C38.5385 4.6012 39.7368 4.98646 40.6562 5.685V3.1875C40.6562 2.44158 40.3023 1.72621 39.6723 1.19876C39.0423 0.671316 38.1878 0.375 37.2969 0.375Z"
              fill="#E67E22"
            />
            <path
              d="M37.2969 6.42188H3.70312C2.81216 6.42188 1.95769 6.71819 1.32769 7.24564C0.697683 7.77309 0.34375 8.48846 0.34375 9.23438V26.8125C0.34375 27.5584 0.697683 28.2738 1.32769 28.8012C1.95769 29.3287 2.81216 29.625 3.70312 29.625H37.2969C38.1878 29.625 39.0423 29.3287 39.6723 28.8012C40.3023 28.2738 40.6562 27.5584 40.6562 26.8125V9.23438C40.6562 8.48846 40.3023 7.77309 39.6723 7.24564C39.0423 6.71819 38.1878 6.42188 37.2969 6.42188ZM34.7969 20.8594C34.7969 21.4823 34.5494 22.0798 34.1087 22.5205C33.668 22.9612 33.0705 23.2087 32.4475 23.2087H29.9475C28.7015 23.2087 27.5066 22.713 26.625 21.8314C25.7434 20.9498 25.2475 19.7549 25.2475 18.5089C25.2475 17.2629 25.7434 16.068 26.625 15.1864C27.5066 14.3048 28.7015 13.8089 29.9475 13.8089H32.4475C33.0705 13.8089 33.668 14.0564 34.1087 14.4971C34.5494 14.9378 34.7969 15.5353 34.7969 16.1583V20.8594ZM32.4475 18.5089C32.4475 19.1319 32.2 19.7294 31.7593 20.1701C31.3186 20.6108 30.7211 20.8583 30.0981 20.8583C29.4751 20.8583 28.8776 20.6108 28.4369 20.1701C27.9962 19.7294 27.7487 19.1319 27.7487 18.5089C27.7487 17.8859 27.9962 17.2884 28.4369 16.8477C28.8776 16.407 29.4751 16.1595 30.0981 16.1595C30.7211 16.1595 31.3186 16.407 31.7593 16.8477C32.2 17.2884 32.4475 17.8859 32.4475 18.5089Z"
              fill="#E67E22"
            />
          </svg>
        </div>
      </div>

      <div className="wallet-card">
        <div className="wallet-balance-section">
          <div className="available-balance-label">{t("walletAvailableBalance")}</div>
          <div className="wallet-balance">{formatCurrency(balance)}</div>
        </div>

        <div className="wallet-inputs-container">
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder={t("walletDepositPlaceholder")}
            value={addAmount || ""}
            onChange={(e) => {
              setError(null);
              setAddAmount(Number(e.target.value));
            }}
            className="wallet-input"
            disabled={processing}
          />
          <input
            type="number"
            min="0"
            step="0.01"
            max={balance}
            placeholder={t("walletWithdrawPlaceholder")}
            value={withdrawAmount || ""}
            onChange={(e) => {
              setError(null);
              const val = Number(e.target.value);
              setWithdrawAmount(Math.min(val, balance));
            }}
            className="wallet-input"
            disabled={processing}
          />
        </div>

        <div className="wallet-buttons-container">
          <button
            className="wallet-action-btn add-funds"
            onClick={handleAddFunds}
            disabled={processing || addAmount <= 0}
          >
            {t("walletConfirmAdd")}
          </button>
          <button
            className="wallet-action-btn withdraw"
            onClick={handleWithdraw}
            disabled={
              processing || withdrawAmount <= 0 || withdrawAmount > balance
            }
          >
            {t("walletConfirmWithdraw")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
