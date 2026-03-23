import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  LayoutDashboard, TrendingUp, Users, 
  Activity, ArrowUpRight, ArrowDownRight, Menu, X,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SalesAnalyzer, SalesRecord } from './services/analyzer';
import { MOCK_SALES_DATA } from './services/mockData';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const COLORS = ['#000000', '#404040', '#737373', '#A3A3A3', '#D4D4D4'];

export default function App() {
  const [data] = useState<SalesRecord[]>(MOCK_SALES_DATA);
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'forecast'>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const analyzer = useMemo(() => new SalesAnalyzer(data), [data]);
  
  const monthlyKPIs = useMemo(() => analyzer.calculateMonthlyKPIs(), [analyzer]);
  const topProducts = useMemo(() => analyzer.getTopProducts(5), [analyzer]);
  const categoryData = useMemo(() => analyzer.getCategoryDistribution(), [analyzer]);
  const forecastData = useMemo(() => analyzer.forecastTrends(3), [analyzer]);

  const totalRevenue = monthlyKPIs.reduce((sum, kpi) => sum + kpi.revenue, 0);
  const totalOrders = monthlyKPIs.reduce((sum, kpi) => sum + kpi.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-6 border-b border-black bg-white sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-black" />
          <h1 className="text-xs font-bold uppercase tracking-[0.2em]">SalesInsight</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 border-r border-black bg-white z-40 transition-transform duration-300 md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-10 flex flex-col gap-12">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black flex items-center justify-center">
              <Activity size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-xs font-bold uppercase tracking-[0.2em]">SalesInsight</h1>
              <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-[0.3em] mt-1">Enterprise v1.2</p>
            </div>
          </div>

          <nav className="space-y-2">
            <NavItem 
              active={activeTab === 'overview'} 
              onClick={() => {setActiveTab('overview'); setIsSidebarOpen(false);}}
              icon={<LayoutDashboard size={16} />}
              label="Overview"
            />
            <NavItem 
              active={activeTab === 'analytics'} 
              onClick={() => {setActiveTab('analytics'); setIsSidebarOpen(false);}}
              icon={<BarChart3 size={16} />}
              label="Analytics"
            />
            <NavItem 
              active={activeTab === 'forecast'} 
              onClick={() => {setActiveTab('forecast'); setIsSidebarOpen(false);}}
              icon={<TrendingUp size={16} />}
              label="Forecast"
            />
          </nav>
        </div>

        <div className="absolute bottom-10 left-0 w-full px-10">
          <div className="pt-6 border-t border-black/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black text-white flex items-center justify-center text-[10px] font-bold">BK</div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider">Bharath Kumar</p>
                <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest">Admin</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-8 md:p-16 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-16"
            >
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                  <h2 className="text-4xl font-bold tracking-tight mb-3">Overview</h2>
                  <p className="text-sm text-neutral-500 max-w-md leading-relaxed">A high-level summary of sales performance, key performance indicators, and market distribution.</p>
                </div>
                <button className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] border border-black hover:bg-black hover:text-white transition-all duration-300">
                  Export Report
                </button>
              </header>

              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-black border border-black">
                <KPICard 
                  title="Total Revenue" 
                  value={`$${totalRevenue.toLocaleString()}`} 
                  trend="+12.5%" 
                />
                <KPICard 
                  title="Total Orders" 
                  value={totalOrders.toString()} 
                  trend="+5.2%" 
                />
                <KPICard 
                  title="Avg. Order Value" 
                  value={`$${avgOrderValue.toFixed(0)}`} 
                  trend="-2.1%" 
                />
                <KPICard 
                  title="Active Customers" 
                  value="124" 
                  trend="+8.4%" 
                />
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-10 text-neutral-400">Revenue Performance</h3>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyKPIs}>
                        <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F0F0F0" />
                        <XAxis 
                          dataKey="month" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fontSize: 9, fill: '#000000', fontWeight: 700}}
                          dy={15}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fontSize: 9, fill: '#000000', fontWeight: 700}}
                          tickFormatter={(val) => `$${val/1000}k`}
                        />
                        <Tooltip 
                          cursor={{stroke: '#000000', strokeWidth: 1}}
                          contentStyle={{backgroundColor: '#000000', border: 'none', borderRadius: '0px', color: '#FFFFFF', fontSize: '10px'}}
                          itemStyle={{color: '#FFFFFF'}}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#000000" strokeWidth={2} fillOpacity={0.05} fill="#000000" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-10 text-neutral-400">Market Share</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={0}
                          dataKey="value"
                          stroke="none"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-8 space-y-4">
                    {categoryData.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[9px] font-bold uppercase tracking-widest">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2" style={{backgroundColor: COLORS[idx % COLORS.length]}} />
                          <span className="text-neutral-500">{item.name}</span>
                        </div>
                        <span className="font-mono">{((item.value / totalRevenue) * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div 
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-16"
            >
              <header>
                <h2 className="text-4xl font-bold tracking-tight mb-3">Analytics</h2>
                <p className="text-sm text-neutral-500 max-w-md leading-relaxed">Granular analysis of product-level performance and transaction history.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-10 text-neutral-400">Top Products by Revenue</h3>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topProducts} layout="vertical" margin={{left: 0}}>
                        <XAxis type="number" hide />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          axisLine={false} 
                          tickLine={false} 
                          width={100}
                          tick={{fontSize: 9, fill: '#000000', fontWeight: 700}}
                        />
                        <Tooltip 
                          cursor={{fill: 'rgba(0,0,0,0.02)'}}
                          contentStyle={{backgroundColor: '#000000', border: 'none', borderRadius: '0px', color: '#FFFFFF', fontSize: '10px'}}
                        />
                        <Bar dataKey="revenue" fill="#000000" barSize={8} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-10 text-neutral-400">Volume Metrics</h3>
                  <div className="space-y-8">
                    {topProducts.map((product, idx) => (
                      <div key={idx}>
                        <div className="flex items-end justify-between mb-3">
                          <div>
                            <h4 className="font-bold text-xs uppercase tracking-wider">{product.name}</h4>
                            <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-[0.2em] mt-1">{product.quantity} Units</p>
                          </div>
                          <p className="text-xs font-mono font-bold">${product.revenue.toLocaleString()}</p>
                        </div>
                        <div className="h-px w-full bg-neutral-100">
                          <div 
                            className="h-full bg-black" 
                            style={{ width: `${(product.revenue / topProducts[0].revenue) * 100}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-16 border-t border-black">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] mb-10 text-neutral-400">Transaction Ledger</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-black text-[9px] font-bold uppercase tracking-[0.2em]">
                        <th className="pb-4 pr-4">Ref</th>
                        <th className="pb-4 px-4">Date</th>
                        <th className="pb-4 px-4">Product</th>
                        <th className="pb-4 px-4">Category</th>
                        <th className="pb-4 px-4">Customer</th>
                        <th className="pb-4 pl-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="text-[10px] font-bold uppercase tracking-wider">
                      {data.slice(-10).reverse().map((item) => (
                        <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors">
                          <td className="py-5 pr-4 text-neutral-400 font-mono">#{item.id}</td>
                          <td className="py-5 px-4 font-mono">{item.date}</td>
                          <td className="py-5 px-4">{item.product}</td>
                          <td className="py-5 px-4">
                            <span className="px-2 py-1 border border-black text-[8px] font-bold">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-5 px-4 text-neutral-500">{item.customer}</td>
                          <td className="py-5 pl-4 text-right font-mono">${item.amount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'forecast' && (
            <motion.div 
              key="forecast"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-16"
            >
              <header>
                <h2 className="text-4xl font-bold tracking-tight mb-3">Forecast</h2>
                <p className="text-sm text-neutral-500 max-w-md leading-relaxed">Predictive revenue modeling based on 24-month historical regression analysis.</p>
              </header>

              <div className="p-12 border border-black">
                <div className="flex items-center justify-between mb-12">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-400">3-Month Projection</h3>
                  <div className="flex items-center gap-6 text-[9px] font-bold uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-black" />
                      <span>Historical</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 border border-black" />
                      <span>Forecasted</span>
                    </div>
                  </div>
                </div>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forecastData}>
                      <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F0F0F0" />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 9, fill: '#000000', fontWeight: 700}}
                        dy={15}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 9, fill: '#000000', fontWeight: 700}}
                        tickFormatter={(val) => `$${val/1000}k`}
                      />
                      <Tooltip 
                        contentStyle={{backgroundColor: '#000000', border: 'none', borderRadius: '0px', color: '#FFFFFF', fontSize: '10px'}}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#000000" 
                        strokeWidth={2} 
                        dot={{r: 0}}
                        activeDot={{r: 4, fill: '#000000', strokeWidth: 0}}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black border border-black">
                <div className="p-10 bg-white">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-400 mb-6">Growth Vector</h4>
                  <p className="text-xs leading-relaxed font-medium">
                    Current trajectory suggests a <span className="font-bold">12.5% increase</span> in revenue over the next quarter, primarily driven by high-margin electronics.
                  </p>
                </div>
                <div className="p-10 bg-white">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-400 mb-6">Confidence</h4>
                  <p className="text-4xl font-bold font-mono">94.2%</p>
                  <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest mt-2">Backtested Model</p>
                </div>
                <div className="p-10 bg-white">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-400 mb-6">Volatility</h4>
                  <p className="text-4xl font-bold font-mono">±2.4k</p>
                  <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest mt-2">Standard Deviation</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300",
        active ? "bg-black text-white" : "text-neutral-400 hover:text-black hover:bg-neutral-50"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function KPICard({ title, value, trend }: { title: string, value: string, trend: string }) {
  const isPositive = trend.startsWith('+');
  
  return (
    <div className="p-10 bg-white hover:bg-neutral-50 transition-colors duration-300">
      <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-neutral-400 mb-6">{title}</h3>
      <div className="flex items-baseline justify-between">
        <p className="text-3xl font-bold tracking-tighter font-mono">{value}</p>
        <div className={cn(
          "flex items-center gap-1 text-[9px] font-bold font-mono",
          isPositive ? "text-black" : "text-neutral-400"
        )}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {trend}
        </div>
      </div>
    </div>
  );
}
