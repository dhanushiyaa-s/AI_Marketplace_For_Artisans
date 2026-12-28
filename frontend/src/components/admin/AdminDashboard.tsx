import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Package,
  Users,
  IndianRupee,
  ShoppingBag,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  BarChart3,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  AlertOctagon,
  FileText,
  UserX,
  Eye,
  Filter,
  Sliders,
  Cpu,
  Zap,
  Check,
  Edit2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { api } from '../../services/api';

interface AdminStats {
  totalArtisans: number;
  verifiedArtisans: number;
  totalProducts: number;
  totalOrders: number;
  gmv: number;
  totalCustomers: number;
  categoryOrderData?: { category: string; orders: number; gmv: number; productsCount?: number }[];
  weeklyGmv?: { period: string; gmv: number; orders: number }[];
  topProducts?: {
    id: string;
    title: string;
    price: number;
    status: string;
    originState: string;
    categoryName: string;
    totalRevenue: number;
    totalQuantitySold: number;
  }[];
}

interface ExceptionsData {
  summary: {
    totalExceptions: number;
    productCount: number;
    artisanCount: number;
    reviewCount: number;
    reportCount: number;
  };
  exceptions: {
    products: any[];
    artisans: any[];
    reviews: any[];
    reports: any[];
  };
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [artisans, setArtisans] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [exceptionsData, setExceptionsData] = useState<ExceptionsData | null>(null);
  const [moderationLogs, setModerationLogs] = useState<any[]>([]);
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [aiUsage, setAiUsage] = useState<any>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Default to the exception triage queue
  const [activeTab, setActiveTab] = useState<'exceptions' | 'metrics' | 'artisans' | 'products' | 'reviews' | 'audit' | 'settings'>('exceptions');
  const [exceptionFilter, setExceptionFilter] = useState<'all' | 'products' | 'artisans' | 'reviews' | 'reports'>('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [s, a, p, r, exc, logs, setts, usage] = await Promise.all([
        api.getAdminStats(),
        api.getAdminArtisans(),
        api.getAdminProducts(),
        api.getAdminReviews(),
        api.getAdminExceptions(),
        api.getModerationLogs(),
        api.getAdminSettings(),
        api.getAdminAiUsage(),
      ]);
      setStats(s);
      setArtisans(a);
      setProducts(p);
      setReviews(r);
      setExceptionsData(exc);
      setModerationLogs(logs);
      setSettings(setts || {});
      setAiUsage(usage);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  // Human-in-the-Loop Handlers
  const handleModerateProduct = async (id: string, action: 'APPROVE' | 'REJECT' | 'ARCHIVE') => {
    setActionLoading(id);
    try {
      await api.moderateProduct(id, action, `Admin manually marked as ${action}`);
      showFeedback(`Product successfully ${action.toLowerCase()}ed.`);
      await loadAdminData();
    } catch (err: any) {
      showFeedback(`Action failed: ${err.message || 'Unknown error'}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleModerateArtisan = async (id: string, action: 'VERIFY' | 'REQUEST_INFO' | 'SUSPEND') => {
    setActionLoading(id);
    try {
      await api.moderateArtisan(id, action, `Admin executed ${action}`);
      showFeedback(`Artisan status updated to ${action}.`);
      await loadAdminData();
    } catch (err: any) {
      showFeedback(`Action failed: ${err.message || 'Unknown error'}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleResolveReport = async (id: string, action: 'RESOLVE' | 'DISMISS') => {
    setActionLoading(id);
    try {
      await api.resolveReport(id, action);
      showFeedback(`Report #${id.slice(0, 8)} ${action.toLowerCase()}ed.`);
      await loadAdminData();
    } catch (err: any) {
      showFeedback(`Action failed: ${err.message || 'Unknown error'}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleModerateReview = async (id: string, isApproved: boolean) => {
    setActionLoading(id);
    try {
      await api.moderateReview(id, isApproved);
      showFeedback(`Review approval status set to ${isApproved}.`);
      await loadAdminData();
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleArtisanVerifyLegacy = async (id: string, currentStatus: boolean) => {
    setActionLoading(id);
    try {
      await api.verifyArtisan(id, !currentStatus);
      await loadAdminData();
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateProductStatusLegacy = async (id: string, newStatus: string) => {
    setActionLoading(id);
    try {
      await api.updateProductStatus(id, newStatus);
      await loadAdminData();
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveSetting = async (key: string) => {
    setActionLoading(key);
    try {
      await api.updateAdminSetting(key, editValue);
      showFeedback(`Setting ${key} updated successfully.`);
      setEditingKey(null);
      await loadAdminData();
    } catch {
      showFeedback(`Failed to update setting ${key}.`);
    } finally {
      setActionLoading(null);
    }
  };

  // GMV data for platform chart — real weekly data from backend
  const hasRealGmvData = (stats?.weeklyGmv && stats.weeklyGmv.length > 0 && stats.weeklyGmv.some(w => w.gmv > 0));
  const gmvData = hasRealGmvData
    ? stats!.weeklyGmv!
    : [
        { period: 'Week 1', gmv: 0, orders: 0 },
        { period: 'Week 2', gmv: 0, orders: 0 },
        { period: 'Week 3', gmv: 0, orders: 0 },
        { period: 'Week 4', gmv: 0, orders: 0 },
      ];

  const categoryOrderData = (stats?.categoryOrderData && stats.categoryOrderData.length > 0)
    ? stats.categoryOrderData
    : [];

  // Top products from backend (ranked by actual sales revenue)
  const topProductsList = (stats?.topProducts && stats.topProducts.length > 0)
    ? stats.topProducts
    : [];

  const pendingExceptionsCount = exceptionsData?.summary.totalExceptions || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-200 pb-12">
      {/* Feedback Banner */}
      {actionFeedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-craft text-xs font-medium flex items-center justify-between shadow-craft-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{actionFeedback}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-emerald-700 hover:text-emerald-900 font-bold">
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-craft-border pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-craft-secondary-light text-craft-secondary border border-craft-secondary/30 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>KalaKrit Trust & Governance</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-craft-text tracking-tight">
            Administrator Governance Portal
          </h1>
          <p className="text-xs text-craft-text-muted mt-1">
            Automated trust & safety monitor with Human-in-the-Loop exception triage and audit logging.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadAdminData} isLoading={loading}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" />
          Refresh Governance Data
        </Button>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-craft-border gap-2 overflow-x-auto pb-px">
        {/* Exception Triage Tab (Primary) */}
        <button
          onClick={() => setActiveTab('exceptions')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 focus-ring whitespace-nowrap ${
            activeTab === 'exceptions'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <AlertOctagon className="w-4 h-4 text-craft-primary" />
          <span>Requires Attention</span>
          {pendingExceptionsCount > 0 ? (
            <span className="px-2 py-0.5 rounded-full bg-craft-primary text-white text-[11px] font-bold">
              {pendingExceptionsCount}
            </span>
          ) : (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
              Clear
            </span>
          )}
        </button>

        {/* Platform Overview Tab */}
        <button
          onClick={() => setActiveTab('metrics')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'metrics'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Platform Overview</span>
        </button>

        {/* Artisans Tab */}
        <button
          onClick={() => setActiveTab('artisans')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'artisans'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>All Artisans</span>
          <span className="px-1.5 py-0.2 rounded-full bg-craft-bg text-[10px] font-bold text-craft-text-muted">
            {artisans.length}
          </span>
        </button>

        {/* Products Tab */}
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'products'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>All Products</span>
          <span className="px-1.5 py-0.2 rounded-full bg-craft-bg text-[10px] font-bold text-craft-text-muted">
            {products.length}
          </span>
        </button>

        {/* Reviews Tab */}
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'reviews'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <span>All Reviews</span>
          <span className="px-1.5 py-0.2 rounded-full bg-craft-bg text-[10px] font-bold text-craft-text-muted">
            {reviews.length}
          </span>
        </button>

        {/* System Settings & AI Quotas Tab */}
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'settings'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>System Settings & AI Quotas</span>
        </button>

        {/* Governance / Audit Log Tab */}
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 focus-ring whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Governance & Audit Log</span>
          <span className="px-1.5 py-0.2 rounded-full bg-craft-bg text-[10px] font-bold text-craft-text-muted">
            {moderationLogs.length}
          </span>
        </button>
      </div>

      {/* TAB 1: REQUIRES ATTENTION / EXCEPTION TRIAGE */}
      {activeTab === 'exceptions' && (
        <div className="space-y-6">
          {/* Sub-Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-craft border border-craft-border shadow-craft-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-craft-text flex items-center gap-1 mr-2">
                <Filter className="w-3.5 h-3.5 text-craft-primary" />
                <span>Filter Queue:</span>
              </span>
              <button
                onClick={() => setExceptionFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  exceptionFilter === 'all'
                    ? 'bg-craft-primary text-white'
                    : 'bg-craft-bg text-craft-text-muted hover:text-craft-text'
                }`}
              >
                All Exceptions ({pendingExceptionsCount})
              </button>
              <button
                onClick={() => setExceptionFilter('products')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  exceptionFilter === 'products'
                    ? 'bg-craft-primary text-white'
                    : 'bg-craft-bg text-craft-text-muted hover:text-craft-text'
                }`}
              >
                Flagged Products ({exceptionsData?.summary.productCount || 0})
              </button>
              <button
                onClick={() => setExceptionFilter('artisans')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  exceptionFilter === 'artisans'
                    ? 'bg-craft-primary text-white'
                    : 'bg-craft-bg text-craft-text-muted hover:text-craft-text'
                }`}
              >
                Suspicious Artisans ({exceptionsData?.summary.artisanCount || 0})
              </button>
              <button
                onClick={() => setExceptionFilter('reviews')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  exceptionFilter === 'reviews'
                    ? 'bg-craft-primary text-white'
                    : 'bg-craft-bg text-craft-text-muted hover:text-craft-text'
                }`}
              >
                Flagged Reviews ({exceptionsData?.summary.reviewCount || 0})
              </button>
              <button
                onClick={() => setExceptionFilter('reports')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  exceptionFilter === 'reports'
                    ? 'bg-craft-primary text-white'
                    : 'bg-craft-bg text-craft-text-muted hover:text-craft-text'
                }`}
              >
                Buyer Reports ({exceptionsData?.summary.reportCount || 0})
              </button>
            </div>

            <div className="text-[11px] text-craft-text-muted flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Gemini 2.5 Active Continuous First-Level Monitor</span>
            </div>
          </div>

          {/* Empty State */}
          {pendingExceptionsCount === 0 && (
            <Card variant="subtle" className="p-8 text-center space-y-3 border-emerald-200 bg-emerald-50/50">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-emerald-950">
                All Exceptions Resolved!
              </h3>
              <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                Zero products, artisans, or reviews require administrative triage. Low-risk uploads are automatically approved, and no policy violations are currently pending review.
              </p>
            </Card>
          )}

          {/* 1. Flagged Products Cards */}
          {(exceptionFilter === 'all' || exceptionFilter === 'products') &&
            (exceptionsData?.exceptions?.products || []).length > 0 && (
              <div className="space-y-3">
                <h3 className="font-serif font-bold text-sm text-craft-text flex items-center gap-2">
                  <Package className="w-4 h-4 text-craft-primary" />
                  <span>Flagged Products Awaiting Review ({exceptionsData?.exceptions?.products?.length || 0})</span>
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {(exceptionsData?.exceptions?.products || []).map((p) => {
                    const primaryImg = p.images?.find((img: any) => img.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl;
                    const reasons: string[] = Array.isArray(p.moderationReasons) ? p.moderationReasons : [];

                    return (
                      <Card key={p.id} variant="elevated" className="p-4 border-l-4 border-l-amber-500 border-craft-border space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            {primaryImg ? (
                              <img
                                src={primaryImg}
                                alt={p.title}
                                className="w-20 h-20 object-cover rounded-craft border border-craft-border shadow-craft-sm shrink-0"
                              />
                            ) : (
                              <div className="w-20 h-20 bg-craft-bg rounded-craft border border-craft-border flex items-center justify-center text-craft-text-muted text-xs shrink-0">
                                No Photo
                              </div>
                            )}

                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-sm text-craft-text">{p.title}</h4>
                                <Badge
                                  variant={
                                    p.riskLevel === 'HIGH'
                                      ? 'terracotta'
                                      : p.riskLevel === 'MEDIUM'
                                      ? 'gold'
                                      : 'forest'
                                  }
                                >
                                  Risk: {Math.round((p.riskScore || 0) * 100)}% ({p.riskLevel || 'MEDIUM'})
                                </Badge>
                                <span className="text-[11px] text-craft-text-muted">
                                  Status: <strong className="text-amber-800">{p.moderationStatus}</strong>
                                </span>
                              </div>

                              <div className="text-xs text-craft-text-muted">
                                Artisan: <strong className="text-craft-text">{p.artisan?.user?.fullName || 'Artisan'}</strong> ({p.artisan?.user?.email}) • Category: {p.category?.name || 'Craft'} • ₹{Number(p.price).toLocaleString('en-IN')}
                              </div>

                              <p className="text-xs text-craft-text-muted line-clamp-2 max-w-3xl pt-0.5">
                                {p.description}
                              </p>

                              {/* Evidence Badges */}
                              {reasons.length > 0 && (
                                <div className="pt-2 flex flex-wrap gap-1.5 items-center">
                                  <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                                    AI & Rule Evidence:
                                  </span>
                                  {reasons.map((r, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px]"
                                    >
                                      {r}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Action Controls */}
                          <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleModerateProduct(p.id, 'APPROVE')}
                              isLoading={actionLoading === p.id}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              Approve Listing
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleModerateProduct(p.id, 'REJECT')}
                              isLoading={actionLoading === p.id}
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1 text-craft-primary" />
                              Reject Listing
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

          {/* 2. Flagged Artisans Cards */}
          {(exceptionFilter === 'all' || exceptionFilter === 'artisans') &&
            (exceptionsData?.exceptions?.artisans || []).length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="font-serif font-bold text-sm text-craft-text flex items-center gap-2">
                  <Users className="w-4 h-4 text-craft-secondary" />
                  <span>Artisans Requiring Verification or Investigation ({exceptionsData?.exceptions?.artisans?.length || 0})</span>
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {(exceptionsData?.exceptions?.artisans || []).map((a) => {
                    const reasons: string[] = Array.isArray(a.riskReasons) ? a.riskReasons : [];

                    return (
                      <Card key={a.id} variant="elevated" className="p-4 border-l-4 border-l-craft-secondary border-craft-border space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-sm text-craft-text">
                                {a.user?.fullName || 'Master Craftsman'}
                              </h4>
                              <Badge
                                variant={
                                  a.riskLevel === 'HIGH'
                                    ? 'terracotta'
                                    : a.riskLevel === 'MEDIUM'
                                    ? 'gold'
                                    : 'neutral'
                                }
                              >
                                Risk: {Math.round((a.riskScore || 0) * 100)}% ({a.riskLevel || 'MEDIUM'})
                              </Badge>
                              {!a.isVerified && (
                                <span className="px-2 py-0.5 rounded-full bg-craft-bg text-craft-text-muted text-[10px] font-bold">
                                  Unverified
                                </span>
                              )}
                              {!a.user?.isActive && (
                                <Badge variant="terracotta">Account Suspended</Badge>
                              )}
                            </div>

                            <div className="text-xs text-craft-text-muted">
                              Craft: <strong className="text-craft-text">{a.craftTitle}</strong> • Location: {a.region}, {a.state} • Email: {a.user?.email} • Phone: {a.user?.phone || 'None'}
                            </div>

                            <p className="text-xs text-craft-text-muted line-clamp-2 max-w-2xl">
                              Bio: {a.bio}
                            </p>

                            {/* Reasons */}
                            {reasons.length > 0 && (
                              <div className="pt-1.5 flex flex-wrap gap-1.5 items-center">
                                <span className="text-[11px] font-bold text-craft-secondary flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-craft-secondary" />
                                  Verification Flags:
                                </span>
                                {reasons.map((r, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-950 border border-emerald-200 text-[11px]"
                                  >
                                    {r}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Action Controls */}
                          <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleModerateArtisan(a.id, 'VERIFY')}
                              isLoading={actionLoading === a.id}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              Verify Credentials
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleModerateArtisan(a.id, 'SUSPEND')}
                              isLoading={actionLoading === a.id}
                            >
                              <UserX className="w-3.5 h-3.5 mr-1 text-craft-primary" />
                              Suspend Account
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

          {/* 3. Flagged Reviews Cards */}
          {(exceptionFilter === 'all' || exceptionFilter === 'reviews') &&
            (exceptionsData?.exceptions?.reviews || []).length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="font-serif font-bold text-sm text-craft-text flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-craft-primary" />
                  <span>Flagged Customer Feedback ({exceptionsData?.exceptions?.reviews?.length || 0})</span>
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {(exceptionsData?.exceptions?.reviews || []).map((rev) => {
                    const reasons: string[] = Array.isArray(rev.riskReasons) ? rev.riskReasons : [];

                    return (
                      <Card key={rev.id} variant="elevated" className="p-4 border-l-4 border-l-craft-primary border-craft-border space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-xs text-craft-text">{rev.customer?.fullName}</span>
                              <Badge variant={rev.isApproved ? 'forest' : 'terracotta'}>
                                {rev.isApproved ? 'Approved' : 'Flagged & Hidden'}
                              </Badge>
                              <span className="text-[11px] text-craft-text-muted">
                                On: <strong className="text-craft-text">{rev.product?.title}</strong>
                              </span>
                            </div>

                            <p className="text-xs text-craft-text leading-relaxed bg-craft-bg/40 p-2.5 rounded-craft border border-craft-border max-w-3xl">
                              "{rev.comment}"
                            </p>

                            {reasons.length > 0 && (
                              <div className="pt-1 flex flex-wrap gap-1.5 items-center">
                                <span className="text-[11px] font-bold text-craft-primary flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3 text-craft-primary" />
                                  Flag Reasons:
                                </span>
                                {reasons.map((r, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-900 border border-rose-200 text-[11px]"
                                  >
                                    {r}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant={rev.isApproved ? 'outline' : 'primary'}
                              onClick={() => handleModerateReview(rev.id, !rev.isApproved)}
                              isLoading={actionLoading === rev.id}
                            >
                              {rev.isApproved ? 'Hide Feedback' : 'Approve & Publish'}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

          {/* 4. Buyer Content Reports */}
          {(exceptionFilter === 'all' || exceptionFilter === 'reports') &&
            (exceptionsData?.exceptions?.reports || []).length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="font-serif font-bold text-sm text-craft-text flex items-center gap-2">
                  <FileText className="w-4 h-4 text-craft-gold" />
                  <span>Pending Customer / Artisan Reports ({exceptionsData?.exceptions?.reports?.length || 0})</span>
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {(exceptionsData?.exceptions?.reports || []).map((rep) => (
                    <Card key={rep.id} variant="elevated" className="p-4 border-l-4 border-l-craft-gold border-craft-border space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="gold">{rep.targetType}</Badge>
                            <span className="text-xs font-bold text-craft-text">Reason: {rep.reason}</span>
                            <span className="text-[11px] text-craft-text-muted">
                              Reported by {rep.reporter?.fullName} ({rep.reporter?.email})
                            </span>
                          </div>

                          <div className="text-xs text-craft-text-muted">
                            Target Reference ID: <span className="font-mono text-craft-text">{rep.targetId}</span>
                          </div>

                          {rep.details && (
                            <p className="text-xs text-craft-text bg-craft-bg/40 p-2.5 rounded-craft border border-craft-border max-w-3xl">
                              "{rep.details}"
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleResolveReport(rep.id, 'RESOLVE')}
                            isLoading={actionLoading === rep.id}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Resolve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResolveReport(rep.id, 'DISMISS')}
                            isLoading={actionLoading === rep.id}
                          >
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
        </div>
      )}

      {/* TAB 2: PLATFORM OVERVIEW (METRICS & CHARTS) */}
      {activeTab === 'metrics' && (
        <div className="space-y-8">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="elevated" className="p-4 space-y-2 border-craft-border/80">
              <div className="flex items-center justify-between text-craft-text-muted">
                <span className="text-xs font-semibold uppercase tracking-wider">Gross Merchandise Value</span>
                <IndianRupee className="w-4 h-4 text-craft-primary" />
              </div>
              <div className="text-2xl font-serif font-bold text-craft-text">
                ₹{stats ? stats.gmv.toLocaleString('en-IN') : '0'}
              </div>
              <div className="text-[11px] text-emerald-800 font-medium flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-600" />
                <span>100% Direct to Artisan Guilds</span>
              </div>
            </Card>

            <Card variant="elevated" className="p-4 space-y-2 border-craft-border/80">
              <div className="flex items-center justify-between text-craft-text-muted">
                <span className="text-xs font-semibold uppercase tracking-wider">Artisans & Verified</span>
                <Users className="w-4 h-4 text-craft-secondary" />
              </div>
              <div className="text-2xl font-serif font-bold text-craft-text">
                {stats ? stats.totalArtisans : 0}
                <span className="text-xs font-normal text-craft-text-muted ml-2">
                  ({stats ? stats.verifiedArtisans : 0} Verified)
                </span>
              </div>
              <div className="text-[11px] text-craft-text-muted">
                Across Karnataka, Rajasthan, Kashmir & Bihar
              </div>
            </Card>

            <Card variant="elevated" className="p-4 space-y-2 border-craft-border/80">
              <div className="flex items-center justify-between text-craft-text-muted">
                <span className="text-xs font-semibold uppercase tracking-wider">Craft Catalog Items</span>
                <Package className="w-4 h-4 text-craft-gold" />
              </div>
              <div className="text-2xl font-serif font-bold text-craft-text">
                {stats ? stats.totalProducts : 0}
              </div>
              <div className="text-[11px] text-craft-text-muted">
                Protected authentic handicraft listings
              </div>
            </Card>

            <Card variant="elevated" className="p-4 space-y-2 border-craft-border/80">
              <div className="flex items-center justify-between text-craft-text-muted">
                <span className="text-xs font-semibold uppercase tracking-wider">Customer Orders Placed</span>
                <ShoppingBag className="w-4 h-4 text-craft-primary" />
              </div>
              <div className="text-2xl font-serif font-bold text-craft-text">
                {stats ? stats.totalOrders : 0}
              </div>
              <div className="text-[11px] text-emerald-800 font-medium">
                Transactional Inventory Deduction
              </div>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="elevated" className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-craft-border/60 pb-3">
                <div>
                  <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-craft-primary" />
                    <span>Artisan Revenue Trajectory (GMV)</span>
                  </h3>
                  <p className="text-xs text-craft-text-muted mt-0.5">
                    Direct revenue trajectory paid out to artisan bank accounts
                  </p>
                </div>
                <Badge variant="terracotta">{hasRealGmvData ? 'Real Time' : 'No Data'}</Badge>
              </div>

              <div className="h-64 w-full">
                {hasRealGmvData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={gmvData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gmvGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A64B32" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#A64B32" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" />
                    <XAxis dataKey="period" stroke="#6B685F" fontSize={11} />
                    <YAxis stroke="#6B685F" fontSize={11} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'GMV']}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5DFD3',
                        borderRadius: '0.625rem',
                        fontSize: '12px',
                        boxShadow: '0 4px 14px rgba(41, 40, 36, 0.08)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="gmv"
                      stroke="#A64B32"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#gmvGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center gap-2 text-craft-text-muted">
                    <TrendingUp className="w-10 h-10 opacity-20" />
                    <p className="text-sm font-medium">No sales yet in the last 28 days</p>
                    <p className="text-xs opacity-70">Revenue data will appear here once orders are placed</p>
                  </div>
                )}
              </div>
            </Card>

            <Card variant="elevated" className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-craft-border/60 pb-3">
                <div>
                  <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-craft-secondary" />
                    <span>Orders by Craft Category</span>
                  </h3>
                  <p className="text-xs text-craft-text-muted mt-0.5">
                    Order volume across certified Indian craft clusters
                  </p>
                </div>
                <Badge variant="forest">Cluster Distribution</Badge>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryOrderData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" />
                    <XAxis dataKey="category" stroke="#6B685F" fontSize={10} />
                    <YAxis stroke="#6B685F" fontSize={11} />
                    <Tooltip
                      formatter={(val: any, name: any) => [val, name === 'orders' ? 'Orders Placed' : 'GMV']}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5DFD3',
                        borderRadius: '0.625rem',
                        fontSize: '12px',
                        boxShadow: '0 4px 14px rgba(41, 40, 36, 0.08)',
                      }}
                    />
                    <Bar dataKey="orders" fill="#344B3C" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Top Craft Products & Governance Policies */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="elevated" className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-craft-border/60 pb-3">
                <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
                  <Award className="w-4 h-4 text-craft-gold" />
                  <span>Top Performing Craft Products</span>
                </h3>
                <span className="text-[11px] text-craft-text-muted font-medium">By revenue earned</span>
              </div>
              <div className="space-y-3">
                {topProductsList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-2 text-craft-text-muted">
                    <Award className="w-9 h-9 opacity-20" />
                    <p className="text-sm font-medium">No sales yet</p>
                    <p className="text-xs opacity-70 text-center">Top products by revenue will appear once orders are placed</p>
                  </div>
                ) : (
                  topProductsList.map((tp, idx) => (
                    <div
                      key={tp.id}
                      className="p-3 rounded-craft bg-craft-bg/40 border border-craft-border flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-white border border-craft-border flex items-center justify-center font-bold text-craft-text text-[11px]">
                          0{idx + 1}
                        </span>
                        <div>
                          <strong className="text-craft-text block truncate max-w-xs">{tp.title}</strong>
                          <span className="text-[11px] text-craft-text-muted">
                            {tp.originState} • {tp.categoryName} • {tp.totalQuantitySold} sold
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <strong className="text-craft-primary font-serif block">
                          ₹{Number(tp.totalRevenue).toLocaleString('en-IN')}
                        </strong>
                        <span className="text-[10px] text-craft-text-muted font-medium">revenue</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card variant="subtle" className="p-6 space-y-4">
              <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-craft-primary" />
                <span>Zero-Commission Fair Trade Assurance</span>
              </h3>
              <p className="text-xs text-craft-text-muted leading-relaxed">
                Financial flows on KalaKrit bypass exploitative middlemen. Payments recorded under
                `DEMO_RECORDED` simulate direct merchant settlements where 100% of the listed craft price
                reaches the master craftsperson or cooperative guild.
              </p>
              <div className="bg-white p-3.5 rounded-craft border border-craft-border text-xs text-craft-text-muted shadow-craft-sm space-y-1">
                <strong className="text-craft-text block">Server-Side RBAC Enforcement:</strong>
                <span>Only cryptographic JWT tokens signed with Role.ADMIN can access these governance endpoints.</span>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: ALL ARTISANS TABLE */}
      {activeTab === 'artisans' && (
        <Card variant="elevated" className="overflow-x-auto p-0 border-craft-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-craft-bg border-b border-craft-border text-craft-text-muted uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">Artisan Name</th>
                <th className="p-3.5">Craft Title & Region</th>
                <th className="p-3.5">Products</th>
                <th className="p-3.5">Verification & Risk</th>
                <th className="p-3.5 text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-craft-border">
              {artisans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-craft-text-muted">
                    No registered artisans in the database.
                  </td>
                </tr>
              ) : (
                artisans.map((a) => (
                  <tr key={a.id} className="hover:bg-craft-bg/40 transition-colors">
                    <td className="p-3.5 font-medium text-craft-text">
                      <div>{a.user?.fullName || 'Master Craftsman'}</div>
                      <div className="text-[11px] text-craft-text-muted font-mono">{a.user?.email}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-craft-text">{a.craftTitle}</div>
                      <div className="text-[11px] text-craft-text-muted">{a.region}, {a.state}</div>
                    </td>
                    <td className="p-3.5">{a._count?.products || 0} items</td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        {a.isVerified ? (
                          <Badge variant="forest">Verified</Badge>
                        ) : (
                          <Badge variant="neutral">Pending</Badge>
                        )}
                        {a.riskLevel && (
                          <span className="text-[10px] text-craft-text-muted">
                            ({a.riskLevel})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-right">
                      <Button
                        size="sm"
                        variant={a.isVerified ? 'outline' : 'secondary'}
                        onClick={() => handleToggleArtisanVerifyLegacy(a.id, a.isVerified)}
                        isLoading={actionLoading === a.id}
                      >
                        {a.isVerified ? 'Revoke Verification' : 'Verify Artisan'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* TAB 4: ALL PRODUCTS TABLE */}
      {activeTab === 'products' && (
        <Card variant="elevated" className="overflow-x-auto p-0 border-craft-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-craft-bg border-b border-craft-border text-craft-text-muted uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">Product Title</th>
                <th className="p-3.5">Artisan / Category</th>
                <th className="p-3.5">Price & Stock</th>
                <th className="p-3.5">Moderation & Status</th>
                <th className="p-3.5 text-right">Moderation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-craft-border">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-craft-text-muted">
                    No products cataloged in the database.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-craft-bg/40 transition-colors">
                    <td className="p-3.5 font-medium text-craft-text">{p.title}</td>
                    <td className="p-3.5">
                      <div>{p.artisan?.user?.fullName || 'Artisan'}</div>
                      <div className="text-[11px] text-craft-text-muted">{p.category?.name || 'Craft'}</div>
                    </td>
                    <td className="p-3.5">
                      <div>₹{Number(p.price).toLocaleString('en-IN')}</div>
                      <div className="text-[11px] text-craft-text-muted">{p.stockQuantity} in stock</div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant={
                            p.status === 'PUBLISHED'
                              ? 'forest'
                              : p.status === 'ARCHIVED'
                              ? 'neutral'
                              : 'gold'
                          }
                        >
                          {p.status}
                        </Badge>
                        {p.moderationStatus && (
                          <span className="text-[10px] text-craft-text-muted font-medium">
                            [{p.moderationStatus}]
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-right">
                      {p.status === 'PUBLISHED' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateProductStatusLegacy(p.id, 'ARCHIVED')}
                          isLoading={actionLoading === p.id}
                        >
                          Archive Listing
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleUpdateProductStatusLegacy(p.id, 'PUBLISHED')}
                          isLoading={actionLoading === p.id}
                        >
                          Publish to Catalog
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* TAB 5: ALL REVIEWS TABLE */}
      {activeTab === 'reviews' && (
        <Card variant="elevated" className="overflow-x-auto p-0 border-craft-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-craft-bg border-b border-craft-border text-craft-text-muted uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">Customer & Product</th>
                <th className="p-3.5">Rating & Feedback</th>
                <th className="p-3.5">Approval Status</th>
                <th className="p-3.5 text-right">Moderation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-craft-border">
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-craft-text-muted">
                    No customer reviews to moderate.
                  </td>
                </tr>
              ) : (
                reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-craft-bg/40 transition-colors">
                    <td className="p-3.5">
                      <div className="font-semibold text-craft-text">{r.customer?.fullName}</div>
                      <div className="text-[11px] text-craft-text-muted">{r.product?.title}</div>
                    </td>
                    <td className="p-3.5">
                      <p className="text-craft-text-muted leading-relaxed max-w-md">{r.comment}</p>
                    </td>
                    <td className="p-3.5">
                      {r.isApproved ? (
                        <Badge variant="forest">Approved</Badge>
                      ) : (
                        <Badge variant="terracotta">Flagged / Hidden</Badge>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <Button
                        size="sm"
                        variant={r.isApproved ? 'outline' : 'secondary'}
                        onClick={() => handleModerateReview(r.id, !r.isApproved)}
                        isLoading={actionLoading === r.id}
                      >
                        {r.isApproved ? 'Flag / Hide' : 'Approve Review'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* TAB 6: GOVERNANCE & AUDIT LOG */}

      {/* TAB: SYSTEM SETTINGS & AI QUOTAS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* AI Quotas & Usage Header Card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4 border border-craft-border shadow-craft-sm bg-white">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold text-craft-text-muted uppercase">Today's AI Calls</span>
                <Cpu className="w-4 h-4 text-craft-primary" />
              </div>
              <div className="text-2xl font-serif font-bold text-craft-text">
                {aiUsage?.daily_calls ?? 0}
                <span className="text-xs font-normal text-craft-text-muted ml-1">/ {aiUsage?.daily_cap ?? settings.GEMINI_DAILY_CALL_CAP ?? 150}</span>
              </div>
              <div className="w-full bg-craft-border/40 h-2 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-craft-primary h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, aiUsage?.usage_pct ?? 0)}%` }}
                />
              </div>
            </Card>

            <Card className="p-4 border border-craft-border shadow-craft-sm bg-white">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold text-craft-text-muted uppercase">AI Cache Hits</span>
                <Zap className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-serif font-bold text-emerald-700">
                {aiUsage?.cache_hits ?? 0}
              </div>
              <p className="text-[11px] text-craft-text-muted mt-1">Zero-cost repeated requests</p>
            </Card>

            <Card className="p-4 border border-craft-border shadow-craft-sm bg-white">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold text-craft-text-muted uppercase">Main Gemini Model</span>
                <Badge variant="terracotta">Stage B</Badge>
              </div>
              <div className="text-sm font-mono font-bold text-craft-text truncate mt-1">
                {String(settings.GEMINI_MODEL_MAIN || 'gemini-2.5-flash')}
              </div>
              <p className="text-[11px] text-craft-text-muted mt-1">Single listing generation call</p>
            </Card>

            <Card className="p-4 border border-craft-border shadow-craft-sm bg-white">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold text-craft-text-muted uppercase">Lite Gemini Model</span>
                <Badge variant="forest">Lite Tasks</Badge>
              </div>
              <div className="text-sm font-mono font-bold text-craft-text truncate mt-1">
                {String(settings.GEMINI_MODEL_LITE || 'gemini-2.0-flash-lite')}
              </div>
              <p className="text-[11px] text-craft-text-muted mt-1">Preflight, moderation & bio</p>
            </Card>
          </div>

          {/* Dynamic Settings Table */}
          <Card className="overflow-hidden border border-craft-border shadow-craft-sm bg-white">
            <div className="p-4 border-b border-craft-border flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-craft-text">Configurable System Parameters (DB Single Source of Truth)</h3>
                <p className="text-xs text-craft-text-muted mt-0.5">Parameters are read dynamically by services without redeploying code.</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={loadAdminData}
                disabled={loading}
                className="flex items-center gap-1.5 text-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Settings</span>
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-craft-bg/60 border-b border-craft-border text-craft-text-muted font-bold">
                    <th className="p-3">Parameter Key</th>
                    <th className="p-3">Current Value</th>
                    <th className="p-3">Purpose & Target Module</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-craft-border">
                  {[
                    { key: 'GEMINI_DAILY_CALL_CAP', desc: 'Max Gemini API calls allowed per calendar day', mod: 'AI Service Quota' },
                    { key: 'GEMINI_MODEL_MAIN', desc: 'Full Flash model for Stage B multilingual story', mod: 'Gemini Main' },
                    { key: 'GEMINI_MODEL_LITE', desc: 'Fast Flash Lite model for vision preflight & moderation', mod: 'Gemini Lite' },
                    { key: 'GST_RATE', desc: 'Goods & Services Tax rate applied at checkout', mod: 'Order & Pricing' },
                    { key: 'DEFAULT_LABOR_RATE_INR', desc: 'Living wage baseline rate per crafting hour (INR)', mod: 'Fair Pricing' },
                    { key: 'AUTO_APPROVE_RISK_THRESHOLD', desc: 'Max risk score for automated listing publication', mod: 'Trust & Safety' },
                    { key: 'MODERATION_HIGH_RISK_THRESHOLD', desc: 'Min risk score for immediate listing rejection', mod: 'Trust & Safety' },
                    { key: 'CATEGORY_SIMILARITY_THRESHOLD', desc: 'Local kNN confidence to skip Gemini category call', mod: 'Taxonomy Classifier' },
                    { key: 'SHIPPING_FLAT_INR', desc: 'Flat shipping fee for orders below threshold', mod: 'Order Engine' },
                    { key: 'SHIPPING_FREE_THRESHOLD_INR', desc: 'Order subtotal threshold for free shipping', mod: 'Order Engine' },
                  ].map((row) => {
                    const currentVal = settings[row.key] !== undefined ? String(settings[row.key]) : '—';
                    const isEditing = editingKey === row.key;

                    return (
                      <tr key={row.key} className="hover:bg-craft-bg/30 transition-colors">
                        <td className="p-3 font-mono font-bold text-craft-text">{row.key}</td>
                        <td className="p-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="px-2 py-1 text-xs border border-craft-primary rounded focus-ring font-mono w-48"
                              autoFocus
                            />
                          ) : (
                            <span className="font-mono px-2 py-0.5 rounded bg-craft-bg text-craft-text font-semibold">
                              {currentVal}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-craft-text">{row.desc}</div>
                          <span className="text-[10px] text-craft-primary font-semibold">{row.mod}</span>
                        </td>
                        <td className="p-3 text-right">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleSaveSetting(row.key)}
                                disabled={actionLoading === row.key}
                                className="px-2 py-1 text-[11px] flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" />
                                <span>Save</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingKey(null)}
                                className="px-2 py-1 text-[11px]"
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingKey(row.key);
                                setEditValue(currentVal === '—' ? '' : currentVal);
                              }}
                              className="px-2 py-1 text-[11px] flex items-center gap-1 ml-auto"
                            >
                              <Edit2 className="w-3 h-3 text-craft-text-muted" />
                              <span>Edit</span>
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'audit' && (
        <Card variant="elevated" className="overflow-x-auto p-0 border-craft-border space-y-4">
          <div className="p-4 border-b border-craft-border flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-sm text-craft-text flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-craft-primary" />
                <span>Auditable Decision History</span>
              </h3>
              <p className="text-xs text-craft-text-muted mt-0.5">
                Cryptographic timeline tracking every automated rule check, Gemini decision, and Admin manual intervention.
              </p>
            </div>
            <Badge variant="terracotta">Compliance Trail</Badge>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-craft-bg border-b border-craft-border text-craft-text-muted uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Target</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">Decision Actor</th>
                <th className="p-3.5">Risk Score</th>
                <th className="p-3.5">Reasons / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-craft-border">
              {(() => {
                const logsList = Array.isArray(moderationLogs) ? moderationLogs : ((moderationLogs as any)?.logs || []);
                if (logsList.length === 0) {
                  return (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-craft-text-muted">
                        No moderation log records recorded yet.
                      </td>
                    </tr>
                  );
                }
                return logsList.map((log: any) => {
                  const reasons: string[] = Array.isArray(log.reasons) ? log.reasons : [];
                  return (
                    <tr key={log.id} className="hover:bg-craft-bg/40 transition-colors">
                      <td className="p-3.5 text-craft-text-muted whitespace-nowrap">
                        <Clock className="w-3 h-3 inline mr-1 text-craft-text-muted" />
                        {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-3.5 font-bold text-craft-text">
                        <Badge variant="neutral">{log.targetType}</Badge>
                        <span className="text-[11px] font-mono text-craft-text-muted ml-1.5">
                          {log.targetId ? log.targetId.slice(0, 8) : 'N/A'}
                        </span>
                      </td>
                      <td className="p-3.5 font-medium text-craft-text">
                        <span className="font-mono text-[11px] bg-craft-bg px-2 py-0.5 rounded border border-craft-border">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <Badge variant={log.decisionBy === 'ADMIN' ? 'forest' : 'gold'}>
                          {log.decisionBy === 'ADMIN' ? 'Admin Action' : 'Automated AI'}
                        </Badge>
                      </td>
                      <td className="p-3.5">
                        {log.riskScore !== undefined ? (
                          <span className={`font-bold ${log.riskScore > 0.5 ? 'text-craft-primary' : 'text-emerald-700'}`}>
                            {Math.round(log.riskScore * 100)}%
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="p-3.5 max-w-xs text-craft-text-muted">
                        {log.notes ? (
                          <span className="text-craft-text font-medium">{log.notes}</span>
                        ) : reasons.length > 0 ? (
                          <span>{reasons.join(', ')}</span>
                        ) : (
                          <span className="text-craft-text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};
