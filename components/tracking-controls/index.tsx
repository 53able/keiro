import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import type { TrackingStatus } from '@/services/tracking/types';

type TrackingControlsProps = Readonly<{
  status: TrackingStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  isBusy?: boolean;
}>;

/** 記録開始 / 一時停止 / 再開 / 終了ボタン */
export const TrackingControls = ({
  status,
  onStart,
  onPause,
  onResume,
  onStop,
  isBusy = false,
}: TrackingControlsProps) => {
  if (status === 'idle') {
    return (
      <Button size="lg" onPress={onStart} isDisabled={isBusy}>
        <ButtonText>記録開始</ButtonText>
      </Button>
    );
  }

  return (
    <Box className="w-full flex-row gap-3">
      {status === 'recording' ? (
        <Button variant="outline" className="flex-1" onPress={onPause} isDisabled={isBusy}>
          <ButtonText>一時停止</ButtonText>
        </Button>
      ) : (
        <Button variant="outline" className="flex-1" onPress={onResume} isDisabled={isBusy}>
          <ButtonText>再開</ButtonText>
        </Button>
      )}
      <Button action="negative" className="flex-1" onPress={onStop} isDisabled={isBusy}>
        <ButtonText>終了</ButtonText>
      </Button>
    </Box>
  );
};
