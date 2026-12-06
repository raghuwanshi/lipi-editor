import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { registerPlugin } from '../app/core';
import { ENCRYPTER_PLUGIN } from './encrypter/encrypter.plugin';
import { TEXT_TRANSFORMER_PLUGIN } from './text-transformer/text-transformer.plugin';

export function provideEnabledPlugins(): EnvironmentProviders {
  return makeEnvironmentProviders([
    registerPlugin(ENCRYPTER_PLUGIN),
    registerPlugin(TEXT_TRANSFORMER_PLUGIN),
  ]);
}
