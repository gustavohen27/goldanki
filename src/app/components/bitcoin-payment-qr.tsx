"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";

type Props = {
  address: string;
  amount: number | null;
};

export default function BitcoinPaymentQr({ address, amount }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const paymentUri = amount !== null && Number.isFinite(amount) && amount > 0
    ? `bitcoin:${address}?amount=${amount.toFixed(8).replace(/\.?0+$/, "")}`
    : `bitcoin:${address}`;

  async function openQrCode() {
    setIsOpen(true);
    setError("");
    setQrDataUrl(null);
    try {
      const dataUrl = await QRCode.toDataURL(paymentUri, {
        width: 280,
        margin: 2,
        errorCorrectionLevel: "M",
      });
      setQrDataUrl(dataUrl);
    } catch {
      setError("We could not generate the QR code. Please copy the wallet address instead.");
    }
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      setError("Clipboard access is unavailable. Please select and copy the address manually.");
    }
  }

  return (
    <>
      <button className="bitcoin-qr-button" type="button" onClick={openQrCode}>
        Show Bitcoin QR Code
      </button>
      {isOpen && typeof document !== "undefined" && createPortal(
        <div className="bitcoin-qr-backdrop" role="presentation" onClick={() => setIsOpen(false)}>
          <section
            className="bitcoin-qr-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bitcoin-qr-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="bitcoin-qr-close" type="button" aria-label="Close QR code" onClick={() => setIsOpen(false)}>×</button>
            <h2 id="bitcoin-qr-title">Pay with Bitcoin</h2>
            <p>Scan this code with your Bitcoin wallet.</p>
            {qrDataUrl ? (
              // The QR image is generated locally in the browser; the wallet address is not sent to a QR service.
              <img className="bitcoin-qr-image" src={qrDataUrl} alt="Bitcoin payment QR code" />
            ) : error ? <p className="bitcoin-qr-error">{error}</p> : <p>Generating QR code…</p>}
            {amount !== null && Number.isFinite(amount) && amount > 0 ? (
              <p className="bitcoin-qr-amount">Amount: {amount.toFixed(8).replace(/\.?0+$/, "")} BTC</p>
            ) : (
              <p className="bitcoin-qr-note">The QR code contains the wallet address only. Confirm the amount with the seller.</p>
            )}
            <code className="bitcoin-qr-address">{address}</code>
            <button className="bitcoin-qr-copy" type="button" onClick={copyAddress}>Copy Bitcoin address</button>
            <button className="bitcoin-qr-done" type="button" onClick={() => setIsOpen(false)}>Close</button>
            {error && <p className="bitcoin-qr-error" role="status">{error}</p>}
          </section>
        </div>,
        document.body
      )}
    </>
  );
}
