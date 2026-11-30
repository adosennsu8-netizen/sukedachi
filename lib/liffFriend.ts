'use client';

/** 公式アカウントを友だち追加しているか（判定できなければ null） */
export async function isFriend(): Promise<boolean | null> {
  try {
    const liff = (await import('@line/liff')).default;
    if (!liff.isLoggedIn()) return null;
    const { friendFlag } = await liff.getFriendship();
    return friendFlag;
  } catch {
    return null;
  }
}
