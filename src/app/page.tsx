'use client';

import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useBalance } from 'wagmi';
import { parseUnits } from 'viem';
import { ArrowRight, Wallet, Phone, Send, CheckCircle2, AlertCircle } from 'lucide-react';

const KANAL_BRIDGE_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
const MOCK_USDC_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'; // Usually a separate mock token in dev

// Partial ABI for the Bridge contract
const kanalAbi = [
  {
    "inputs": [
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "string", "name": "recipientPhone", "type": "string" }
    ],
    "name": "bridgeToMonCash",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export default function Home() {
  const { address, isConnected } = useAccount();
  const [amount, setAmount] = useState('100');
  const [phone, setPhone] = useState('50931234567');
  
  const { data: hash, error, isPending, writeContract } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !phone) return;

    writeContract({
      address: KANAL_BRIDGE_ADDRESS,
      abi: kanalAbi,
      functionName: 'bridgeToMonCash',
      args: [parseUnits(amount, 18), phone], // Assuming 18 decimals for mock USDC
    });
  };

  const exchangeRate = 135; // 1 USDC = 135 HTG
  const feeBps = 100; // 1%
  const feeAmount = (Number(amount) * feeBps) / 10000;
  const deliveryAmount = Number(amount) - feeAmount;
  const htgAmount = deliveryAmount * exchangeRate;

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col items-center pt-20 pb-12 sm:px-6 lg:px-8">
      {/* Decorative gradients */}
      <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/4 -right-1/4 w-1/2 h-1/2 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-xl z-10 flex justify-between items-center mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          Kanal
        </h1>
        <ConnectButton showBalance={false} />
      </div>

      <div className="w-full max-w-xl z-10">
        <div className="bg-slate-900 border border-slate-800 shadow-2xl rounded-3xl overflow-hidden p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-2 text-white">Send to Haiti</h2>
            <p className="text-slate-400">Instantly convert USDC to MonCash HTG with minimal fees.</p>
          </div>

          <form onSubmit={handleSend} className="space-y-6">
            
            {/* Amount Input */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-slate-300 mb-2">Send Amount (USDC)</label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Wallet className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="number"
                  name="amount"
                  id="amount"
                  className="block w-full pl-12 pr-4 py-4 bg-transparent text-white placeholder-slate-500 focus:outline-none sm:text-lg"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="0.01"
                  required
                />
              </div>
            </div>

            {/* Recipient Input */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-300 mb-2">Recipient MonCash Number</label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500 transition-all">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  className="block w-full pl-12 pr-4 py-4 bg-transparent text-white placeholder-slate-500 focus:outline-none sm:text-lg"
                  placeholder="509"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Receipt / Math Breakdown */}
            <div className="bg-slate-950 rounded-xl p-5 border border-slate-800/80 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Rate</span>
                <span className="text-slate-200">1 USDC = <span className="text-emerald-400 font-medium">{exchangeRate} HTG</span></span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">LP Subsidized Fee (1%)</span>
                <span className="text-slate-300">-${feeAmount.toFixed(2)} USDC</span>
              </div>
              <div className="h-px w-full bg-slate-800 my-2" />
              <div className="flex justify-between items-center">
                <span className="text-slate-300 font-medium">Recipient Gets</span>
                <span className="text-xl font-bold text-white tracking-tight">
                  <span className="text-emerald-400 mr-1">≈</span> 
                  {isNaN(htgAmount) ? '0' : htgAmount.toLocaleString()} HTG
                </span>
              </div>
            </div>

            {/* Status / Submit button */}
            <div className="pt-2">
              {!isConnected ? (
                <div className="w-full py-4 text-center rounded-xl bg-slate-800 text-slate-400 font-medium border border-slate-700">
                  Connect Wallet to Continue
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isPending || isConfirming || !amount || !phone}
                  className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-md font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900 overflow-hidden transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)]"
                >
                  <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black" />
                  <span className="relative flex items-center justify-center">
                    {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Processing on L2...' : (
                      <>
                        Initiate Transfer <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </button>
              )}
            </div>

          </form>

          {/* Transaction Status Alerts */}
          {error && (
             <div className="mt-6 rounded-lg bg-red-900/30 p-4 border border-red-500/30 flex items-start">
               <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
               <p className="text-sm text-red-200">
                 {error.message.includes('User rejected') ? 'Transaction cancelled in wallet.' : 'An error occurred during transaction execution.'}
               </p>
             </div>
          )}

          {isSuccess && hash && (
             <div className="mt-6 rounded-lg bg-emerald-900/20 p-4 border border-emerald-500/30">
               <div className="flex items-center mb-2">
                 <CheckCircle2 className="h-5 w-5 text-emerald-400 mr-2" />
                 <h3 className="text-sm font-medium text-emerald-300">Remittance Initiated!</h3>
               </div>
               <p className="text-xs text-emerald-200/70 ml-7">
                 The Kanal background relayer has caught your Polygon transaction and is routing to the Digicel API.
                 <br/><br/>
                 <span className="text-slate-400">Tx Hash: {hash.slice(0, 10)}...{hash.slice(-8)}</span>
               </p>
             </div>
          )}

        </div>
      </div>
    </div>
  );
}
