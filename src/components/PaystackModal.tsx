import React, { useState, useEffect } from 'react';
import { PaymentMethod } from '../types';
import { formatNaira } from '../utils/bookingRules';
import {
  CreditCard,
  Building,
  PhoneCall,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Clock,
  X,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface PaystackModalProps {
  amount: number;
  customerEmail: string;
  bookingCode: string;
  hotelName: string;
  roomName: string;
  isHoldFee?: boolean;
  onSuccess: (paymentReference: string, method: PaymentMethod) => void;
  onClose: () => void;
}

export const PaystackModal: React.FC<PaystackModalProps> = ({
  amount,
  customerEmail,
  bookingCode,
  hotelName,
  roomName,
  isHoldFee = false,
  onSuccess,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'card' | 'transfer' | 'ussd'>('card');
  const [cardNumber, setCardNumber] = useState('4084 0800 0000 9281');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('883');
  const [selectedBank, setSelectedBank] = useState('GTBank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [otpPrompt, setOtpPrompt] = useState(false);
  const [otpCode, setOtpCode] = useState('123456');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [transferTimer, setTransferTimer] = useState(1800); // 30 mins
  const [paymentDone, setPaymentDone] = useState(false);

  // Dynamic virtual account for bank transfer simulation
  const virtualAccount = {
    bankName: 'Wema Bank (Palmnests Paystack Checkout)',
    accountNumber: '0289418294',
    accountName: 'PALMNESTS / HOTEL RESERVATION',
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTransferTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setOtpPrompt(true); // Simulate Nigeria 3D Secure / OTP verification
    }, 1200);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentDone(true);
      setTimeout(() => {
        onSuccess(`PSTK_REF_${Math.random().toString(36).substring(2, 9).toUpperCase()}`, 'paystack_card');
      }, 1000);
    }, 1200);
  };

  const handleTransferPaid = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentDone(true);
      setTimeout(() => {
        onSuccess(`PSTK_TRF_${Math.random().toString(36).substring(2, 9).toUpperCase()}`, 'paystack_transfer');
      }, 1000);
    }, 1500);
  };

  const handleUssdPaid = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentDone(true);
      setTimeout(() => {
        onSuccess(`PSTK_USD_${Math.random().toString(36).substring(2, 9).toUpperCase()}`, 'paystack_ussd');
      }, 1500);
    }, 1500);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const ussdCodes: Record<string, string> = {
    GTBank: '*737*1*' + amount + '*0289418294#',
    Zenith: '*966*0*' + amount + '*0289418294#',
    Access: '*901*1*' + amount + '*0289418294#',
    UBA: '*919*1*' + amount + '*0289418294#',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-md bg-stone-50 rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Paystack Branded Top Bar */}
        <div className="bg-[#0ba4db] p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-white px-2 py-0.5 rounded font-black text-xs text-[#0ba4db] tracking-wider uppercase">
              paystack
            </div>
            <span className="text-xs font-medium text-sky-100 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" /> Secured Checkout
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Cancel payment"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Transaction Summary Header */}
        <div className="bg-stone-100 border-b border-stone-200 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-stone-500 font-medium">Paying to Palmnests</p>
            <p className="text-xs text-stone-700 truncate max-w-[200px] font-semibold">
              {hotelName}
            </p>
            {isHoldFee && (
              <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-bold rounded bg-[#B8863B]/15 text-[#8A6124] border border-[#B8863B]/40">
                1-Hour Hold Fee
              </span>
            )}
          </div>
          <div className="text-right">
            <span className="text-xs text-stone-500">Amount Due</span>
            <p className="text-xl font-extrabold text-stone-900">{formatNaira(amount)}</p>
          </div>
        </div>

        {paymentDone ? (
          <div className="p-8 text-center flex flex-col items-center justify-center my-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-stone-900">Payment Verified!</h4>
            <p className="text-xs text-stone-600 mt-1">
              Confirmed via Paystack. Generating your Palmnests booking receipt...
            </p>
          </div>
        ) : otpPrompt ? (
          /* 3D Secure OTP Step */
          <div className="p-6">
            <div className="text-center mb-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-sky-100 text-[#0ba4db] flex items-center justify-center mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Bank 3D Secure OTP</h4>
              <p className="text-xs text-stone-500 mt-0.5">
                We sent a 6-digit OTP code to your registered mobile ending in <b className="text-stone-700">**78</b>.
              </p>
            </div>

            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Enter OTP Code
                </label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  maxLength={6}
                  className="w-full text-center text-xl font-mono tracking-widest px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#0ba4db] focus:ring-2 focus:ring-[#0ba4db]/20 outline-none"
                  placeholder="123456"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 rounded-xl font-bold text-sm bg-[#0ba4db] hover:bg-[#098ec0] text-white shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Authorizing Payment...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Authorize {formatNaira(amount)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Payment Methods Tabs */
          <div className="flex-1 overflow-y-auto p-5">
            {/* Nav pills */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-200/80 rounded-xl mb-5 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('card')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'card'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>
              <button
                onClick={() => setActiveTab('transfer')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'transfer'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Transfer</span>
              </button>
              <button
                onClick={() => setActiveTab('ussd')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'ussd'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>USSD</span>
              </button>
            </div>

            {/* TAB 1: CARD PAYMENT */}
            {activeTab === 'card' && (
              <form onSubmit={handleCardPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="0000 0000 0000 0000"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm font-mono focus:border-[#0ba4db] outline-none"
                      required
                    />
                    <CreditCard className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-mono text-center focus:border-[#0ba4db] outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-mono text-center focus:border-[#0ba4db] outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Your card credentials are tokenized directly with Paystack’s PCI-DSS Level 1
                    certified gateway. Palmnests never stores card details.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-[#0ba4db] hover:bg-[#098ec0] text-white shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Contacting Bank...</span>
                    </>
                  ) : (
                    <>
                      <span>Pay {formatNaira(amount)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 2: BANK TRANSFER */}
            {activeTab === 'transfer' && (
              <div className="space-y-4">
                <div className="bg-stone-100 rounded-2xl p-4 border border-stone-300">
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
                    <span>Paystack Virtual Account</span>
                    <span className="flex items-center gap-1 font-mono text-amber-600 font-bold">
                      <Clock className="w-3.5 h-3.5" /> Expires in {formatTimer(transferTimer)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-[11px] text-stone-500 uppercase tracking-wider block">
                        Bank Name
                      </span>
                      <p className="font-bold text-stone-900 text-sm">{virtualAccount.bankName}</p>
                    </div>

                    <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-stone-200">
                      <div>
                        <span className="text-[11px] text-stone-500 uppercase tracking-wider block">
                          Account Number
                        </span>
                        <p className="font-mono font-bold text-stone-900 text-lg">
                          {virtualAccount.accountNumber}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(virtualAccount.accountNumber)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedAccount ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>

                    <div>
                      <span className="text-[11px] text-stone-500 uppercase tracking-wider block">
                        Account Name
                      </span>
                      <p className="text-xs font-semibold text-stone-800">
                        {virtualAccount.accountName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-stone-600 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  Transfer the exact amount (<b>{formatNaira(amount)}</b>) using your banking app or
                  USSD. The transaction confirms automatically within seconds.
                </div>

                <button
                  onClick={handleTransferPaid}
                  disabled={isProcessing}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-[#173B27] hover:bg-[#1f4e34] text-white shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Checking Inbound Transfer...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I Have Completed the Transfer</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* TAB 3: USSD CODE */}
            {activeTab === 'ussd' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Select Your Bank
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold bg-white outline-none focus:border-[#0ba4db]"
                  >
                    <option value="GTBank">GTBank (*737#)</option>
                    <option value="Zenith">Zenith Bank (*966#)</option>
                    <option value="Access">Access Bank (*901#)</option>
                    <option value="UBA">UBA (*919#)</option>
                  </select>
                </div>

                <div className="bg-stone-100 rounded-2xl p-4 text-center border border-stone-300">
                  <span className="text-xs text-stone-500 block mb-1">
                    Dial this USSD code on your mobile phone:
                  </span>
                  <div className="font-mono font-extrabold text-lg text-stone-900 bg-white p-3 rounded-xl border border-stone-200 select-all">
                    {ussdCodes[selectedBank]}
                  </div>
                  <button
                    onClick={() => copyToClipboard(ussdCodes[selectedBank])}
                    className="mt-2 text-xs font-semibold text-[#0ba4db] hover:underline"
                  >
                    {copiedAccount ? 'Copied code!' : 'Copy USSD string'}
                  </button>
                </div>

                <button
                  onClick={handleUssdPaid}
                  disabled={isProcessing}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-[#0ba4db] hover:bg-[#098ec0] text-white shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Awaiting Bank Confirmation...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I Have Dialled USSD</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="bg-stone-100 border-t border-stone-200 px-6 py-2.5 flex items-center justify-between text-[11px] text-stone-500">
          <span>Booking Ref: {bookingCode}</span>
          <span className="font-medium">Palmnests Verified Checkout</span>
        </div>
      </div>
    </div>
  );
};
