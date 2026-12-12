import React, { useState } from 'react';
import { X, Download, Tv, Smartphone, Check, Copy } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ResilientImage } from './AnimalBabyGallery';

interface APKGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const CAPACITOR_CONFIG = `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mcakdag.okulum',
  appName: 'Minik Ceylan',
  webDir: 'dist',
  android: {
    allowMixedContent: false
  }
};

export default config;`;

const LEANBACK_SNIPPET = `<!-- AndroidManifest.xml (Android TV Leanback Desteği) -->
<uses-feature android:name="android.software.leanback" android:required="false" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />
<intent-filter>
  <action android:name="android.intent.action.MAIN" />
  <category android:name="android.intent.category.LAUNCHER" />
  <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
</intent-filter>`;

export const APKGuideModal: React.FC<APKGuideModalProps> = ({ open, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${CAPACITOR_CONFIG}\n\n${LEANBACK_SNIPPET}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 animate-pop-in">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-sky-200 shadow-sm shrink-0 bg-sky-400">
              <ResilientImage
                src="/src/assets/images/okulum_app_logo_1797066034032.jpg"
                alt="Minik Ceylan Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 id="apk-modal-title" className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                Android TV & Mobil Kurulum Merkezi
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Düşük RAM dostu çevrimdışı uygulama kurulumu ve APK paketleme
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="tv-focusable w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Direct PWA Install */}
        <div className="mt-5 p-4 rounded-2xl bg-blue-50 border border-blue-200">
          <div className="flex items-center gap-2.5 text-blue-900 font-display font-bold text-base">
            <Smartphone className="w-5 h-5 text-blue-600 shrink-0" />
            <span>1. Tek Tıkla Cihaza Kur (WebAPK / Çevrimdışı)</span>
          </div>
          <p className="mt-1.5 text-sm text-blue-800">
            Android telefon, tablet ve tarayıcılı Android TV’lerde ek indirme gerektirmeden tam ekran uygulama olarak kurulur ve internetsiz çalışır.
          </p>

          <div className="mt-3">
            {isInstalled ? (
              <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
                <Check className="w-4 h-4" />
                Uygulama bu cihaza zaten kurulu
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={install}
                className="tv-focusable inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                Şimdi Ana Ekrana Kur
              </button>
            ) : isIOS ? (
              <p className="text-xs font-medium text-blue-900">
                iPhone / iPad için Safari’de Paylaş simgesine dokunup “Ana Ekrana Ekle” seçeneğini seçin.
              </p>
            ) : (
              <p className="text-xs font-medium text-blue-900">
                Chrome / Edge adres çubuğundaki “Uygulamayı Yükle” simgesine veya tarayıcı menüsünden “Ana ekrana ekle” seçeneğine dokunun.
              </p>
            )}
          </div>
        </div>

        {/* Android TV Remote Tips */}
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2.5 text-slate-900 font-display font-bold text-base">
            <Tv className="w-5 h-5 text-amber-600 shrink-0" />
            <span>2. Android TV Kumanda (D-Pad) Kullanımı</span>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            TV kumandanızın Yukarı / Aşağı / Sağ / Sol yön tuşlarıyla sorular ve şıklar arasında gezinebilir, Orta (OK) tuşuyla cevaplayıp Geri tuşuyla ana menüye dönebilirsiniz.
          </p>
        </div>

        {/* APK Packaging Export */}
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-sm text-slate-900">
              3. Android APK &amp; GitHub Actions Derleme (v1.2.0)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="tv-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[36px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            Proje kökünde <code>capacitor.config.json</code> ve otomatik APK derleme iş akışı <code>.github/workflows/android-apk.yml</code> (Sürüm 1.2.0) hazırdır.
          </p>
          <pre className="mt-2.5 p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
            {CAPACITOR_CONFIG}
          </pre>
        </div>
      </div>
    </div>
  );
};
