/**
 * Guards the store-facing config. `npx expo install` can add config plugins with their own defaults
 * (expo-audio once asked for the microphone and background audio), so these are pinned down here.
 */
import appJson from '../../app.json';
import easJson from '../../eas.json';
import { colors } from '@tictacthree/core';

const { expo } = appJson;
const pluginOptions = (name: string) =>
  (expo.plugins.find((p) => Array.isArray(p) && p[0] === name) as [string, Record<string, unknown>] | undefined)?.[1];

describe('app config', () => {
  it('uses the same permanent store ID on iOS and Android', () => {
    expect(expo.ios.bundleIdentifier).toBe('com.greg.activelink.TicTacThree');
    expect(expo.android.package).toBe(expo.ios.bundleIdentifier);
  });

  it('is named Tic Tac Three, portrait, with the tictacthree:// link scheme', () => {
    expect(expo.name).toBe('Tic Tac Three');
    expect(expo.orientation).toBe('portrait');
    expect(expo.scheme).toBe('tictacthree');
  });

  it('never asks for the microphone or background audio', () => {
    expect(pluginOptions('expo-audio')).toEqual({
      microphonePermission: false,
      recordAudioAndroid: false,
      enableBackgroundPlayback: false,
    });
  });

  it("blocks Expo's default shared-storage permissions on Android", () => {
    expect(expo.android.blockedPermissions).toEqual(
      expect.arrayContaining(['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'])
    );
  });

  it('skips the export-compliance question (standard HTTPS only)', () => {
    expect(expo.ios.config.usesNonExemptEncryption).toBe(false);
  });

  it('shows the splash on the design ground colour', () => {
    expect(pluginOptions('expo-splash-screen')).toMatchObject({ backgroundColor: colors.ground });
    expect(expo.android.adaptiveIcon.backgroundColor).toBe(colors.ground);
  });

  it('builds internal previews and auto-numbered production builds with EAS', () => {
    expect(easJson.build.preview.distribution).toBe('internal');
    expect(easJson.build.production.autoIncrement).toBe(true);
    expect(easJson.cli.appVersionSource).toBe('remote');
  });
});
