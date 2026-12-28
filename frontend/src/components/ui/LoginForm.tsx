import { useState } from 'react';
import { Mic, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, UserCheck, Palette } from 'lucide-react';
import { Input } from './Input';
import { Button } from './Button';
import { api, setAuthData, clearAuthData } from '../../services/api';
import type { User } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';
import { ArtisanBioInput } from '../auth/ArtisanBioInput';
import { INDIAN_STATES_LIST, getDistrictsForState } from '../../utils/indianGeography';
import logoIcon from '../brand/logo-icon.png';

export interface LoginFormProps {
  onSubmit?: (data: { email: string; password: string; role: 'CUSTOMER' | 'ARTISAN' }) => void;
  onOpenVoiceAssistant?: () => void;
  isLoading?: boolean;
  onAuthSuccess?: (user: User) => void;
  initialMode?: 'login' | 'register_customer' | 'register_artisan' | 'admin_login';
  currentLanguage?: AppLanguage;
}

export type AuthTab = 'CUSTOMER' | 'ARTISAN' | 'ADMIN';

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  onOpenVoiceAssistant,
  isLoading: externalLoading = false,
  onAuthSuccess,
  initialMode = 'login',
  currentLanguage = 'en',
}) => {
  // Primary 3-Tab selector: Customer | Artisan | Admin
  const [selectedTab, setSelectedTab] = useState<AuthTab>(() => {
    if (initialMode === 'admin_login') return 'ADMIN';
    if (initialMode === 'register_artisan') return 'ARTISAN';
    return 'CUSTOMER';
  });

  // Sub-action for Customer and Artisan: 'signin' | 'register' (Admin is signin only)
  const [authAction, setAuthAction] = useState<'signin' | 'register'>(() => {
    if (initialMode === 'register_customer' || initialMode === 'register_artisan') return 'register';
    return 'signin';
  });

  const t = translations[currentLanguage] || translations.en;

  // Common Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Artisan Specific Fields: Location & Bio Pipeline
  const [state, setState] = useState('Karnataka');
  const [region, setRegion] = useState('Channapatna (Ramanagara)');
  const [originalBio, setOriginalBio] = useState('');
  const [originalLanguage, setOriginalLanguage] = useState('');
  const [translatedBio, setTranslatedBio] = useState('');
  const [enhancedBio, setEnhancedBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);

  const handleTabChange = (tab: AuthTab) => {
    setSelectedTab(tab);
    setServerError(null);
    setServerSuccess(null);
    setErrors({});
    if (tab === 'ADMIN') {
      setAuthAction('signin'); // Admin tab = Sign in only
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!email) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 4) {
      errs.password = 'Password must be at least 4 characters';
    }

    if (authAction === 'register' && selectedTab !== 'ADMIN') {
      if (!fullName || fullName.trim().length < 2) {
        errs.fullName = 'Full name is required (min 2 characters)';
      }
    }

    if (selectedTab === 'ARTISAN' && authAction === 'register') {
      const bioContent = enhancedBio || translatedBio || originalBio;
      if (!bioContent || bioContent.trim().length < 5) {
        errs.bio = 'Please provide an artisan bio by speaking or typing (min 5 characters)';
      }
      if (!region || region.trim().length < 2) {
        errs.region = 'Please select your region or district';
      }
      if (!state || state.trim().length < 2) {
        errs.state = 'Please select your state';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setServerSuccess(null);

    if (!validate()) return;

    // Backward-compat callback
    onSubmit?.({
      email,
      password,
      role: selectedTab === 'ARTISAN' ? 'ARTISAN' : 'CUSTOMER',
    });

    setLoading(true);
    try {
      if (authAction === 'signin' || selectedTab === 'ADMIN') {
        // Enforce expectedRole on the server
        const res = await api.login({
          email,
          password,
          expectedRole: selectedTab,
        });

        if (res.success && res.data?.token) {
          setAuthData(res.data.token, res.data.user);
          setServerSuccess(`Welcome back, ${res.data.user.fullName}!`);
          onAuthSuccess?.(res.data.user);
        } else {
          // Captures 403 "Invalid credentials for this account type." or 401 "Invalid email or password."
          setServerError(res.error?.message || 'Invalid email or password.');
          clearAuthData();
        }
      } else if (selectedTab === 'CUSTOMER' && authAction === 'register') {
        const res = await api.registerCustomer({
          email,
          password,
          fullName,
          phone: phone || undefined,
        });
        if (res.success && res.data?.token) {
          setAuthData(res.data.token, res.data.user);
          setServerSuccess('Customer account successfully created!');
          onAuthSuccess?.(res.data.user);
        } else {
          setServerError(res.error?.message || 'Registration failed. Please check your details.');
        }
      } else if (selectedTab === 'ARTISAN' && authAction === 'register') {
        const primaryBio = enhancedBio || translatedBio || originalBio;
        const res = await api.registerArtisan({
          email,
          password,
          fullName,
          phone: phone || undefined,
          bio: primaryBio,
          originalBio: originalBio || undefined,
          originalLanguage: originalLanguage || undefined,
          translatedBio: translatedBio || undefined,
          enhancedBio: enhancedBio || undefined,
          region,
          state,
          languagesSpoken: ['English', 'Kannada', 'Hindi'],
        });
        if (res.success && res.data?.token) {
          setAuthData(res.data.token, res.data.user);
          setServerSuccess('Artisan account created! Welcome to KalaKrit.');
          onAuthSuccess?.(res.data.user);
        } else {
          setServerError(res.error?.message || 'Artisan registration failed.');
        }
      }
    } catch {
      setServerError('Unable to connect to authentication server. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setServerSuccess(null);
    setLoading(true);
    try {
      const emailToUse = email && email.includes('@') ? email : 'customer@kalakrit.in';
      const res = await api.googleLogin({
        email: emailToUse,
        fullName: fullName || 'Patron of Handicrafts',
      });
      if (res.success && res.data?.token) {
        setAuthData(res.data.token, res.data.user);
        setServerSuccess(`Signed in with Google as ${res.data.user.fullName}!`);
        onAuthSuccess?.(res.data.user);
      } else {
        setServerError(res.error?.message || 'Google authentication failed.');
      }
    } catch {
      setServerError('Unable to connect to Google authentication service.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role: AuthTab, userEmail: string) => {
    setSelectedTab(role);
    setAuthAction('signin');
    setEmail(userEmail);
    setPassword('1234');
    setServerError(null);
    setServerSuccess(null);
    setLoading(true);
    try {
      const res = await api.login({
        email: userEmail,
        password: '1234',
        expectedRole: role,
      });
      if (res.success && res.data?.token) {
        setAuthData(res.data.token, res.data.user);
        setServerSuccess(`Welcome back, ${res.data.user.fullName}!`);
        onAuthSuccess?.(res.data.user);
      } else {
        setServerError(res.error?.message || 'Quick login failed.');
      }
    } catch {
      setServerError('Authentication server error.');
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || externalLoading;

  return (
    <div className="relative overflow-hidden w-full max-w-md mx-auto bg-white rounded-craft border border-craft-border shadow-craft-md p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
      {/* Subtle Logo Icon Watermark */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none z-0"
        style={{
          backgroundImage: `url(${logoIcon})`,
          backgroundPosition: 'center 40%',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '240px auto',
          opacity: 0.06,
        }}
      />

      <div className="relative z-10">
        {/* Voice Assistant Banner for quick login assistance */}
      {selectedTab !== 'ADMIN' && (
        <div className="mb-5 p-3.5 rounded-craft bg-craft-gold-light border border-craft-gold/40 flex items-center justify-between gap-3 shadow-craft-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-800 flex-shrink-0" />
            <span className="text-xs font-medium text-craft-text">
              {t.auth.voiceHelpBanner}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenVoiceAssistant}
            className="p-1.5 rounded-full bg-craft-primary text-white hover:bg-craft-primary-hover transition-colors shadow-craft-sm focus-ring flex-shrink-0"
            title="Speak to Assistant"
            aria-label="Speak to Assistant"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Info */}
      <div className="text-center mb-5">
        {selectedTab === 'ADMIN' ? (
          <>
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-craft-secondary/15 flex items-center justify-center text-craft-secondary shadow-craft-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-craft-text">Admin Governance</h2>
            <p className="text-xs text-craft-text-muted mt-1">
              Sign in to KalaKrit trust, safety & platform governance
            </p>
          </>
        ) : selectedTab === 'ARTISAN' ? (
          <>
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-craft-primary/10 flex items-center justify-center text-craft-primary shadow-craft-sm">
              <Palette className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-craft-text">Artisan Guild</h2>
            <p className="text-xs text-craft-text-muted mt-1">
              {authAction === 'signin' ? 'Sign in to your artisan studio' : 'Join India’s generational artisan guild'}
            </p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-craft-primary/10 flex items-center justify-center text-craft-primary shadow-craft-sm">
              <UserCheck className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-craft-text">{t.auth.welcome}</h2>
            <p className="text-xs text-craft-text-muted mt-1">
              {authAction === 'signin' ? 'Sign in to discover authentic crafts' : 'Join as a patron of authentic handicrafts'}
            </p>
          </>
        )}
      </div>

      {/* Three Public Tabs: Customer | Artisan | Admin */}
      <div className="grid grid-cols-3 p-1 bg-craft-subtle rounded-craft border border-craft-border mb-5" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={selectedTab === 'CUSTOMER'}
          onClick={() => handleTabChange('CUSTOMER')}
          className={`py-2 text-xs font-semibold rounded-[6px] transition-all focus-ring ${
            selectedTab === 'CUSTOMER'
              ? 'bg-white text-craft-primary shadow-craft-sm'
              : 'text-craft-text-muted hover:text-craft-text'
          }`}
        >
          Customer
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={selectedTab === 'ARTISAN'}
          onClick={() => handleTabChange('ARTISAN')}
          className={`py-2 text-xs font-semibold rounded-[6px] transition-all focus-ring ${
            selectedTab === 'ARTISAN'
              ? 'bg-white text-craft-primary shadow-craft-sm'
              : 'text-craft-text-muted hover:text-craft-text'
          }`}
        >
          Artisan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={selectedTab === 'ADMIN'}
          onClick={() => handleTabChange('ADMIN')}
          className={`py-2 text-xs font-semibold rounded-[6px] transition-all focus-ring ${
            selectedTab === 'ADMIN'
              ? 'bg-white text-craft-secondary shadow-craft-sm'
              : 'text-craft-text-muted hover:text-craft-text'
          }`}
        >
          Admin
        </button>
      </div>

      {/* Action Subtabs: Customer and Artisan have Sign In vs Create Account. Admin has Sign In ONLY. */}
      {selectedTab !== 'ADMIN' ? (
        <div className="flex border-b border-craft-border mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setAuthAction('signin');
              setServerError(null);
            }}
            className={`pb-2 px-3 border-b-2 transition-colors focus-ring ${
              authAction === 'signin'
                ? 'border-craft-primary text-craft-primary'
                : 'border-transparent text-craft-text-muted hover:text-craft-text'
            }`}
          >
            {t.auth.signInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthAction('register');
              setServerError(null);
            }}
            className={`pb-2 px-3 border-b-2 transition-colors focus-ring ${
              authAction === 'register'
                ? 'border-craft-primary text-craft-primary'
                : 'border-transparent text-craft-text-muted hover:text-craft-text'
            }`}
          >
            {selectedTab === 'ARTISAN' ? t.auth.registerArtisanTab : t.auth.registerCustomerTab}
          </button>
        </div>
      ) : (
        <div className="mb-4 p-2.5 rounded-craft bg-craft-subtle border border-craft-border text-center text-xs font-medium text-craft-text-muted">
          <span>Admin Portal &bull; Sign in only (registration restricted)</span>
        </div>
      )}

      {/* Alerts */}
      {serverError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-craft bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{serverError}</span>
        </div>
      )}
      {serverSuccess && (
        <div className="mb-4 p-3 rounded-craft bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{serverSuccess}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {authAction === 'register' && selectedTab !== 'ADMIN' && (
          <Input
            label="Full Name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Rameshwaram Gowda"
            error={errors.fullName}
            required
          />
        )}

        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={selectedTab === 'ADMIN' ? 'admin@kalakrit.in' : 'ramesh@kalakrit.in'}
          error={errors.email}
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          error={errors.password}
          required
        />

        {authAction === 'register' && selectedTab !== 'ADMIN' && (
          <Input
            label="Phone Number (Optional)"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
        )}

        {/* Artisan Specific Details: Location & Voice/Text Bio */}
        {selectedTab === 'ARTISAN' && authAction === 'register' && (
          <div className="space-y-4 pt-2 border-t border-craft-border">
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-craft-secondary uppercase tracking-wider block">
                Artisan Location
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="artisan-state-select" className="block text-xs font-semibold text-craft-text mb-1">
                    Origin State / UT <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="artisan-state-select"
                    value={state}
                    onChange={(e) => {
                      const newState = e.target.value;
                      setState(newState);
                      const districts = getDistrictsForState(newState);
                      if (districts.length > 0) {
                        setRegion(districts[0]);
                      } else {
                        setRegion('');
                      }
                    }}
                    className={`w-full p-2.5 text-xs rounded-craft bg-white border ${
                      errors.state ? 'border-red-400' : 'border-craft-border'
                    } text-craft-text focus:outline-none focus:border-craft-primary focus-ring shadow-craft-sm`}
                  >
                    {INDIAN_STATES_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && <span className="text-[11px] text-red-600 block mt-0.5">{errors.state}</span>}
                </div>

                <div>
                  <label htmlFor="artisan-region-select" className="block text-xs font-semibold text-craft-text mb-1">
                    Region / District <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="artisan-region-select"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-craft bg-white border ${
                      errors.region ? 'border-red-400' : 'border-craft-border'
                    } text-craft-text focus:outline-none focus:border-craft-primary focus-ring shadow-craft-sm`}
                  >
                    {getDistrictsForState(state).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                  {errors.region && <span className="text-[11px] text-red-600 block mt-0.5">{errors.region}</span>}
                </div>
              </div>
            </div>

            <ArtisanBioInput
              currentLanguage={currentLanguage}
              originalBio={originalBio}
              onOriginalBioChange={setOriginalBio}
              originalLanguage={originalLanguage}
              onOriginalLanguageChange={setOriginalLanguage}
              translatedBio={translatedBio}
              onTranslatedBioChange={setTranslatedBio}
              enhancedBio={enhancedBio}
              onEnhancedBioChange={setEnhancedBio}
              error={errors.bio}
            />
          </div>
        )}

        <Button
          type="submit"
          variant={selectedTab === 'ADMIN' ? 'secondary' : 'primary'}
          className="w-full mt-3 shadow-craft-sm"
          isLoading={isBusy}
        >
          {selectedTab === 'ADMIN'
            ? 'Sign in as Administrator'
            : authAction === 'signin'
            ? `Sign in as ${selectedTab === 'ARTISAN' ? 'Artisan' : 'Customer'}`
            : selectedTab === 'ARTISAN'
            ? 'Complete Artisan Registration'
            : 'Register Customer Account'}
        </Button>

        {selectedTab !== 'ADMIN' && (
          <div className="space-y-3 pt-2">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-craft-border w-full" />
              <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-craft-text-muted font-medium absolute">
                or
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-craft border border-craft-border bg-white hover:bg-craft-subtle text-craft-text font-medium text-xs transition-colors shadow-craft-sm focus-ring disabled:opacity-50"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {/* Quick Demo Access Bar */}
        <div className="mt-4 pt-3 border-t border-craft-border">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-craft-secondary uppercase tracking-wider">
              Quick Demo Logins
            </span>
            <span className="text-[10px] text-craft-text-muted">Password: 1234</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('CUSTOMER', 'customer@kalakrit.in')}
              disabled={isBusy}
              className="py-1.5 px-1 rounded-craft border border-craft-border bg-craft-subtle hover:bg-craft-primary/10 hover:border-craft-primary/30 text-craft-text text-[11px] font-medium transition-colors text-center"
            >
              🛍️ Customer
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('ARTISAN', 'artisan@kalakrit.in')}
              disabled={isBusy}
              className="py-1.5 px-1 rounded-craft border border-craft-border bg-craft-subtle hover:bg-craft-primary/10 hover:border-craft-primary/30 text-craft-text text-[11px] font-medium transition-colors text-center"
            >
              🎨 Artisan
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('ADMIN', 'admin@kalakrit.in')}
              disabled={isBusy}
              className="py-1.5 px-1 rounded-craft border border-craft-border bg-craft-subtle hover:bg-craft-secondary/15 hover:border-craft-secondary/30 text-craft-text text-[11px] font-medium transition-colors text-center"
            >
              🛡️ Admin
            </button>
          </div>
        </div>
      </form>

      {/* Bottom Switcher */}
      {selectedTab !== 'ADMIN' && (
        <div className="mt-5 pt-4 border-t border-craft-border text-center text-xs text-craft-text-muted space-y-2">
          {authAction === 'signin' ? (
            <div>
              <span>New to KalaKrit? </span>
              <button
                type="button"
                onClick={() => {
                  setAuthAction('register');
                  setServerError(null);
                }}
                className="font-semibold text-craft-primary hover:underline focus-ring rounded"
              >
                Create an account
              </button>
            </div>
          ) : (
            <div>
              <span>Already have an account? </span>
              <button
                type="button"
                onClick={() => {
                  setAuthAction('signin');
                  setServerError(null);
                }}
                className="font-semibold text-craft-primary hover:underline focus-ring rounded"
              >
                Sign in here
              </button>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
