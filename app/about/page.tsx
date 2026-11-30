import Link from 'next/link';
import { APP_NAME, CATCHPHRASE, CATEGORIES, RESPONDER_RULES } from '@/lib/config';

export const metadata = { title: `${APP_NAME}とは｜${CATCHPHRASE}` };

export default function About() {
  return (
    <article className="doc">
      <header className="brand">
        <h1 style={{ fontSize: 40 }}>{APP_NAME}</h1>
        <p>{CATCHPHRASE}</p>
      </header>

      <p style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }}>
        困った時、近くの仲間が駆けつける。
      </p>
      <p>
        {APP_NAME}は、路上や駅、お店などで見知らぬ相手から迷惑行為を受けている人のもとへ、近くにいる利用者が駆けつけるためのアプリです。
        ひとりで立ち向かうのではなく、人が集まることで相手の行為を抑止します。
      </p>

      <h2>助けを求めるとき</h2>
      <ol className="steps">
        <li>LINEの公式アカウント「{APP_NAME}」のメニューから「助けて」を開く</li>
        <li>状況（公共の場所か・相手は知らない人か）を確認し、何が起きているかと、来てほしい人数を選ぶ</li>
        <li>ボタンを2秒長押しすると、近くの利用者にLINEで通知が届き、あなた専用のチャットができます</li>
        <li>移動したら「現在地を送信」。到着した人の「助太刀証」の照合番号があなたの画面と同じか確認します</li>
        <li>問題が解決したら「解決ボタン」を押して終了です</li>
      </ol>
      <p className="muted">対象：{Object.values(CATEGORIES).join('／')}。家族・恋人・知人とのトラブルは対象外です。</p>

      <h2>駆けつけるとき</h2>
      <ol className="steps">
        <li>自宅・職場を登録し、「どこまでなら駆けつける？」の距離を選んでおく</li>
        <li>近くでヘルプが出るとLINEに通知が届きます。リンクを開くとそのヘルプのチャットに入れます</li>
        <li>行ける場合は「助けに行く」、現場に着いたら「到着した」を押し、表示される「助太刀証」を相手に見せます</li>
      </ol>
      <p style={{ fontWeight: 700, margin: '12px 0 4px' }}>駆けつける人のルール</p>
      <ul>{RESPONDER_RULES.map((r) => <li key={r}>{r}</li>)}</ul>

      <h2>大切なこと</h2>
      <ul>
        <li>{APP_NAME}は警察の代わりではありません。身の危険があるときは、まず110番してください。</li>
        <li>駆けつけた人は相手と争わず、そばにいて人数で守ることが役目です。</li>
        <li>虚偽やいたずらのヘルプは、アカウント停止の対象です。</li>
      </ul>

      <div className="stack" style={{ marginTop: 24 }}>
        <Link href="/" className="btn red">はじめる</Link>
        <Link href="/stats" className="btn">都道府県別ヘルプ数を見る</Link>
      </div>
      <nav className="footer-links">
        <Link href="/terms">利用規約</Link>
        <Link href="/privacy">プライバシーポリシー</Link>
      </nav>
    </article>
  );
}
