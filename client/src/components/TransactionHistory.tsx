import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownRight, ArrowUpLeft, History } from "lucide-react";
import { format } from "date-fns";

export function TransactionHistory() {
  const { data: transactions, isLoading } = trpc.credits.getTransactionHistory.useQuery();

  if (isLoading) {
    return (
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-800/50 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const sortedTransactions = [...(transactions || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Transaction History
        </CardTitle>
        <CardDescription>
          {sortedTransactions.length} transactions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sortedTransactions.length === 0 ? (
          <div className="text-center py-8">
            <History className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedTransactions.map((tx) => {
              const isCredit = tx.type === "purchase" || tx.type === "admin_add";
              const Icon = isCredit ? ArrowUpLeft : ArrowDownRight;
              const colorClass = isCredit ? "text-green-400" : "text-red-400";
              const bgClass = isCredit ? "bg-green-500/10" : "bg-red-500/10";

              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${bgClass}`}>
                      <Icon className={`w-4 h-4 ${colorClass}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white capitalize">
                        {tx.type === "generation"
                          ? `${tx.generationType} Generation`
                          : tx.type === "purchase"
                          ? "Credit Purchase"
                          : tx.type === "admin_add"
                          ? "Admin Credit Add"
                          : "Transaction"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {format(new Date(tx.createdAt), "MMM d, yyyy HH:mm")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${isCredit ? "text-green-400" : "text-red-400"}`}>
                      {isCredit ? "+" : "-"}{tx.amount.toLocaleString()}
                    </p>
                    {tx.description && (
                      <p className="text-xs text-slate-500">{tx.description}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
