import { CATEGORIES, wantedLabel } from '@/lib/config';
import { liffUrl } from './line';
import { formatDistance, Recipient } from './points';

export function notifyText(category: keyof typeof CATEGORIES, address: string, r: Recipient, callId: string, wanted = 2) {
  return `【助太刀】近くでヘルプコール\n種別：${CATEGORIES[category]}\n場所：${address}付近\n希望人数：${wantedLabel(wanted)}\nあなたの${r.label}から${formatDistance(r.distanceM)}\n\n▼チャットを開く\n${liffUrl(`/call/${callId}`)}`;
}
