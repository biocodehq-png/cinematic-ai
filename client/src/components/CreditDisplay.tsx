import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Coins, Plus } from "lucide-react";
import { useLocation } from "wouter";

interface CreditDisplayProps {
  onPurchaseClick?: () => void;
  compact?: boolean;
}

export function CreditDisplay({ onPurchaseClick, compact = false }: CreditDisplayProps) {
  const { data: balance, isLoading } = trpc.credits.getBalance.useQuery();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900/50">
        <Coins className="w-4 h-4 text-yellow-400 animate-pulse" />
        <span className="text-sm font-medium text-slate-400">--</span>
      </div>
    );
  }

  const displayBalance = balance?.balance || 0;
  const formattedBalance = displayBalance.toLocaleString();

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20">
          <Coins className="w-4 h-4 text-yellow-400" />
          <span className="text-sm font-semibold text-yellow-300">{formattedBalance}</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={onPurchaseClick || (() => setLocation("/dashboard?tab=credits"))}
        >
          <Plus className="w-4 h-4" />
          Buy
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border border-yellow-500/30">
            <Coins className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Available Credits</p>
            <p className="text-2xl font-bold text-white">{formattedBalance}</p>
          </div>
        </div>
        <Button
          onClick={onPurchaseClick || (() => setLocation("/dashboard?tab=credits"))}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Buy Credits
        </Button>
      </div>

      {balance && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800">
            <p className="text-slate-400 mb-1">Total Purchased</p>
            <p className="text-lg font-semibold text-white">
              {balance.totalPurchased.toLocaleString()}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800">
            <p className="text-slate-400 mb-1">Total Used</p>
            <p className="text-lg font-semibold text-red-400">
              {balance.totalUsed.toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
