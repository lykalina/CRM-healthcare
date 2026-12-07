import {
    LineChart as RechartsLineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import type {ChartData} from "../../../../services/chartApi.ts";

interface BudgetChartProps {
    chart: ChartData;
    points: ChartData['data'][string];
}

function formatYTick(value: number, formatter?: 'k' | 'plain') {
    if (formatter === 'k' && value >= 1000) {
        return `${value / 1000}k`;
    }
    return String(value);
}

export default function BudgetChart({ chart, points }: BudgetChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#E5E7EB" />
                <XAxis
                    dataKey="x"
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                />
                <YAxis
                    domain={chart.yDomain}
                    ticks={chart.yTicks}
                    tickFormatter={(v) => formatYTick(v, chart.yTickFormatter)}
                    tick={{ fill: '#6B7280', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                />
                <Tooltip
                    contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #E5E7EB',
                        fontSize: 13,
                    }}
                />
                {chart.series.map((s) => (
                    <Line
                        key={s.key}
                        type="monotone"
                        dataKey={s.key}
                        name={s.label}
                        stroke={s.color}
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                    />
                ))}
            </RechartsLineChart>
        </ResponsiveContainer>
    );
}