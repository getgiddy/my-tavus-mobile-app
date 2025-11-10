import { useCallback } from 'react';
import { useDailyContext } from '../components/cvi-provider';
import Daily from '@daily-co/react-native-daily-js';

export const useCVICall = (): {
  joinCall: (props: { url: string }) => Promise<void>;
  leaveCall: () => Promise<void>;
} => {
  const { callObject, setCallObject } = useDailyContext();

  const joinCall = useCallback(
    async ({ url }: { url: string }) => {
      if (callObject) {
        await callObject.destroy();
      }

      const newCallObject = Daily.createCallObject();
      setCallObject(newCallObject);

      await newCallObject.join({
        url: url,
      });
    },
    [callObject, setCallObject]
  );

  const leaveCall = useCallback(async () => {
    if (callObject) {
      await callObject.leave();
      await callObject.destroy();
      setCallObject(null);
    }
  }, [callObject, setCallObject]);

  return { joinCall, leaveCall };
};
