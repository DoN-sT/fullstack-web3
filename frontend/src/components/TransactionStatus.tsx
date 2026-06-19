"use client";

interface TransactionStatusProps {
  status: "idle" | "uploading" | "confirming" | "confirmed" | "error";
  txHash?: string;
  errorMessage?: string;
  certId?: string;
  onClose: () => void;
}

export function TransactionStatus({
  status,
  txHash,
  errorMessage,
  certId,
  onClose,
}: TransactionStatusProps) {
  if (status === "idle") return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" id="tx-status-modal">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={status === "confirmed" || status === "error" ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative glass-card p-8 max-w-md w-full animate-slide-up text-center">
        {/* Status Icon */}
        <div className="mb-6">
          {status === "uploading" && (
            <div className="w-16 h-16 mx-auto rounded-full border-2 border-[rgba(99,102,241,0.3)] flex items-center justify-center">
              <div className="w-10 h-10 border-3 border-[rgba(99,102,241,0.2)] border-t-[#6366f1] rounded-full animate-spin" style={{ borderWidth: '3px' }} />
            </div>
          )}
          {status === "confirming" && (
            <div className="w-16 h-16 mx-auto rounded-full border-2 border-[rgba(245,158,11,0.3)] flex items-center justify-center animate-pulse-glow">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12,6 12,12 16,14" />
              </svg>
            </div>
          )}
          {status === "confirmed" && (
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center animate-fade-in">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
          )}
          {status === "error" && (
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#f43f5e] to-[#e11d48] flex items-center justify-center animate-fade-in">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-[#f1f5f9] mb-2">
          {status === "uploading" && "Uploading to IPFS..."}
          {status === "confirming" && "Confirming Transaction..."}
          {status === "confirmed" && "Transaction Confirmed!"}
          {status === "error" && "Transaction Failed"}
        </h3>

        {/* Description */}
        <p className="text-sm text-[#94a3b8] mb-6">
          {status === "uploading" && "Pinning your certificate files to IPFS for permanent storage."}
          {status === "confirming" && "Please confirm the transaction in your wallet and wait for blockchain confirmation."}
          {status === "confirmed" && certId && `Certificate #${certId} has been issued and recorded on the blockchain.`}
          {status === "confirmed" && !certId && "Your transaction has been recorded on the blockchain."}
          {status === "error" && (errorMessage || "Something went wrong. Please try again.")}
        </p>

        {/* Transaction Hash */}
        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[#a5b4fc] hover:text-[#c7d2fe] transition-colors mb-6"
          >
            View on Etherscan
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
              <polyline points="15,3 21,3 21,9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        )}

        {/* Close Button */}
        {(status === "confirmed" || status === "error") && (
          <button
            onClick={onClose}
            className="btn-primary w-full mt-2"
            id="tx-close-btn"
          >
            {status === "confirmed" ? "Done" : "Try Again"}
          </button>
        )}
      </div>
    </div>
  );
}
