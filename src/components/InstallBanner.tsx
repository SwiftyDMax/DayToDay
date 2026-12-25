import { useState } from 'react';
import { Share, X } from 'lucide-react';
import { dismissInstallBanner, isInstallBannerDismissed } from '../store/storage';

function shouldShowIosInstallHint(): boolean {
  if (typeof window === 'undefined' || isInstallBannerDismissed()) return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return isIos && !isStandalone;
}

export function InstallBanner() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowIosInstallHint());

  if (!visible) return null;

  const handleClose = () => {
    dismissInstallBanner();
    setVisible(false);
  };

  return (
    <div className="ios-card flex items-center gap-3 px-3.5 py-3">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: 'var(--meal-soft)', color: 'var(--meal-dot)' }}
      >
        <Share size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold">גישה מהירה מהאייפון</p>
        <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          לחצי על שיתוף ב-Safari ← &quot;הוספה למסך הבית&quot;
        </p>
      </div>
      <button
        type="button"
        onClick={handleClose}
        aria-label="סגור הודעה"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
