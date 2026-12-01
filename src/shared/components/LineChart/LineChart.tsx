import type { ChartData } from '../../../services/chartApi';
import BudgetChart from './BudgetChart/BudgetChart';
import { useLineChartViewModel } from './useLineChartViewModel';

interface LineChartProps {
    chart: ChartData;
    period: string;
    onPeriodChange: (period: string) => void;
}

export default function LineChart({ chart, period, onPeriodChange }: LineChartProps) {
    const { points, handlePeriod } = useLineChartViewModel(chart, period, onPeriodChange);

    return (
        <div className="bg-bg-card rounded-[10px] p-[20px] lg:p-[30px] w-full text-font-primary">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[16px] mb-[24px]">
                <h2 className="text-[18px] lg:text-[24px] font-bold">
                    {chart.title}
                </h2>

                <div className="flex flex-wrap items-center gap-[16px] lg:gap-[24px]">
                    <div className="flex items-center gap-[16px]">
                        {chart.series.map((s) => (
                            <div key={s.key} className="flex items-center gap-[6px]">
                                <span
                                    className="w-[10px] h-[10px] rounded-full"
                                    style={{ backgroundColor: s.color }}
                                />
                                <span className="text-[14px] lg:text-[16px] text-text-primary">
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-[12px]">
                        {chart.periods.map((p) => {
                            const isActive = p === period;
                            return (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={handlePeriod(p)}
                                    className={`text-[14px] lg:text-[16px] capitalize cursor-pointer transition-colors ${
                                        isActive
                                            ? 'text-font-accent font-semibold'
                                            : 'text-text-secondary hover:text-text-primary'
                                    }`}
                                >
                                    {p}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="w-full h-[300px] lg:h-[400px]">
                <BudgetChart chart={chart} points={points} />
            </div>
        </div>
    );
}