import React, { useState } from 'react';
import { Compass, History, LayoutDashboard, Coins, Car, Plus, X, QrCode, Check } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  walletBalance: number;
  onTopUp: (amount: number) => void;
}

export default function Navbar({ currentTab, setCurrentTab, walletBalance, onTopUp }: NavbarProps) {
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('500');

  // UPI payment simulation states
  const [showUPIModal, setShowUPIModal] = useState(false);
  const [upiAmount, setUpiAmount] = useState(0);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(topUpAmount);
    if (!isNaN(amt) && amt > 0) {
      setUpiAmount(amt);
      setShowTopUp(false);
      setShowUPIModal(true);
    }
  };

  const handleSimulateDepositPayment = () => {
    setPaymentProcessing(true);
    setTimeout(() => {
      setPaymentProcessing(false);
      setPaymentSuccess(true);
      // Credit wallet
      onTopUp(upiAmount);
      setTimeout(() => {
        setPaymentSuccess(false);
        setShowUPIModal(false);
      }, 2000);
    }, 1800);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-natural-border shadow-xs" id="main-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center cursor-pointer" onClick={() => setCurrentTab('home')} id="nav-brand">
            <div className="flex-shrink-0 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-natural-accent flex items-center justify-center text-white font-bold text-xl shadow-xs transition-all hover:scale-105">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="font-sans font-semibold text-xl tracking-tight text-natural-dark">
                  ParkPilot <span className="text-natural-accent font-light italic font-serif">Ghatkopar</span>
                </span>
                <span className="block text-[9px] font-mono font-semibold tracking-wider text-natural-muted -mt-0.5 uppercase">
                  Decentralized Space Net
                </span>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <div className="hidden md:flex items-center space-x-2" id="nav-desktop-tabs">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                currentTab === 'home'
                  ? 'bg-natural-accent text-white shadow-xs font-bold'
                  : 'text-natural-muted hover:text-natural-dark hover:bg-natural-cream'
              }`}
              id="tab-home-btn"
            >
              Overview
            </button>
            <button
              onClick={() => setCurrentTab('map')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all ${
                currentTab === 'map'
                  ? 'bg-natural-accent text-white shadow-xs font-bold'
                  : 'text-natural-muted hover:text-natural-dark hover:bg-natural-cream'
              }`}
              id="tab-map-btn"
            >
              <Compass className="w-4 h-4" />
              Interactive Map
            </button>
            <button
              onClick={() => setCurrentTab('owner')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all ${
                currentTab === 'owner'
                  ? 'bg-natural-accent text-white shadow-xs font-bold'
                  : 'text-natural-muted hover:text-natural-dark hover:bg-natural-cream'
              }`}
              id="tab-owner-btn"
            >
              <LayoutDashboard className="w-4 h-4" />
              Owner Dashboard
            </button>
            <button
              onClick={() => setCurrentTab('history')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all ${
                currentTab === 'history'
                  ? 'bg-natural-accent text-white shadow-xs font-bold'
                  : 'text-natural-muted hover:text-natural-dark hover:bg-natural-cream'
              }`}
              id="tab-history-btn"
            >
              <History className="w-4 h-4" />
              My Bookings
            </button>
          </div>

          {/* Right Section (Wallet Balance) */}
          <div className="flex items-center gap-4" id="nav-wallet-container">
            <div className="flex items-center bg-natural-cream/80 hover:bg-natural-cream border border-natural-border rounded-full py-1.5 pl-3.5 pr-1.5 transition-all" id="wallet-pill">
              <Coins className="w-4 h-4 text-natural-accent mr-2" />
              <span className="text-sm font-mono font-bold text-natural-dark mr-2">
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
              <button
                onClick={() => setShowTopUp(true)}
                className="p-1 rounded-full bg-natural-accent hover:bg-natural-accent-hover text-white transition-all hover:scale-105"
                title="Top-up Wallet"
                id="wallet-add-btn"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-natural-bg/95 backdrop-blur-md border-t border-natural-border z-50 grid grid-cols-4 py-2B shadow-2xl" id="nav-mobile-bar">
        <button
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
            currentTab === 'home' ? 'text-natural-accent' : 'text-natural-muted'
          }`}
          id="tab-mobile-home"
        >
          <Car className="w-5 h-5 mb-0.5" />
          Home
        </button>
        <button
          onClick={() => setCurrentTab('map')}
          className={`flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
            currentTab === 'map' ? 'text-natural-accent' : 'text-natural-muted'
          }`}
          id="tab-mobile-map"
        >
          <Compass className="w-5 h-5 mb-0.5" />
          Map
        </button>
        <button
          onClick={() => setCurrentTab('owner')}
          className={`flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
            currentTab === 'owner' ? 'text-natural-accent' : 'text-natural-muted'
          }`}
          id="tab-mobile-owner"
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          List Space
        </button>
        <button
          onClick={() => setCurrentTab('history')}
          className={`flex flex-col items-center justify-center text-[10px] font-bold transition-all ${
            currentTab === 'history' ? 'text-natural-accent' : 'text-natural-muted'
          }`}
          id="tab-mobile-history"
        >
          <History className="w-5 h-5 mb-0.5" />
          Bookings
        </button>
      </div>
    </nav>

      {/* Top-Up Modal Popup */}
      {showTopUp && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 px-4" id="topup-modal">
          <div className="organic-card p-6 max-w-sm w-full shadow-2xl bg-natural-cream animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-natural-dark mb-2 font-sans">Top-up Wallet</h3>
            <p className="text-xs text-natural-muted mb-4">Add demo currency to your wallet to test reservation bookings and refunds.</p>
            
            <form onSubmit={handleTopUpSubmit}>
              <div className="mb-4">
                <label className="block text-xs font-semibold text-natural-muted uppercase tracking-wider mb-2">Select or Enter Amount (₹)</label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {['200', '500', '1000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTopUpAmount(val)}
                      className={`py-2 text-sm font-semibold rounded-lg border transition-all ${
                        topUpAmount === val
                          ? 'border-natural-accent bg-natural-accent/10 text-natural-accent shadow-xs'
                          : 'border-natural-border bg-white text-natural-dark hover:bg-natural-cream'
                      }`}
                    >
                      ₹{val}
                    </button>
                  ))}
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-natural-muted font-medium">₹</span>
                  </div>
                  <input
                    type="number"
                    min="10"
                    max="10000"
                    required
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 bg-white border border-natural-border rounded-xl text-natural-dark font-semibold focus:outline-none focus:ring-2 focus:ring-natural-accent/30 text-sm"
                    placeholder="Enter custom amount"
                    id="topup-input"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowTopUp(false)}
                  className="flex-1 py-2.5 text-sm font-medium text-natural-muted hover:text-natural-dark bg-[#E8E4D9] hover:bg-[#D6D1C4] rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-natural-accent hover:bg-natural-accent-hover rounded-xl shadow-md transition-all animate-none"
                  id="topup-confirm-btn"
                >
                  Add ₹{topUpAmount || '0'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RAZORPAY UPI QR CODE SIMULATION MODAL FOR WALLET RECHARGE */}
      {showUPIModal && (
        <div className="fixed inset-0 bg-natural-dark/65 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="deposit-payment-modal-overlay">
          <div className="bg-white rounded-3xl overflow-hidden max-w-sm w-full shadow-md border border-natural-border animate-in zoom-in-95 duration-150 text-natural-dark flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-natural-dark p-5 text-white flex justify-between items-center" id="deposit-modal-header">
              <div>
                <span className="text-[9px] font-mono font-bold text-[#FAF9F5]/70 tracking-widest block uppercase font-sans">RAZORPAY SECURED UPI PORTAL</span>
                <span className="font-bold text-sm text-[#FAF9F5]">Reference ID: PP-DEP-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
              <button
                onClick={() => {
                  if (!paymentProcessing) {
                    setShowUPIModal(false);
                  }
                }}
                disabled={paymentProcessing}
                className="p-1 rounded-full text-natural-muted hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-center flex-1">
              <div className="space-y-1">
                <span className="text-[10px] text-natural-muted font-bold block uppercase tracking-wider">Amount to Deposit</span>
                <span className="text-3xl font-bold font-mono text-natural-dark">₹{upiAmount}</span>
                <p className="text-[11px] text-natural-muted mt-1 font-semibold leading-relaxed">Deposit demo funds into your secure ParkPilot rider account</p>
              </div>

              {/* Core QR Screen stage */}
              <div className="flex flex-col items-center justify-center p-5 bg-[#FAF9F5] rounded-2xl border border-natural-border/80 gap-3 relative overflow-hidden">
                {paymentProcessing ? (
                  <div className="py-6 flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-natural-accent border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-bold text-natural-dark">Invoking Bank Gateway...</span>
                    <span className="text-[9px] font-mono text-natural-muted uppercase">Negotiating sandbox secure credentials</span>
                  </div>
                ) : paymentSuccess ? (
                  <div className="py-6 flex flex-col items-center gap-2 animate-in zoom-in-95">
                    <div className="w-12 h-12 rounded-full bg-natural-olive/15 text-natural-olive flex items-center justify-center shadow-xs">
                      <Check className="w-7 h-7 stroke-[3]" />
                    </div>
                    <span className="text-xs font-bold text-[#2D332F] mt-1">Deposit Succeeded!</span>
                    <span className="text-[9px] font-mono text-natural-olive font-bold">BALANCE RECHARGED SUCCESSFULLY</span>
                  </div>
                ) : (
                  <>
                    <div className="p-3 bg-white rounded-xl border border-natural-border shadow-xs relative">
                      <QrCode className="w-32 h-32 text-natural-dark" />
                      {/* Stylized QR Scanner line effect */}
                      <div className="absolute inset-x-3 h-[2px] bg-natural-accent animate-bounce top-1/2 opacity-60"></div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold tracking-wider">UPI Target: parkpilot@hdfcbank</span>
                      <span className="text-[9px] font-mono text-natural-muted uppercase block font-semibold">Platform: Razorpay Secured Gateway</span>
                    </div>
                  </>
                )}
              </div>

              {/* Actions */}
              {!paymentSuccess && (
                <div className="space-y-2">
                  <button
                    onClick={handleSimulateDepositPayment}
                    disabled={paymentProcessing}
                    className="w-full py-3.5 bg-natural-accent hover:bg-natural-accent-hover text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 uppercase tracking-widest font-sans"
                  >
                    {paymentProcessing ? "Processing Credit..." : "Simulate UPI Success"}
                  </button>
                  <p className="text-[10px] text-natural-muted font-medium px-2 leading-normal">
                    This is an automated sandbox simulator for rider operations. Tap the button to verify instant wallet load via Razorpay UPI network.
                  </p>
                </div>
              )}
            </div>

            {/* Secure Footer */}
            <div className="bg-[#FAF9F5] p-4 border-t border-natural-border flex justify-between items-center text-[10px] text-natural-muted font-mono">
              <span className="flex items-center gap-1 font-bold">🔒 SECURE DEPOSIT</span>
              <span>RAZORPAY • UPI DESK • 256-BIT</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
