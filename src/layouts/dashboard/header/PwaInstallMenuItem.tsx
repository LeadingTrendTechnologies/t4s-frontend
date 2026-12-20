import { MenuItem } from '@mui/material';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import useAuth from 'src/hooks/useAuth';
import { isStandaloneDisplay } from 'src/utils/pwaDisplay';
import {
  getDeferredInstallPrompt,
  promptPwaInstall,
  subscribePwaInstall,
} from 'src/utils/pwaInstall';

type Props = {
  onDone: () => void;
  onShowInstructions: () => void;
};

export default function PwaInstallMenuItem({ onDone, onShowInstructions }: Props) {
  const { t } = useTranslation(['common']);
  const { isAuthenticated } = useAuth();
  const canInstall = useSyncExternalStore(
    subscribePwaInstall,
    () => getDeferredInstallPrompt() != null,
    () => false
  );

  if (!isAuthenticated || isStandaloneDisplay()) {
    return null;
  }

  const handleClick = () => {
    if (canInstall) {
      void promptPwaInstall().finally(onDone);
      return;
    }

    onDone();
    onShowInstructions();
  };

  return <MenuItem onClick={handleClick}>{t('common:pwa.install')}</MenuItem>;
}
