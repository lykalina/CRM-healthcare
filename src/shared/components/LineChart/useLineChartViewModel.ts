import type { ChartData } from '../../../services/chartApi';

export function useLineChartViewModel(
    chart: ChartData,
    period: string,
    onPeriodChange: (period: string) => void
) {
    const points = chart.data[period] ?? [];

    const handlePeriod = (p: string) => () => {
        onPeriodChange(p);
    };

    return {
        points,
        handlePeriod,
    };
}