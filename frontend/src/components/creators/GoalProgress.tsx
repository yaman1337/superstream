"use client";

interface GoalProgressProps {
  current: string;
  goal: string;
  showAmount?: boolean;
}

export function GoalProgress({ current, goal, showAmount = false }: GoalProgressProps) {
  const currentValue = parseFloat(current) || 0;
  const goalValue = parseFloat(goal) || 1;
  const percentage = Math.min((currentValue / goalValue) * 100, 100);

  const formatUSDC = (microunits: string) => {
    const value = parseFloat(microunits) || 0;
    return (value / 1000000).toFixed(2);
  };

  return (
    <div className="space-y-2">
      {showAmount && (
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="text-muted-foreground">
            ${formatUSDC(current)} / ${formatUSDC(goal)} USDC
          </span>
          <span className="text-primary">{percentage.toFixed(0)}%</span>
        </div>
      )}
      {!showAmount && (
        <div className="flex items-center justify-end text-sm font-bold">
          <span className="text-primary">{percentage.toFixed(0)}%</span>
        </div>
      )}
      <div className="h-4 w-full overflow-hidden rounded-lg border-2 border-border bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
