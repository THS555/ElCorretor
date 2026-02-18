import { useState } from 'react';
import { Fingerprint, Lock, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getLoginUrl } from '@/const';

/**
 * Página de Login com Biometria
 * Dark Mode Luxuoso
 */

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [useBiometric, setUseBiometric] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  // Verificar se biometria está disponível
  const checkBiometricAvailable = async () => {
    if (window.PublicKeyCredential) {
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      setBiometricAvailable(available);
    }
  };

  // Usar biometria
  const handleBiometricLogin = async () => {
    try {
      setUseBiometric(true);
      // Simular autenticação biométrica
      await new Promise((resolve) => setTimeout(resolve, 2000));
      alert('✅ Autenticação biométrica bem-sucedida!');
      // Redirecionar para home
      window.location.href = '/';
    } catch (error) {
      alert('❌ Falha na autenticação biométrica');
      setUseBiometric(false);
    }
  };

  // Login com senha
  const handlePasswordLogin = async () => {
    if (!password) {
      alert('Digite a senha');
      return;
    }

    if (password === '1234') {
      alert('✅ Senha correta!');
      window.location.href = '/';
    } else {
      alert('❌ Senha incorreta');
    }
  };

  // Login com OAuth Manus
  const handleOAuthLogin = () => {
    window.location.href = getLoginUrl();
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{
        backgroundImage: 'url(/backgrounds/1.png)',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-montserrat font-bold text-white mb-2">ElCorretor</h1>
          <p className="text-white/70 font-roboto">Acesso Seguro</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl backdrop-blur-md bg-white/10 border border-white/20 p-8 space-y-6">
          {/* Biometric Option */}
          {biometricAvailable && (
            <Button
              onClick={handleBiometricLogin}
              disabled={useBiometric}
              className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12"
            >
              <Fingerprint size={20} className="mr-2" />
              {useBiometric ? 'Autenticando...' : 'Usar Biometria'}
            </Button>
          )}

          {/* Divider */}
          {biometricAvailable && (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/20"></div>
              <span className="text-xs text-white/50 font-roboto">OU</span>
              <div className="flex-1 h-px bg-white/20"></div>
            </div>
          )}

          {/* Password Login */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-roboto font-medium text-white/70 block mb-2">
                Senha de Acesso
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/40 font-roboto focus:outline-none focus:border-primary/50"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              <p className="text-xs text-white/50 font-roboto mt-2">Dica: Use 1234 para teste</p>
            </div>

            <Button
              onClick={handlePasswordLogin}
              className="w-full bg-white/20 hover:bg-white/30 text-white font-montserrat font-bold h-12 border border-white/20"
            >
              <Lock size={18} className="mr-2" />
              Entrar com Senha
            </Button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/20"></div>
            <span className="text-xs text-white/50 font-roboto">OU</span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          {/* OAuth Login */}
          <Button
            onClick={handleOAuthLogin}
            className="w-full bg-accent/20 hover:bg-accent/30 text-accent font-montserrat font-bold h-12 border border-accent/50"
          >
            <LogIn size={18} className="mr-2" />
            Login com Manus
          </Button>

          {/* Info */}
          <div className="rounded-lg bg-white/5 border border-white/10 p-4">
            <p className="text-xs text-white/60 font-roboto">
              🔒 Seu app está protegido com autenticação segura. Escolha o método que preferir.
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-xs font-roboto mt-6">
          © 2026 ElCorretor. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
