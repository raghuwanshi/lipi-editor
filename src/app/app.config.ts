import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideEnabledPlugins } from '../plugins/enabled-plugins';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideEnabledPlugins(),
  ],
};
