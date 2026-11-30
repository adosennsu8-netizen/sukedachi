import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * リッチメニュー（左：助けて / 右：アプリを開く）をLINEに登録し、全員のデフォルトに設定する。
 * Messaging APIで設定したデフォルトは、管理画面で作ったリッチメニューより優先される。
 * 中身は固定なので誰が呼んでも結果は同じ（既に設定済みなら何もしない）。?force=1 で作り直し。
 */
const NAME = 'sukedachi-v2';
const API = 'https://api.line.me/v2/bot';

export async function GET(req: Request) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const liffId = process.env.NEXT_PUBLIC_LIFF_ID;
  if (!token || !liffId) return NextResponse.json({ error: 'LINEの環境変数が未設定です' }, { status: 500 });
  const auth = { Authorization: `Bearer ${token}` };
  const url = new URL(req.url);
  const force = url.searchParams.get('force') === '1';

  // 既に同じメニューがデフォルトなら終了
  const cur = await fetch(`${API}/user/all/richmenu`, { headers: auth });
  if (cur.ok) {
    const { richMenuId } = await cur.json();
    const detail = await fetch(`${API}/richmenu/${richMenuId}`, { headers: auth });
    if (detail.ok && (await detail.json()).name === NAME && !force) {
      return NextResponse.json({ ok: true, message: 'すでに設定済みです' });
    }
  }

  // メニューを作成
  const liff = `https://liff.line.me/${liffId}`;
  const created = await fetch(`${API}/richmenu`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      size: { width: 2500, height: 843 },
      selected: true,
      name: NAME,
      chatBarText: '助けて',
      areas: [
        { bounds: { x: 0, y: 0, width: 1250, height: 843 }, action: { type: 'uri', label: '助けて', uri: `${liff}/help` } },
        { bounds: { x: 1250, y: 0, width: 1250, height: 843 }, action: { type: 'uri', label: 'アプリを開く', uri: liff } },
      ],
    }),
  });
  if (!created.ok) return NextResponse.json({ error: 'メニュー作成に失敗', detail: await created.text() }, { status: 502 });
  const { richMenuId } = await created.json();

  // 画像を登録（public/richmenu.png）
  const img = await fetch(`${url.origin}/richmenu.png`);
  const up = await fetch(`https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'image/png' },
    body: Buffer.from(await img.arrayBuffer()),
  });
  if (!up.ok) return NextResponse.json({ error: '画像の登録に失敗', detail: await up.text() }, { status: 502 });

  // 全員のデフォルトに設定
  const set = await fetch(`${API}/user/all/richmenu/${richMenuId}`, { method: 'POST', headers: auth });
  if (!set.ok) return NextResponse.json({ error: 'デフォルト設定に失敗', detail: await set.text() }, { status: 502 });

  return NextResponse.json({ ok: true, message: 'リッチメニューを設定しました。LINEのトーク画面を開き直してください' });
}
