import { useEffect, useState } from "react";
import { db } from "../../api/firebase";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  where,
  Timestamp
} from "firebase/firestore";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { 
  Users, 
  Trash2, 
  TrendingUp, 
  Award,
  Activity,
  Calendar,
  Package,
  Target,
  CircleDollarSign,
  ChevronUp,
  ChevronDown,
  Database,
  AlertCircle,
  CheckCircle,
  XCircle,
  BarChart3,
  Filter,
  Download,
  Clock,
  Hash,
  Percent,
  ArrowRight,
  Sparkles,
  Scale,
  Home,
  Mail,
  Phone,
  Star
} from "lucide-react";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    pendingUsers: 0,
    totalTrashTypes: 0,
    activeTrashTypes: 0,
    inactiveTrashTypes: 0,
    totalTransactions: 0,
    totalPoints: 0,
    averagePoints: 0,
    pointsThisWeek: 0,
    totalWeight: 0,
  });

  const [chartData, setChartData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [trashTypeDistribution, setTrashTypeDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');

  // Fetch users data - DARI COLLECTION users
  const fetchUsersData = async () => {
    try {
      const usersRef = collection(db, "users");
      const usersSnap = await getDocs(usersRef);
      
      const usersArray = [];
      let totalPoints = 0;
      let activeUsers = 0;
      let pendingUsers = 0;
      
      usersSnap.forEach((doc) => {
        const userData = doc.data();
        const points = Number(userData.total_points) || 0;
        
        usersArray.push({
          id: doc.id,
          ...userData,
          points: points
        });
        
        totalPoints += points;
        
        if (userData.status === "active") activeUsers++;
        if (userData.status === "pending") pendingUsers++;
      });
      
      const averagePoints = usersArray.length > 0 
        ? Math.round(totalPoints / usersArray.length) 
        : 0;
      
      return {
        totalUsers: usersSnap.size,
        activeUsers,
        pendingUsers,
        totalPoints,
        averagePoints,
        users: usersArray
      };
    } catch (error) {
      console.error("Error fetching users:", error);
      return {
        totalUsers: 0,
        activeUsers: 0,
        pendingUsers: 0,
        totalPoints: 0,
        averagePoints: 0,
        users: []
      };
    }
  };

  // Fetch trash types data - DARI COLLECTION wasteCategories
  const fetchTrashTypesData = async () => {
    try {
      const trashTypesRef = collection(db, "wasteCategories");
      const trashTypesSnap = await getDocs(trashTypesRef);
      
      const trashTypes = trashTypesSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const activeTrashTypes = trashTypes.filter(type => type.active === true).length;
      const inactiveTrashTypes = trashTypes.filter(type => type.active === false).length;
      
      return {
        total: trashTypesSnap.size,
        active: activeTrashTypes,
        inactive: inactiveTrashTypes,
        types: trashTypes
      };
    } catch (error) {
      console.error("Error fetching trash types:", error);
      return {
        total: 0,
        active: 0,
        inactive: 0,
        types: []
      };
    }
  };

  // Fetch transactions data - DARI COLLECTION transactions
  const fetchTransactionsData = async () => {
    try {
      const transactionsRef = collection(db, "transactions");
      const transactionsSnap = await getDocs(query(transactionsRef, orderBy("createdAt", "desc")));
      
      const transactions = [];
      let totalPoints = 0;
      let totalWeight = 0;
      
      transactionsSnap.forEach((doc) => {
        const data = doc.data();
        const points = Number(data.totalPoints) || 0;
        const weight = parseFloat(data.weight) || 0;
        
        transactions.push({
          id: doc.id,
          ...data,
          points,
          weight,
          timestamp: data.createdAt?.toDate() || new Date()
        });
        
        totalPoints += points;
        totalWeight += weight;
      });
      
      return {
        total: transactionsSnap.size,
        totalPoints,
        totalWeight: totalWeight.toFixed(2),
        transactions
      };
    } catch (error) {
      console.error("Error fetching transactions:", error);
      return {
        total: 0,
        totalPoints: 0,
        totalWeight: 0,
        transactions: []
      };
    }
  };

  // Fetch trash type distribution from transactions
  const fetchTrashTypeDistribution = async (transactions) => {
    try {
      const distribution = {};
      
      transactions.forEach(transaction => {
        const category = transaction.category || "Unknown";
        const points = Number(transaction.totalPoints) || 0;
        
        if (distribution[category]) {
          distribution[category].points += points;
          distribution[category].count += 1;
        } else {
          distribution[category] = {
            name: category,
            points: points,
            count: 1
          };
        }
      });
      
      return Object.values(distribution)
        .sort((a, b) => b.points - a.points)
        .slice(0, 5);
    } catch (error) {
      console.error("Error calculating trash type distribution:", error);
      return [];
    }
  };

  // Fetch chart data from transactions
  const fetchChartData = async (transactions) => {
    try {
      const now = new Date();
      const last7Days = [];
      
      // Generate last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        
        const dateStr = date.toLocaleDateString('id-ID', { 
          weekday: 'short', 
          day: 'numeric', 
          month: 'short' 
        });
        
        last7Days.push({
          date: dateStr,
          fullDate: date,
          points: 0,
          transactions: 0,
          weight: 0
        });
      }

      // Process transactions
      transactions.forEach(transaction => {
        const transactionDate = transaction.timestamp;
        if (transactionDate) {
          transactionDate.setHours(0, 0, 0, 0);
          const dayIndex = last7Days.findIndex(day => 
            day.fullDate.getTime() === transactionDate.getTime()
          );
          
          if (dayIndex !== -1) {
            last7Days[dayIndex].points += transaction.points || 0;
            last7Days[dayIndex].transactions += 1;
            last7Days[dayIndex].weight += transaction.weight || 0;
          }
        }
      });

      return last7Days;
    } catch (error) {
      console.error("Error generating chart data:", error);
      return [];
    }
  };

  // Fetch top users from users data
  const fetchTopUsers = (users) => {
    return users
      .filter(user => user.role !== "admin")
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .slice(0, 5)
      .map(user => ({
        id: user.id,
        name: user.nama_lengkap || user.nama || "N/A",
        points: user.points || 0,
        status: user.status || "pending",
        noRumah: user.nomor_rumah || user.noRumah || "N/A",
        email: user.email || "",
        phone: user.phone || ""
      }));
  };

  // Fetch recent transactions
  const fetchRecentTransactions = (transactions) => {
    return transactions
      .slice(0, 8)
      .map(transaction => ({
        id: transaction.id,
        userName: transaction.userName || "N/A",
        points: transaction.points || 0,
        category: transaction.category || "Unknown",
        weight: transaction.weight || 0,
        pointsPerKg: transaction.weight > 0 ? (transaction.points / transaction.weight).toFixed(1) : 0,
        timestamp: transaction.timestamp,
        date: transaction.timestamp.toLocaleDateString('id-ID', { 
          day: 'numeric', 
          month: 'short' 
        }),
        time: transaction.timestamp.toLocaleTimeString('id-ID', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        adminName: transaction.adminName || "Admin",
        type: transaction.type || "deposit",
        status: transaction.status || "done"
      }));
  };

  // Main fetch function
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [usersData, trashTypesData, transactionsData] = await Promise.all([
        fetchUsersData(),
        fetchTrashTypesData(),
        fetchTransactionsData()
      ]);

      const chartData = await fetchChartData(transactionsData.transactions);
      const trashTypeDistribution = await fetchTrashTypeDistribution(transactionsData.transactions);
      const topUsers = fetchTopUsers(usersData.users);
      const recentTransactions = fetchRecentTransactions(transactionsData.transactions);

      // Calculate points this week from chart data
      const pointsThisWeek = chartData.reduce((sum, day) => sum + day.points, 0);

      setStats({
        totalUsers: usersData.totalUsers,
        activeUsers: usersData.activeUsers,
        pendingUsers: usersData.pendingUsers,
        totalTrashTypes: trashTypesData.total,
        activeTrashTypes: trashTypesData.active,
        inactiveTrashTypes: trashTypesData.inactive,
        totalTransactions: transactionsData.total,
        totalPoints: usersData.totalPoints,
        averagePoints: usersData.averagePoints,
        pointsThisWeek: pointsThisWeek,
        totalWeight: parseFloat(transactionsData.totalWeight) || 0
      });

      setChartData(chartData);
      setWeeklyData(chartData);
      setTopUsers(topUsers);
      setRecentTransactions(recentTransactions);
      setTrashTypeDistribution(trashTypeDistribution);

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="tooltip-value" style={{ color: entry.color }}>
              <strong>{entry.name}:</strong> {entry.value}
              {entry.name === 'weight' && ' kg'}
              {entry.name === 'points' && ' poin'}
              {entry.name === 'transactions' && ' transaksi'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Colors for charts
  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
  const RADAR_COLORS = ['#ef4444', '#f97316', '#f59e0b'];

  // Format numbers
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  // Calculate trends
  const calculateTrend = (current, previous) => {
    if (previous === 0) return 100;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  // Export data function
  const exportDashboardData = () => {
    const data = {
      stats,
      chartData,
      topUsers,
      recentTransactions: recentTransactions.slice(0, 5),
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `dashboard-export-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Format points with thousand separator
  const formatPoints = (points) => {
    return points.toLocaleString('id-ID');
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="header-icon">
            <BarChart3 />
          </div>
          <div>
            <h1 className="dashboard-title">Dashboard Analytics</h1>
            <p className="dashboard-subtitle">
              Total poin: <span className="highlight">{formatPoints(stats.totalPoints)} poin</span> • 
              Total transaksi: <span className="highlight">{stats.totalTransactions}</span> •
              Total berat: <span className="highlight">{stats.totalWeight} kg</span>
            </p>
          </div>
        </div>
        <div className="header-right">
          <div className="current-date">
            <Calendar />
            <span>{new Date().toLocaleDateString('id-ID', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
          <button 
            className="export-btn" 
            onClick={exportDashboardData}
            title="Export data ke JSON"
          >
            <Download />
            <span>Export</span>
          </button>
          <button 
            className="refresh-btn" 
            onClick={fetchDashboardData} 
            disabled={loading}
            title="Refresh data"
          >
            {loading ? (
              <div className="spinner-small"></div>
            ) : (
              <>
                <Activity />
                <span>Refresh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {/* Total Points Card */}
        <div className="stat-card primary">
          <div className="stat-icon">
            <Award />
          </div>
          <div className="stat-content">
            <div className="stat-header">
              <h3 className="stat-value">
                {loading ? '--' : formatPoints(stats.totalPoints)}
                <span className="stat-unit">poin</span>
              </h3>
              <div className="stat-trend positive">
                <ChevronUp />
                <span>{calculateTrend(stats.pointsThisWeek, 0)}%</span>
              </div>
            </div>
            <p className="stat-label">Total Poin Diberikan</p>
            <div className="stat-details">
              <div className="stat-detail">
                <Target />
                <span>Minggu ini: {formatPoints(stats.pointsThisWeek)} poin</span>
              </div>
              <div className="stat-detail">
                <Scale />
                <span>Total berat: {stats.totalWeight} kg</span>
              </div>
            </div>
          </div>
        </div>

        {/* Total Users Card */}
        <div className="stat-card secondary">
          <div className="stat-icon">
            <Users />
          </div>
          <div className="stat-content">
            <div className="stat-header">
              <h3 className="stat-value">
                {loading ? '--' : stats.totalUsers}
                <span className="stat-unit">users</span>
              </h3>
              <div className="stat-trend positive">
                <ChevronUp />
                <span>{stats.totalUsers > 0 ? "100%" : "0%"}</span>
              </div>
            </div>
            <p className="stat-label">Total Pengguna</p>
            <div className="stat-details">
              <div className="stat-detail">
                <CheckCircle />
                <span>Aktif: {stats.activeUsers}</span>
              </div>
              <div className="stat-detail">
                <AlertCircle />
                <span>Pending: {stats.pendingUsers}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Card */}
        <div className="stat-card accent">
          <div className="stat-icon">
            <Package />
          </div>
          <div className="stat-content">
            <div className="stat-header">
              <h3 className="stat-value">
                {loading ? '--' : stats.totalTransactions}
                <span className="stat-unit">transaksi</span>
              </h3>
              <div className="stat-trend positive">
                <ChevronUp />
                <span>{stats.totalTransactions > 0 ? "100%" : "0%"}</span>
              </div>
            </div>
            <p className="stat-label">Total Transaksi</p>
            <div className="stat-details">
              <div className="stat-detail">
                <Database />
                <span>Total poin: {formatPoints(stats.totalPoints)}</span>
              </div>
              <div className="stat-detail">
                <Scale />
                <span>Total berat: {stats.totalWeight} kg</span>
              </div>
            </div>
          </div>
        </div>

        {/* Average Points Card */}
        <div className="stat-card warning">
          <div className="stat-icon">
            <TrendingUp />
          </div>
          <div className="stat-content">
            <div className="stat-header">
              <h3 className="stat-value">
                {loading ? '--' : stats.averagePoints}
                <span className="stat-unit">poin/user</span>
              </h3>
              <div className="stat-trend positive">
                <ChevronUp />
                <span>{stats.averagePoints > 0 ? "100%" : "0%"}</span>
              </div>
            </div>
            <p className="stat-label">Rata-rata Poin/User</p>
            <div className="stat-details">
              <div className="stat-detail">
                <Percent />
                <span>Efisiensi: {stats.totalUsers > 0 ? ((stats.totalPoints / stats.totalUsers) * 100).toFixed(1) : 0}%</span>
              </div>
              <div className="stat-detail">
                <Star />
                <span>Total: {formatPoints(stats.totalPoints)} poin</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        {/* Main Chart */}
        <div className="main-chart">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Trend Poin 7 Hari Terakhir</h3>
              <p className="chart-subtitle">
                Total: {formatPoints(chartData.reduce((sum, day) => sum + day.points, 0))} poin • 
                Transaksi: {chartData.reduce((sum, day) => sum + day.transactions, 0)}
              </p>
            </div>
            <div className="chart-actions">
              <button className="time-filter active">7D</button>
              <button className="time-filter">30D</button>
              <button className="time-filter">90D</button>
            </div>
          </div>
          <div className="chart-wrapper">
            {loading ? (
              <div className="chart-skeleton"></div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#9ca3af"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#9ca3af"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="points" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fill="url(#colorPoints)"
                    activeDot={{ 
                      r: 6, 
                      stroke: '#3b82f6', 
                      strokeWidth: 2, 
                      fill: '#ffffff',
                      style: { filter: 'drop-shadow(0 4px 6px rgba(59, 130, 246, 0.3))' }
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="transactions" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <BarChart3 className="empty-icon" />
                <p>Belum ada data transaksi</p>
              </div>
            )}
          </div>
        </div>

        {/* Side Charts */}
        <div className="side-charts">
          {/* Top Users */}
          <div className="side-chart">
            <div className="chart-header">
              <h4 className="chart-title">Top Pengguna</h4>
              <span className="chart-badge">{topUsers.length} users</span>
            </div>
            <div className="users-list">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="user-item-skeleton">
                    <div className="avatar-skeleton"></div>
                    <div className="info-skeleton">
                      <div className="line-skeleton"></div>
                      <div className="line-skeleton short"></div>
                    </div>
                  </div>
                ))
              ) : topUsers.length > 0 ? (
                topUsers.map((user, index) => (
                  <div key={user.id} className="user-item">
                    <div className="user-rank">{index + 1}</div>
                    <div className="user-avatar">
                      <span>{user.name.charAt(0)}</span>
                    </div>
                    <div className="user-info">
                      <div className="user-name" style={{ color: '#1a202c' }}>
                        {user.name}
                      </div>
                      <div className="user-details">
                        <span className="user-points" style={{ color: '#4a5568' }}>
                          {formatPoints(user.points)} poin
                        </span>
                        <span className="user-divider" style={{ color: '#cbd5e0' }}>•</span>
                        <span className="user-house" style={{ color: '#4a5568' }}>
                          {user.noRumah}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-message">
                  <Users />
                  <p>Belum ada data pengguna</p>
                </div>
              )}
            </div>
          </div>

          {/* Trash Type Distribution */}
          <div className="side-chart">
            <div className="chart-header">
              <h4 className="chart-title">Distribusi Jenis Sampah</h4>
              <span className="chart-badge">{trashTypeDistribution.length} jenis</span>
            </div>
            <div className="distribution-chart">
              {loading ? (
                <div className="pie-skeleton"></div>
              ) : trashTypeDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={trashTypeDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={60}
                      paddingAngle={2}
                      dataKey="points"
                    >
                      {trashTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [`${formatPoints(value)} poin`, 'Total']}
                      labelFormatter={(label) => label}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-message">
                  <Package />
                  <p>Belum ada data jenis sampah</p>
                </div>
              )}
            </div>
            <div className="distribution-legend">
              {trashTypeDistribution.map((item, index) => (
                <div key={index} className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="legend-label" style={{ color: '#1a202c' }}>{item.name}</span>
                  <span className="legend-value" style={{ color: '#4a5568' }}>{formatPoints(item.points)} poin</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity & Analytics */}
      <div className="analytics-section">
        {/* Recent Transactions */}
        <div className="activity-panel">
          <div className="panel-header">
            <h3 className="panel-title">Transaksi Terbaru</h3>
            <span className="panel-badge">
              {recentTransactions.length} transaksi
            </span>
          </div>
          <div className="activity-list">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="activity-item-skeleton">
                  <div className="activity-icon-skeleton"></div>
                  <div className="activity-content-skeleton">
                    <div className="skeleton-line"></div>
                    <div className="skeleton-line short"></div>
                  </div>
                </div>
              ))
            ) : recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="activity-item">
                  <div className="activity-icon">
                    <Sparkles />
                  </div>
                  <div className="activity-content">
                    <div className="activity-main">
                      <span className="activity-user" style={{ color: '#1a202c' }}>{transaction.userName}</span>
                      <span className="activity-action" style={{ color: '#4a5568' }}>mendapatkan</span>
                      <span className="activity-points" style={{ color: '#059669' }}>+{formatPoints(transaction.points)} poin</span>
                    </div>
                    <div className="activity-details">
                      <span className="activity-type" style={{ color: '#4a5568' }}>{transaction.category}</span>
                      <span className="activity-weight" style={{ color: '#4a5568' }}>{transaction.weight} kg</span>
                      <span className="activity-rate" style={{ color: '#6b7280' }}>({transaction.pointsPerKg} poin/kg)</span>
                    </div>
                    <div className="activity-meta">
                      <Clock style={{ color: '#9ca3af' }} />
                      <span className="activity-time" style={{ color: '#6b7280' }}>{transaction.time}</span>
                      <span className="activity-date" style={{ color: '#6b7280' }}>{transaction.date}</span>
                      <span className="activity-admin" style={{ color: '#4a5568' }}>oleh {transaction.adminName}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <Activity className="empty-icon" />
                <p>Belum ada transaksi</p>
              </div>
            )}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="metrics-panel">
          <div className="panel-header">
            <h3 className="panel-title">Analisis Performa</h3>
            <span className="panel-badge">Live</span>
          </div>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon">
                <Target />
              </div>
              <div className="metric-content">
                <div className="metric-value" style={{ color: '#1a202c' }}>
                  {stats.totalTransactions > 0 ? 
                    (stats.totalPoints / stats.totalTransactions).toFixed(1) : 0}
                  <span className="metric-unit" style={{ color: '#4a5568' }}>poin/transaksi</span>
                </div>
                <div className="metric-label" style={{ color: '#4a5568' }}>Rata-rata per Transaksi</div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <Scale />
              </div>
              <div className="metric-content">
                <div className="metric-value" style={{ color: '#1a202c' }}>
                  {stats.totalWeight}
                  <span className="metric-unit" style={{ color: '#4a5568' }}>kg</span>
                </div>
                <div className="metric-label" style={{ color: '#4a5568' }}>Total Berat Sampah</div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <Percent />
              </div>
              <div className="metric-content">
                <div className="metric-value" style={{ color: '#1a202c' }}>
                  {stats.totalUsers > 0 ? 
                    ((stats.activeUsers / stats.totalUsers) * 100).toFixed(1) : 0}%
                </div>
                <div className="metric-label" style={{ color: '#4a5568' }}>Tingkat Aktivasi User</div>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon">
                <Hash />
              </div>
              <div className="metric-content">
                <div className="metric-value" style={{ color: '#1a202c' }}>
                  {stats.totalTransactions}
                  <span className="metric-unit" style={{ color: '#4a5568' }}>total</span>
                </div>
                <div className="metric-label" style={{ color: '#4a5568' }}>Total Transaksi</div>
              </div>
            </div>
          </div>
          
          {/* Transaction Stats */}
          <div className="transaction-stats">
            <h4 className="stats-title" style={{ color: '#1a202c' }}>Statistik Transaksi</h4>
            <div className="stats-list">
              <div className="stat-item">
                <div className="stat-label" style={{ color: '#4a5568' }}>Total Poin Diberikan:</div>
                <div className="stat-value" style={{ color: '#1a202c' }}>{formatPoints(stats.totalPoints)} poin</div>
              </div>
              <div className="stat-item">
                <div className="stat-label" style={{ color: '#4a5568' }}>Rata-rata per User:</div>
                <div className="stat-value" style={{ color: '#1a202c' }}>{formatPoints(stats.averagePoints)} poin</div>
              </div>
              <div className="stat-item">
                <div className="stat-label" style={{ color: '#4a5568' }}>Transaksi Total:</div>
                <div className="stat-value" style={{ color: '#1a202c' }}>{stats.totalTransactions}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label" style={{ color: '#4a5568' }}>Poin Minggu Ini:</div>
                <div className="stat-value" style={{ color: '#1a202c' }}>{formatPoints(stats.pointsThisWeek)} poin</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}