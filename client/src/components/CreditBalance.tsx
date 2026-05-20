import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, TrendingDown, TrendingUp, Plus } from "lucide-react";
import { useState } from "react";
import { CreditPurchase } from "./CreditPurchase";

export function CreditBalance() {
  const { data: balance, isLoading } = trpc.credits.getBalance.useQuery();
  const [showPurchase, setShowPurchase] = useState(false);

  if (isLoading) {
    return (
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            Credits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-20 bg-slate-800/50 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  const displayBalance = balance?.balance || 0;
  const totalPurchased = balance?.totalPurchased || 0;
  const totalUsed = balance?.totalUsed || 0;

  const usagePercentage = totalPurchased > 0 ? (totalUsed / totalPurchased) * 100 : 0;

  return (
    <>
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-yellow-500/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-amber-500/20">
                  <Coins className="w-5 h-5 text-yellow-400" />
                </div>
                Credits Balance
              </CardTitle>
              <CardDescription>Manage your generation credits</CardDescription>
            </div>
            <Button onClick={() => setShowPurchase(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Buy Credits
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Balance */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-lg blur" />
            <div className="relative p-6 rounded-lg bg-slate-900/50 border border-yellow-500/20">
              <p className="text-sm text-slate-400 mb-2">Available Credits</p>
              <p className="text-4xl font-bold text-yellow-300">
                {displayBalance.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Ready to use for generation tasks
              </p>
            </div>
          </div>

          {/* Usage Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <p className="text-sm text-slate-400">Total Purchased</p>
              </div>
              <p className="text-2xl font-bold text-green-300">
                {totalPurchased.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-4 h-4 text-red-400" />
                <p className="text-sm text-slate-400">Total Used</p>
              </div>
              <p className="text-2xl font-bold text-red-300">
                {totalUsed.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Usage Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-slate-400">Usage Progress</p>
              <p className="text-sm font-semibold text-slate-300">
                {usagePercentage.toFixed(1)}%
              </p>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 transition-all duration-500"
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
          </div>

          {/* Credit Costs Info */}
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-sm text-blue-300 font-semibold mb-2">💡 Typical Costs</p>
            <ul className="text-xs text-blue-200 space-y-1">
              <li>• Image Generation: 10-20 credits</li>
              <li>• Video Generation: 100-150 credits</li>
              <li>• Voice Transcription: 5 credits</li>
              <li>• AI Chat: 2 credits per message</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {showPurchase && (
        <CreditPurchase onClose={() => setShowPurchase(false)} />
      )}
    </>
  );
}
