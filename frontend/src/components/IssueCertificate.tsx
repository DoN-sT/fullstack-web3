"use client";

import { useState, useCallback } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { CONTRACT_ADDRESS, CERTIFICATE_REGISTRY_ABI } from "@/lib/contract";
import { uploadFileToIPFS, uploadMetadataToIPFS } from "@/lib/pinata";
import { TransactionStatus } from "@/components/TransactionStatus";

export function IssueCertificate() {
  const { address, isConnected } = useAccount();
  const [recipientAddr, setRecipientAddr] = useState("");
  const [certTitle, setCertTitle] = useState("");
  const [certDescription, setCertDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [txStatus, setTxStatus] = useState<"idle" | "uploading" | "confirming" | "confirmed" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Check if connected user is the contract owner
  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "owner",
  });

  const isOwner = address && owner && address.toLowerCase() === (owner as string).toLowerCase();

  const {
    writeContract,
    data: txHash,
    isPending: isWritePending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: txHash,
    });

  // Update tx status based on contract write state
  if (isConfirming && txStatus !== "confirming") setTxStatus("confirming");
  if (isConfirmed && txStatus !== "confirmed") setTxStatus("confirmed");
  if (writeError && txStatus !== "error") {
    setTxStatus("error");
    setErrorMsg(writeError.message.slice(0, 200));
  }

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!recipientAddr || !certTitle || !file) return;

      try {
        setTxStatus("uploading");
        setErrorMsg("");

        // 1. Upload certificate file to IPFS
        const fileHash = await uploadFileToIPFS(file);

        // 2. Create and upload metadata JSON to IPFS
        const metadata = {
          name: certTitle,
          description: certDescription,
          issuer: address,
          recipient: recipientAddr,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          fileHash: fileHash,
          issuedAt: new Date().toISOString(),
        };
        const metadataHash = await uploadMetadataToIPFS(metadata);

        // 3. Call smart contract
        setTxStatus("confirming");
        writeContract({
          address: CONTRACT_ADDRESS,
          abi: CERTIFICATE_REGISTRY_ABI,
          functionName: "issueCertificate",
          args: [recipientAddr as `0x${string}`, fileHash, metadataHash],
        });
      } catch (err) {
        setTxStatus("error");
        setErrorMsg(err instanceof Error ? err.message : "Upload failed");
      }
    },
    [recipientAddr, certTitle, certDescription, file, address, writeContract]
  );

  const resetForm = () => {
    setTxStatus("idle");
    setRecipientAddr("");
    setCertTitle("");
    setCertDescription("");
    setFile(null);
    setErrorMsg("");
  };

  if (!isConnected) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[#f1f5f9] mb-3">Connect Your Wallet</h2>
        <p className="text-[#94a3b8] max-w-md mx-auto">
          Connect your wallet to issue certificates on the blockchain.
        </p>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#f59e0b]/20 to-[#f97316]/20 flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-[#f1f5f9] mb-3">Owner Access Only</h2>
        <p className="text-[#94a3b8] max-w-md mx-auto">
          Only the contract owner can issue certificates. Your connected wallet is not the owner.
        </p>
        <p className="text-sm text-[#475569] mt-4 font-mono">
          Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto animate-fade-in" id="issue-form">
        <div className="glass-card p-8 gradient-border">
          <h2 className="text-2xl font-bold gradient-text mb-2">Issue New Certificate</h2>
          <p className="text-sm text-[#94a3b8] mb-8">
            Create a tamper-proof certificate on the blockchain with IPFS storage.
          </p>

          <div className="space-y-6">
            {/* Recipient Address */}
            <div>
              <label htmlFor="recipient" className="block text-sm font-medium text-[#94a3b8] mb-2">
                Recipient Address
              </label>
              <input
                id="recipient"
                type="text"
                className="input-field font-mono"
                placeholder="0x..."
                value={recipientAddr}
                onChange={(e) => setRecipientAddr(e.target.value)}
                required
              />
            </div>

            {/* Certificate Title */}
            <div>
              <label htmlFor="cert-title" className="block text-sm font-medium text-[#94a3b8] mb-2">
                Certificate Title
              </label>
              <input
                id="cert-title"
                type="text"
                className="input-field"
                placeholder="e.g., Web3 Development Certification"
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="cert-desc" className="block text-sm font-medium text-[#94a3b8] mb-2">
                Description
              </label>
              <textarea
                id="cert-desc"
                className="input-field resize-none"
                rows={3}
                placeholder="Brief description of the certificate..."
                value={certDescription}
                onChange={(e) => setCertDescription(e.target.value)}
              />
            </div>

            {/* File Upload */}
            <div>
              <label htmlFor="cert-file" className="block text-sm font-medium text-[#94a3b8] mb-2">
                Certificate File
              </label>
              <div className="relative">
                <input
                  id="cert-file"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.svg"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
                <label
                  htmlFor="cert-file"
                  className="flex items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed border-[rgba(99,102,241,0.2)] hover:border-[rgba(99,102,241,0.4)] bg-[rgba(17,18,37,0.3)] cursor-pointer transition-all"
                >
                  {file ? (
                    <div className="flex items-center gap-3">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                        <polyline points="20,6 9,17 4,12" />
                      </svg>
                      <span className="text-sm text-[#f1f5f9]">{file.name}</span>
                      <span className="text-xs text-[#475569]">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                  ) : (
                    <div className="text-center">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" className="mx-auto mb-2">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17,8 12,3 7,8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span className="text-sm text-[#94a3b8]">
                        Drop your file here or click to browse
                      </span>
                      <p className="text-xs text-[#475569] mt-1">
                        PDF, PNG, JPG, SVG (max 10MB)
                      </p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isWritePending || !recipientAddr || !certTitle || !file}
              className="btn-primary w-full flex items-center justify-center gap-2"
              id="issue-submit-btn"
            >
              {isWritePending ? (
                <>
                  <div className="spinner" />
                  Processing...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                  Issue Certificate
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <TransactionStatus
        status={txStatus}
        txHash={txHash}
        errorMessage={errorMsg}
        onClose={resetForm}
      />
    </>
  );
}
