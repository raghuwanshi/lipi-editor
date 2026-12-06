import { AppPlugin } from '../../app/core';
import { EncrypterDialogComponent } from './encrypter-dialog.component';

export const ENCRYPTER_PLUGIN: AppPlugin = {
  id: 'encrypter',
  menuLabel: 'Encrypt Text...',
  menuGroup: 'Tools',
  icon: '🔒',
  dialogComponent: EncrypterDialogComponent,
  dialogOptions: {
    backdrop: false,
    draggable: true,
  },
};
