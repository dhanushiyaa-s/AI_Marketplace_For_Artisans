import { useState } from 'react';
import { Mic, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Input } from './Input';
import { Button } from './Button';
import { api, setAuthData } from '../../services/api';
import type { User } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

export interface LoginFormProps {
  onSubmit?: (data: { email: string; password: string; role: 'CUSTOMER' | 'ARTISAN' }) => void;
  onOpenVoiceAssistant?: () => void;
  isLoading?: boolean;
  onAuthSuccess?: (user: User) => void;
  initialMode?: 'login' | 'register_customer' | 'register_artisan';
  currentLanguage?: AppLanguage;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  onOpenVoiceAssistant,
  isLoading: externalLoading = false,
  onAuthSuccess,
  initialMode = 'login',
  currentLanguage = 'en',
}) => {
  const [mode, setMode] = useState<'login' | 'register_customer' | 'register_artisan'>(initialMode);
  const [role, setRole] = useState<'CUSTOMER' | 'ARTISAN'>(
    initialMode === 'register_artisan' ? 'ARTISAN' : 'CUSTOMER'
  );

  const t = translations[currentLanguage] || translations.en;

  // Common Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Artisan Specific Fields
  const [craftTitle, setCraftTitle] = useState('');
  const [bio, setBio] = useState('');
  const [region, setRegion] = useState('Channapatna');
  const [state, setState] = useState('Karnataka');

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);

  const handleRoleToggle = (newRole: 'CUSTOMER' | 'ARTISAN') => {
    setRole(newRole);
    if (mode === 'register_customer' && newRole === 'ARTISAN') {
      setMode('register_artisan');
    } else if (mode === 'register_artisan' && newRole === 'CUSTOMER') {
      setMode('register_customer');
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
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    if (mode !== 'login') {
      if (!fullName || fullName.trim().length < 2) {
        errs.fullName = 'Full name is required (min 2 characters)';
      }
    }

    if (mode === 'register_artisan') {
      if (!craftTitle || craftTitle.trim().length < 2) {
        errs.craftTitle = 'Craft title is required (e.g. Master Woodcarver)';
      }
      if (!bio || bio.trim().length < 10) {
        errs.bio = 'Artisan bio must be at least 10 characters';
      }
      if (!region || region.trim().length < 2) {
        errs.region = 'Region/district is required';
      }
      if (!state || state.trim().length < 2) {
        errs.state = 'State is required';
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

    // For backward-compatibility with tests
    onSubmit?.({ email, password, role });

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        if (res.success && res.data?.token) {
          setAuthData(res.data.token, res.data.user);
          setServerSuccess(`Welcome back, ${res.data.user.fullName}!`);
          onAuthSuccess?.(res.data.user);
        } else {
          setServerError(res.error?.message || 'Invalid email or password.');
        }
      } else if (mode === 'register_customer') {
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
      } else if (mode === 'register_artisan') {
        const res = await api.registerArtisan({
          email,
          password,
          fullName,
          phone: phone || undefined,
          craftTitle,
          bio,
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

  const isBusy = loading || externalLoading;

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-craft border border-craft-border shadow-craft-md p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
      {/* Voice Assistant Banner for quick login assistance */}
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

      <div className="text-center mb-5">
        <h2 className="font-serif text-2xl font-bold text-craft-text">{t.auth.welcome}</h2>
        <p className="text-xs text-craft-text-muted mt-1">
          {mode === 'login'
            ? 'Access your artisan portal or customer account'
            : mode === 'register_artisan'
            ? 'Join India’s generational artisan guild'
            : 'Join as a patron of authentic handicrafts'}
        </p>
      </div>

      {/* Role / Mode Switcher */}
      <div className="grid grid-cols-2 p-1 bg-craft-subtle rounded-craft border border-craft-border mb-5">
        <button
          type="button"
          onClick={() => handleRoleToggle('CUSTOMER')}
          className={`py-2 text-xs font-semibold rounded-[6px] transition-all focus-ring ${
            role === 'CUSTOMER'
              ? 'bg-white text-craft-primary shadow-craft-sm'
              : 'text-craft-text-muted hover:text-craft-text'
          }`}
        >
          {t.auth.customerRole}
        </button>
        <button
          type="button"
          onClick={() => handleRoleToggle('ARTISAN')}
          className={`py-2 text-xs font-semibold rounded-[6px] transition-all focus-ring ${
            role === 'ARTISAN'
              ? 'bg-white text-craft-primary shadow-craft-sm'
              : 'text-craft-text-muted hover:text-craft-text'
          }`}
        >
          {t.auth.artisanRole}
        </button>
      </div>

      {/* Action Tabs: Sign In vs Create Account */}
      <div className="flex border-b border-craft-border mb-5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setServerError(null);
          }}
          className={`pb-2 px-3 border-b-2 transition-colors focus-ring ${
            mode === 'login'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          {t.auth.signInTab}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(role === 'ARTISAN' ? 'register_artisan' : 'register_customer');
            setServerError(null);
          }}
          className={`pb-2 px-3 border-b-2 transition-colors focus-ring ${
            mode !== 'login'
              ? 'border-craft-primary text-craft-primary'
              : 'border-transparent text-craft-text-muted hover:text-craft-text'
          }`}
        >
          {role === 'ARTISAN' ? t.auth.registerArtisanTab : t.auth.registerCustomerTab}
        </button>
      </div>

      {/* Alerts */}
      {serverError && (
        <div className="mb-4 p-3 rounded-craft bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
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
        {mode !== 'login' && (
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
          placeholder="ramesh@kalakrit.in"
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

        {mode !== 'login' && (
          <Input
            label="Phone Number (Optional)"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
        )}

        {/* Artisan Specific Details */}
        {mode === 'register_artisan' && (
          <div className="space-y-3 pt-2 border-t border-craft-border">
            <span className="text-[11px] font-bold text-craft-secondary uppercase tracking-wider block">
              Heritage Craft Guild Details
            </span>

            <Input
              label="Craft Title / Specialization"
              type="text"
              value={craftTitle}
              onChange={(e) => setCraftTitle(e.target.value)}
              placeholder="e.g. Master Channapatna Lacquerware Artisan"
              error={errors.craftTitle}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider mb-1">
                Artisan Bio / Lineage
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Describe your craft tradition, generational heritage, and techniques (min 10 characters)..."
                rows={2}
                className="w-full p-2.5 text-xs rounded-craft bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
                required
              />
              {errors.bio && <span className="text-[11px] text-red-600">{errors.bio}</span>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Region / Town"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Channapatna"
                error={errors.region}
                required
              />
              <Input
                label="Origin State"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Karnataka"
                error={errors.state}
                required
              />
            </div>
          </div>
        )}

        <Button type="submit" variant="primary" className="w-full mt-3 shadow-craft-sm" isLoading={isBusy}>
          {mode === 'login'
            ? `Login as ${role === 'ARTISAN' ? 'Artisan' : 'Customer'}`
            : mode === 'register_artisan'
            ? 'Complete Artisan Registration'
            : 'Register Customer Account'}
        </Button>
      </form>

      <div className="mt-5 pt-4 border-t border-craft-border text-center text-xs text-craft-text-muted">
        {mode === 'login' ? (
          <div>
            <span>New to KalaKrit? </span>
            <button
              type="button"
              onClick={() => {
                setMode(role === 'ARTISAN' ? 'register_artisan' : 'register_customer');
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
                setMode('login');
                setServerError(null);
              }}
              className="font-semibold text-craft-primary hover:underline focus-ring rounded"
            >
              Sign in here
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
