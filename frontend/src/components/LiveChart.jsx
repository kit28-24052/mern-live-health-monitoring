import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const CustomTooltip = ({ active, payload, label, unit }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 text-white p-4 rounded-xl shadow-2xl border border-slate-700/50 backdrop-blur-sm">
                <p className="text-slate-300 text-xs font-semibold mb-2 uppercase tracking-wider">{label}</p>
                <div className="flex items-end gap-3">
                    <p className="text-3xl font-black">{payload[0].value}</p>
                    <span className="text-sm font-bold text-slate-400 mb-1">{unit}</span>
                </div>
            </div>
        );
    }
    return null;
};

const LiveChart = ({ data, dataKey = "heartRate", color = "#6366f1", unit = "BPM", domain = [40, 120] }) => {
    return (
        <div style={{ width: '100%', height: 300 }} className="rounded-xl overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 15, right: 20, left: -5, bottom: 5 }}>
                    <defs>
                        <linearGradient id="gradientColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={color} stopOpacity={0.05} />
                        </linearGradient>
                        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1" />
                        </filter>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="0"
                        stroke="#e2e8f0"
                        vertical={true}
                        horizontalPoints={[]}
                        style={{ opacity: 0.5 }}
                    />
                    <XAxis
                        dataKey="timestamp"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        interval="preserveStartEnd"
                        style={{ fontWeight: 500 }}
                    />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        domain={domain}
                        style={{ fontWeight: 500 }}
                    />
                    <Tooltip content={<CustomTooltip unit={unit} />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />

                    {/* Reference Lines for Context */}
                    <ReferenceLine
                        y={domain[1] * 0.9}
                        stroke="#ef4444"
                        strokeDasharray="5 5"
                        opacity={0.3}
                    />
                    <ReferenceLine
                        y={domain[0] * 1.1}
                        stroke="#3b82f6"
                        strokeDasharray="5 5"
                        opacity={0.3}
                    />

                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#gradientColor)"
                        animationDuration={500}
                        activeDot={{ r: 7, strokeWidth: 2, fill: color, stroke: 'white', filter: 'url(#shadow)' }}
                        filter="url(#shadow)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default LiveChart;
