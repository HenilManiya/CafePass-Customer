import { useEffect, useRef } from 'react';
import { Alert, AppState, type AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

const CHECK_COOLDOWN_MS = 5 * 60 * 1000;

/**
 * Checks for EAS OTA updates on launch and when returning to the foreground,
 * downloads them in the background, and prompts the user to restart when ready.
 */
export function useAppUpdates() {
  const isCheckingRef = useRef(false);
  const lastCheckRef = useRef(0);
  const promptedRef = useRef(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    async function checkAndFetchUpdate() {
      const now = Date.now();
      if (isCheckingRef.current || promptedRef.current) return;
      if (now - lastCheckRef.current < CHECK_COOLDOWN_MS) return;

      isCheckingRef.current = true;
      lastCheckRef.current = now;

      try {
        const checkResult = await Updates.checkForUpdateAsync();
        if (!checkResult.isAvailable) return;

        const fetchResult = await Updates.fetchUpdateAsync();
        if (!fetchResult.isNew) return;

        promptedRef.current = true;
        Alert.alert(
          'Update Ready',
          'A new version of CafePass has been downloaded. Restart now to apply the update.',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Restart Now',
              onPress: () => {
                Updates.reloadAsync().catch(() => {});
              },
            },
          ]
        );
      } catch {
        // Ignore network/update check errors so offline usage is unaffected.
      } finally {
        isCheckingRef.current = false;
      }
    }

    checkAndFetchUpdate();

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        checkAndFetchUpdate();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}

