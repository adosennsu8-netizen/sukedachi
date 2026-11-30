'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getPosition } from '@/lib/firebaseClient';
import { isFriend } from '@/lib/liffFriend';
import { APP_NAME, CATCHPHRASE, RADIUS_OPTIONS_KM, DEFAULT_RADIUS_KM } from '@/lib/config';
import { useAuth } from '../AuthProvider';

/** 初めて開いた人向けの3画面の案内 */
export default function Welcome() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [friend, setFriend] = useState<boolean | null>(null);
  const friendUrl = process.env.NEXT_PUBLIC_LINE_ADD_FRIEND_URL;
  const registered = !!(user?.bases?.home || user?.bases?.work);

  useEffect(() => {
    if (step === 3) isFriend().then(setFriend);
  }, [step]);

  async function registerHome() {
    setBusy(true);
    setError(null);
    try {
      await api('/api/profile', { base: 'home', ...(await getPosition()) });
      await api('/api/profile', { radiusKm });
      setStep(3);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    await api('/api/profile', { onboarded: true }).catch(() => {});
    router.replace('/');
  }

  return (
    <div className="welcome">
      <div className="dots" aria-label={`${step} / 3`}>
        {[1, 2, 3].map((n) => <span key={n} className={n <= step ? 'on' : ''} />)}
      </div>

      {step === 1 && (
        <section className="stack">
          <header className="brand">
            <h1>{APP_NAME}</h1>
            <p>{CATCHPHRASE}</p>
          </header>
          <div className="scene" aria-hidden="true">
            <div className="ring r3" /><div className="ring r2" /><div className="ring r1" />
            <div className="me">助けて</div>
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className={`mate m${i}`} />)}
          </div>
          <p className="lead">困った時、ボタンを押すと<br />近くの仲間にLINEで知らせが届き、<br />駆けつけてくれます。</p>
          <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
            あなたも近くで困っている人がいたら、駆けつける側になれます。
          </p>
          <button className="btn red" onClick={() => setStep(2)}>はじめる</button>
        </section>
      )}

      {step === 2 && (
        <section className="stack">
          <h2 className="wtitle">駆けつける仲間になる</h2>
          <p className="muted" style={{ margin: 0 }}>
            自宅を登録すると、近くでヘルプが出たときにLINEで通知が届きます。住所は他の人には表示されません。
          </p>
          <div className="card">
            <h2>どこまでなら駆けつける？</h2>
            <div className="choices" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
              {RADIUS_OPTIONS_KM.map((r) => (
                <button key={r} className={`choice ${radiusKm === r ? 'on' : ''}`} onClick={() => setRadiusKm(r)}>{r}km</button>
              ))}
            </div>
          </div>
          <button className="btn red" style={{ padding: 18 }} disabled={busy} onClick={registerHome}>
            {busy ? '登録中…' : '今いる場所を自宅として登録'}
          </button>
          <p className="muted" style={{ margin: 0, textAlign: 'center' }}>職場の登録や番地の入力は、あとで「設定」からできます。</p>
          {error && <p className="err">{error}</p>}
          <button className="link" onClick={() => setStep(3)}>{registered ? '登録済みなので次へ' : 'あとで登録する'}</button>
        </section>
      )}

      {step === 3 && (
        <section className="stack">
          <h2 className="wtitle">LINE通知を受け取る</h2>
          {friend === true ? (
            <div className="card" style={{ textAlign: 'center' }}>
              <p className="ok" style={{ margin: 0 }}>友だち追加済みです。準備完了！</p>
            </div>
          ) : (
            <>
              <p className="muted" style={{ margin: 0 }}>
                通知は{APP_NAME}の公式アカウントから届きます。友だち追加をしないと、近くのヘルプが届きません。
              </p>
              {friendUrl && <a className="btn green" style={{ padding: 18 }} href={friendUrl}>友だち追加する</a>}
              <button className="btn" onClick={() => isFriend().then(setFriend)}>追加したので確認する</button>
              {friend === false && <p className="err" style={{ margin: 0 }}>まだ友だち追加が確認できません</p>}
            </>
          )}
          <button className="btn red" onClick={finish}>{APP_NAME}をはじめる</button>
        </section>
      )}
    </div>
  );
}
