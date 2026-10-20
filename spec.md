# タスク管理Webアプリ 要件定義書

| 項目 | 内容 |
|---|---|
| 文書名 | タスク管理Webアプリ 要件定義書 |
| 版数 | 第1.0版（ドラフト） |
| 作成日 | 2026/10/08 |
| 作成者 | 小川 敦大 |
| 関連文書 | 02_設計書.md |

---

## 1. はじめに

### 1.1 本書の目的
本書は、個人とチームのタスクを一元管理するWebアプリケーション（以下「本システム」）の要件を定義し、関係者間の合意形成および設計・開発・テストの基準とすることを目的とする。

### 1.2 用語定義

| 用語 | 定義 |
|---|---|
| ワークスペース | 組織単位の最上位コンテナ。課金・メンバー管理の単位 |
| チーム | ワークスペース内のメンバーグループ |
| プロジェクト | チームに属し、タスクを束ねる単位。権限の既定単位 |
| タスク | 作業の最小管理単位。サブタスク（親子関係）を持てる |
| 一元ビュー | 個人タスクと参加チーム/プロジェクトのタスクを1画面で横断表示するビュー（Single Pane of Glass） |
| フォーカスビュー | 今日・今週にやるべきタスクを表示するビュー |
| スマートフィルタ | 保存可能な高度フィルタ条件 |
| MVP | Minimum Viable Product。初回リリースの最小機能セット |

---

## 2. プロダクトの目的と価値

### 2.1 目的（ミッション）
1. **個人とチームのタスクを1つの画面で管理**し、重複や漏れを防ぐ
2. コラボレーションの摩擦（連絡、進捗共有、依存関係）を**最小化**する

### 2.2 コア価値

| No | コア価値 | 内容 |
|---|---|---|
| V1 | 一元ビュー（Single Pane of Glass） | 個人＋チームのタスクを1画面で把握 |
| V2 | 役割に応じた見え方 | 個人/チーム/プロジェクトの観点で最適化された表示 |
| V3 | 軽快さとシンプルさ | 高速UIと迷わない導線 |

---

## 3. 想定ユーザーとペルソナ

| ペルソナ | 目的 | 必要な機能 |
|---|---|---|
| A：個人ユーザー | 自分のタスクを一元管理、日々の優先順位付け | 今日のやること、通知、簡単な繰り返し、スマホからの追加 |
| B：小規模チームリーダー（3〜15名） | チームの進捗可視化、依存関係の確認、簡単なリソース配分 | ボード、担当割当、期日アラート、共有ビュー |
| C：PM/プロダクト担当 | 複数プロジェクトの状況把握、レポート、テンプレート | ダッシュボード、レポート、権限管理、外部連携 |

---

## 4. スコープ

### 4.1 リリース区分

| 区分 | 機能 |
|---|---|
| **MVP** | ・タスク作成（タイトル、説明、期日、担当、タグ、サブタスク、優先度）<br>・表示ビュー：リスト / カンバン / 今日・今週のフォーカス<br>・一元ビュー：個人＋参加チームのタスクを1画面でフィルタ<br>・コメント/メンション、簡易通知（メール・Webプッシュ）<br>・権限：ワークスペース/プロジェクト/タスクの基本権限<br>・認証：メール＋パスワード、Google/Apple SSO |
| **V1.1〜V1.3**（早期拡張） | ・依存関係（ブロック中/ブロック）<br>・繰り返しタスク、テンプレート<br>・外部連携（Googleカレンダー、Slack）<br>・簡易レポート（バーンダウン/バーンアップ、遅延タスク）<br>・全文検索エンジン導入（V1.2）、Slack通知（V1.2）<br>・他ツール（Asana/Trello）簡易インポート（V1.3） |
| **V2+**（将来） | ・ガント/タイムライン<br>・リソース負荷（個人の稼働バランス）<br>・公開API、Zapier/Make連携<br>・モバイルアプリ（オフライン） |

### 4.2 スコープ外（MVP時点）
- 課金・プラン管理（公開準備フェーズ 23〜26週で対応）
- 2FA（早期対応としてV1.x で実装）
- 地域別データ保管（EU/JP対応は将来）
- SLA の対外保証

---

## 5. ユーザーストーリー

| ID | 区分 | ユーザーストーリー | 受入条件（例） | リリース |
|---|---|---|---|---|
| US-01 | 個人 | ユーザーとして、**今日やるべきタスクが1画面で分かる**ように、日付別のフォーカスビューが欲しい | Home画面に期日=今日/期限切れ/今週のタスクが区分表示される | MVP |
| US-02 | 個人 | 音声やショートカットで**すばやく追加**したい | ショートカットキーでクイック追加が開き、自然言語入力で期日・担当・タグが解析される | MVP（音声はV2+検討） |
| US-03 | チーム | チームリーダーとして、**遅延タスクの一覧**と**担当者別**の状況を見たい | 期日超過かつ未完了タスクが担当者別に集計表示される | MVP（一覧）/V1.x（レポート） |
| US-04 | チーム | メンバーとして、**依存するタスクが完了したら通知**が欲しい | 先行タスクがDoneになった時点で後続タスクの担当者に通知される | V1.1 |
| US-05 | 管理 | 管理者として、**プロジェクトテンプレート**を作り、標準プロセスを適用したい | テンプレートからプロジェクト作成時にタスク一式が生成される | V1.x |

---

## 6. 機能要件

### 6.1 機能一覧

| 機能ID | 機能分類 | 機能名 | 概要 | リリース |
|---|---|---|---|---|
| F-01 | 認証 | サインアップ/ログイン | メール＋パスワード、Google/Apple SSO | MVP |
| F-02 | 認証 | 2FA | TOTP による二要素認証 | V1.x |
| F-03 | 組織 | ワークスペース管理 | 作成、設定、メンバー招待/削除 | MVP |
| F-04 | 組織 | チーム管理 | チーム作成、メンバー所属 | MVP |
| F-05 | 組織 | プロジェクト管理 | 作成、ステータス、メンバー/権限設定 | MVP |
| F-10 | タスク | タスクCRUD | タイトル、説明、担当、フォロワー、期日、開始日、優先度、ステータス、タグ、サブタスク、添付、チェックリスト | MVP |
| F-11 | タスク | クイック追加 | /コマンド、@メンション、#タグ、自然言語入力（例：“明日17時 @佐藤 #高”） | MVP |
| F-12 | タスク | 依存関係 | ブロック中/ブロックの設定と表示 | V1.1 |
| F-13 | タスク | 繰り返しタスク | 日次/週次/月次等の繰り返し生成 | V1.x |
| F-14 | タスク | テンプレート | 会議、スプリント、リリース等のテンプレート | V1.x |
| F-20 | 表示 | リストビュー | 一覧表示、ソート、インライン編集 | MVP |
| F-21 | 表示 | カンバンビュー | ステータス列でのドラッグ＆ドロップ | MVP |
| F-22 | 表示 | フォーカスビュー | 今日・今週のタスク表示 | MVP |
| F-23 | 表示 | 一元ビュー | 個人＋所属プロジェクトの横断フィルタ | MVP |
| F-24 | 表示 | カレンダービュー | 期日ベースのカレンダー表示 | V1.x |
| F-25 | 表示 | ガント/タイムライン | 期間・依存の可視化 | V2+ |
| F-30 | 検索 | フィルタ/ソート | 期日、担当、優先度、タグ、プロジェクト、ステータス、テキスト検索 | MVP |
| F-31 | 検索 | スマートフィルタ | フィルタ条件の保存 | MVP |
| F-32 | 検索 | 全文検索 | 検索エンジンによる全文検索 | V1.2 |
| F-40 | コラボ | コメント/メンション | コメント、@メンション、添付 | MVP |
| F-41 | コラボ | 絵文字リアクション | コメントへのリアクション | MVP |
| F-42 | コラボ | 変更履歴 | タスクの変更履歴表示 | MVP |
| F-50 | 通知 | 通知（アプリ内/メール/Webプッシュ） | 期日接近、割当、メンション、依存解消 | MVP（依存解消はV1.1） |
| F-51 | 通知 | 通知まとめ配信 | ダイジェスト、優先度別配信 | MVP |
| F-52 | 通知 | Slack通知 | Slackチャネルへの通知 | V1.2 |
| F-53 | 通知 | Inbox | 割当・メンションの受信箱 | MVP |
| F-60 | 連携 | Googleカレンダー連携 | 期日のカレンダー同期 | V1.x |
| F-61 | 連携 | 公開API、Zapier/Make | 外部自動化連携 | V2+ |
| F-70 | レポート | 簡易レポート | バーンダウン/バーンアップ、遅延タスク | V1.x |
| F-71 | レポート | ダッシュボード | 複数プロジェクトの状況把握 | V1.x |
| F-72 | レポート | リソース負荷 | 個人の稼働バランス | V2+ |
| F-80 | 取込 | CSV/JSONインポート | ファイルからのタスク一括登録 | MVP |
| F-81 | 取込 | 他ツールインポート | Asana/Trello 簡易インポート | V1.3 |
| F-90 | 共有 | 限定共有リンク | タスク単位の限定共有 | MVP |
| F-91 | 管理 | 監査ログ | 操作履歴の記録・参照 | MVP |
| F-92 | UX | オンボーディング | 3ステップ導線、サンプルプロジェクト自動生成 | MVP |
| F-93 | UX | フィードバック | アプリ内NPS、フィードバックボックス | MVP |

### 6.2 情報設計（IA）

**ナビゲーション**

| メニュー | 内容 |
|---|---|
| Home | 今日/今週（フォーカスビュー） |
| My Tasks | 自分のタスク（一元ビュー） |
| Teams/Projects | チーム・プロジェクト別のタスク |
| Inbox | 割当・メンション |
| Reports | レポート/ダッシュボード |

**タスク属性**

| 属性 | 必須 | 備考 |
|---|---|---|
| タイトル | ○ | |
| 説明 | | リッチテキスト（Markdown） |
| 担当 | | 1名 |
| フォロワー | | 複数可 |
| 期日 / 開始日 | | |
| 優先度 | | 高/中/低（＋なし） |
| ステータス | ○ | To Do / In Progress / Done |
| タグ | | 複数可 |
| サブタスク | | 親子関係 |
| 添付 | | |
| チェックリスト | | |
| 依存関係 | | V1.1 |

### 6.3 権限とロール

| ロール | 権限概要 |
|---|---|
| Workspace Admin | 課金/全体設定/メンバー管理 |
| Project Admin | プロジェクト設定、権限委譲 |
| Member | 閲覧/作成/編集 |
| Guest/Viewer | 限定閲覧 |

**権限の考え方**
- 既定は「プロジェクト単位」。タスク単位での**限定共有リンク**も可とする
- コメント/メンションはプロジェクト参加者に限定する
- 権限はすべてサーバサイドで検証する

---

## 7. 非機能要件（NFR）

| 区分 | 要件 |
|---|---|
| パフォーマンス | 初回ロード < 2s（キャッシュ・CDN）、主要操作 < 150ms 体感 |
| 可用性 | 稼働率 99.9%（SLAは将来）、デプロイは青/緑またはローリング |
| セキュリティ | OAuth 2.0 / OIDC、2FA（早期対応）、権限のサーバサイド検証、監査ログ、データ暗号化（At-Rest / In-Transit） |
| プライバシー | 地域ごとのデータ保管方針（EU/JP対応は将来） |
| ログ/監視 | APM、集中ログ、エラートラッキング（Sentry 等） |
| アクセシビリティ | コントラスト、キーボード操作、ARIA対応 |
| 多言語 | 日本語/英語（i18n）、タイムゾーン/休日設定 |
| 拡張性 | 機能追加はFeature Flagsで段階的に公開できること |

---

## 8. UX要件

| 項目 | 要件 |
|---|---|
| 初回オンボーディング | 3ステップでプロジェクト作成→最初のタスク→共有、サンプルプロジェクトの自動生成 |
| 入力の摩擦削減 | ショートカット、自然言語入力（“明日17時 @佐藤 #高”） |
| アクセシビリティ | コントラスト、キーボード操作、ARIA対応 |
| 多言語 | 日本語/英語、タイムゾーン/休日設定 |
| 設計方針 | 設定よりも賢いデフォルトを重視 |

---

## 9. 成功指標（KPI）

| ID | 指標 | 目標値 |
|---|---|---|
| A1 | 初回セッションでの「最初のタスク作成率」 | > 80% |
| A2 | D7継続率 | > 30% |
| A3 | チーム利用化（ワークスペース内の平均メンバー数） | > 3 |
| A4 | タスク完了/週（ユーザーあたり） | > 15 |
| A5 | 一元ビューの利用率（週1回以上） | > 60% |

---

## 10. リスクと対策

| No | リスク | 対策 |
|---|---|---|
| R1 | 競合との差別化が薄い | **一元ビュー×依存関係×フォーカス**の体験を磨き込む |
| R2 | 通知スパム | **通知まとめ配信**、ダイジェスト、優先度別 |
| R3 | 複雑化 | MVPで**機能を絞る**、設定よりも**賢いデフォルト**を重視 |

---

## 11. 制約・前提条件
- 技術スタックは設計書記載の案を基本とし、既存のチーム標準があればそれに合わせる
- 認証は初期は外部認証サービス（Auth0 等）を利用して迅速化する
- インフラはAWSを前提とする

---

## 12. ロードマップ

| 期間 | フェーズ | 主な内容 |
|---|---|---|
| 0〜6週 | MVP設計・プロトタイピング | UI/UX、データモデル、主要API |
| 7〜12週 | 実装1 | タスク、ビュー、認証、通知ベータ |
| 13〜18週 | 実装2 | 共有・権限、依存、外部連携1本 |
| 19〜22週 | クローズドβ | 10〜20チーム、指標計測 |
| 23〜26週 | 改善・公開準備 | 課金/プラン、オンボード磨き |

---

## 13. 開発・運用フロー要件
- Issueテンプレート（ユーザーストーリー＋受入条件）を用いる
- リリースブランチ＋Feature Flags で運用する
- エラーバジェットでリリース可否を判断する
- ユーザーフィードバックはアプリ内NPS、フィードバックボックスで収集する

---

# タスク管理Webアプリ 設計書

| 項目 | 内容 |
|---|---|
| 文書名 | タスク管理Webアプリ 設計書（基本設計） |
| 版数 | 第1.0版（ドラフト） |
| 作成日 | 2026/10/08 |
| 作成者 | 小川 敦大 |
| 関連文書 | 01_要件定義書.md |

---

## 1. 設計方針
1. **一元ビューを中心に設計**：データ取得・権限・インデックスを「横断取得」前提で設計する
2. **権限はサーバサイドで強制**：API層の認可＋PostgreSQL 行レベルセキュリティ（RLS）の二重防御
3. **体感速度優先**：楽観的更新（Optimistic UI）、CDN、Redisキャッシュで主要操作 < 150ms
4. **段階的リリース**：Feature Flags で V1.x 機能を順次公開
5. **シンプルさ**：MVPは REST を採用し、構成要素を最小にする

---

## 2. システム構成

### 2.1 技術スタック（案）

| レイヤ | 採用技術 |
|---|---|
| フロントエンド | React / Next.js、TypeScript、状態管理（Redux Toolkit or Zustand）、コンポーネント（MUI / Tailwind） |
| バックエンド | Node.js（NestJS / Express）、REST（GraphQLは将来検討）、WebSocket（通知） |
| DB | PostgreSQL（行レベルセキュリティ）、Redis（キュー/キャッシュ） |
| 検索 | MVP：PostgreSQL 全文検索 → V1.2：OpenSearch / Meilisearch |
| インフラ | AWS（ECS or Kubernetes、RDS、S3、CloudFront） |
| 認証 | Auth0 / 自前OIDC（初期は外部Authで迅速化） |
| CI/CD | GitHub Actions、IaC（Terraform） |
| 監視 | APM、集中ログ、Sentry |

※あくまで例であり、既存のチーム標準があればそれに合わせる。

### 2.2 全体アーキテクチャ

```mermaid
flowchart LR
  U[ブラウザ / PWA] --> CF[CloudFront]
  CF --> FE[Next.js<br/>ECS]
  CF --> S3A[S3<br/>静的資産]
  FE --> API[API サーバ<br/>NestJS / ECS]
  U <-->|WebSocket| WS[通知ゲートウェイ<br/>ECS]
  API --> RDS[(PostgreSQL<br/>RDS)]
  API --> R[(Redis<br/>ElastiCache)]
  API --> S3F[S3<br/>添付ファイル]
  API --> AUTH[Auth0 / OIDC]
  R --> WK[ワーカー<br/>通知・インポート・繰り返し]
  WK --> MAIL[メール送信<br/>SES]
  WK --> PUSH[Web Push]
  WK --> SL[Slack V1.2]
  WK --> RDS
  WS --> R
```

### 2.3 コンポーネント一覧

| コンポーネント | 役割 |
|---|---|
| Web フロント（Next.js） | 画面描画、SSR/CSR、PWA（スマホからの追加） |
| API サーバ | REST API、認可、ビジネスロジック、監査ログ記録 |
| 通知ゲートウェイ | WebSocket によるリアルタイム配信（Redis Pub/Sub 購読） |
| ワーカー | 非同期ジョブ（通知配信、ダイジェスト、期日リマインド、繰り返し生成、インポート） |
| PostgreSQL | 業務データ、RLS による多テナント分離 |
| Redis | キャッシュ、ジョブキュー（BullMQ 等）、Pub/Sub |
| S3 | 添付ファイル（署名付きURLで直接アップロード） |

---

## 3. 画面設計

### 3.1 画面一覧

| 画面ID | 画面名 | ナビ | 主な機能 | リリース |
|---|---|---|---|---|
| SC-01 | ログイン/サインアップ | - | メール+PW、Google/Apple SSO | MVP |
| SC-02 | オンボーディング | - | プロジェクト作成→最初のタスク→共有の3ステップ | MVP |
| SC-10 | Home | Home | 今日/今週フォーカス、期限切れ | MVP |
| SC-11 | My Tasks | My Tasks | 一元ビュー（横断フィルタ、スマートフィルタ） | MVP |
| SC-12 | プロジェクト | Teams/Projects | リスト/カンバン/カレンダー切替 | MVP（カレンダーV1.x） |
| SC-13 | タスク詳細 | （ドロワー） | 属性編集、サブタスク、チェックリスト、コメント、履歴 | MVP |
| SC-14 | Inbox | Inbox | 割当・メンション、既読管理 | MVP |
| SC-15 | Reports | Reports | 遅延タスク、担当者別、バーンダウン/アップ | V1.x |
| SC-20 | ワークスペース設定 | 設定 | メンバー、チーム、タグ、課金 | MVP |
| SC-21 | プロジェクト設定 | 設定 | メンバー/ロール、テンプレート | MVP |
| SC-22 | 個人設定 | 設定 | 言語、タイムゾーン、通知設定、2FA | MVP |
| SC-23 | インポート | 設定 | CSV/JSON取込 | MVP |

### 3.2 画面遷移

```mermaid
flowchart TD
  L[SC-01 ログイン] -->|初回| O[SC-02 オンボーディング]
  L -->|2回目以降| H[SC-10 Home]
  O --> H
  H --- M[SC-11 My Tasks]
  H --- P[SC-12 プロジェクト]
  H --- I[SC-14 Inbox]
  H --- R[SC-15 Reports]
  M --> D[SC-13 タスク詳細]
  P --> D
  I --> D
  H --> D
```

### 3.3 共通レイアウト
- 左サイドバー：Home / My Tasks / Teams/Projects / Inbox / Reports
- ヘッダー：グローバル検索、クイック追加ボタン、通知ベル、ユーザーメニュー
- タスク詳細は右ドロワーで開き、一覧の文脈を保持する

### 3.4 クイック追加・自然言語入力

| 記法 | 解釈 | 例 |
|---|---|---|
| `@名前` | 担当者 | `@佐藤` |
| `#タグ` / `#高 #中 #低` | タグ / 優先度（予約語） | `#高` |
| 日付表現 | 期日 | `明日17時`、`来週月曜`、`10/15` |
| `/コマンド` | 操作 | `/project 開発`、`/template 会議` |

- パース結果は入力欄下にチップでプレビューし、確定前に修正可能とする
- 日付はユーザーのタイムゾーン・休日設定に基づき解釈する

### 3.5 キーボードショートカット（例）

| キー | 動作 |
|---|---|
| `Q` | クイック追加 |
| `/` | 検索 |
| `G` → `H` / `M` / `I` | Home / My Tasks / Inbox へ移動 |
| `J` / `K` | 次/前のタスク |
| `E` | 編集 |
| `Ctrl+Enter` | 完了切替 |

---

## 4. データ設計

### 4.1 ER図

```mermaid
erDiagram
  USER ||--o{ WORKSPACE_MEMBER : belongs
  WORKSPACE ||--o{ WORKSPACE_MEMBER : has
  WORKSPACE ||--o{ TEAM : has
  TEAM ||--o{ TEAM_MEMBER : has
  USER ||--o{ TEAM_MEMBER : belongs
  TEAM ||--o{ PROJECT : has
  PROJECT ||--o{ PROJECT_MEMBER : has
  USER ||--o{ PROJECT_MEMBER : belongs
  PROJECT ||--o{ TASK : contains
  TASK ||--o{ TASK : "parent-sub"
  TASK ||--o{ TASK_RELATION : depends
  TASK ||--o{ COMMENT : has
  TASK ||--o{ TASK_TAG : tagged
  TAG ||--o{ TASK_TAG : used
  WORKSPACE ||--o{ TAG : owns
  TASK ||--o{ TASK_FOLLOWER : followed
  TASK ||--o{ CHECKLIST_ITEM : has
  TASK ||--o{ ATTACHMENT : has
  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ SAVED_FILTER : owns
```

### 4.2 テーブル定義（主要）

共通カラム：`id (UUID, PK)`, `created_at`, `updated_at`、論理削除対象は `deleted_at`

**users**

| カラム | 型 | 備考 |
|---|---|---|
| name | varchar(100) | |
| email | varchar(255) | UNIQUE |
| auth_provider | varchar(20) | password / google / apple |
| locale | varchar(10) | ja / en |
| time_zone | varchar(50) | 例：Asia/Tokyo |
| role | varchar(20) | システムロール（一般/運営） |

**workspaces**：`name`, `plan`, `owner_id (FK users)`

**workspace_members**：`workspace_id`, `user_id`, `role (admin/member/guest)` ※(workspace_id, user_id) UNIQUE

**teams**：`name`, `workspace_id`
**team_members**：`team_id`, `user_id`

**projects**：`name`, `team_id`, `workspace_id`（RLS用に非正規化）, `status (active/archived)`
**project_members**：`project_id`, `user_id`, `role (project_admin/member/viewer)`

**tasks**

| カラム | 型 | 備考 |
|---|---|---|
| workspace_id | uuid | RLS用 |
| project_id | uuid | NULL=個人タスク（My Tasks専用） |
| parent_task_id | uuid | サブタスク |
| title | varchar(500) | 必須 |
| description | text | Markdown |
| assignee_id | uuid | |
| start_date | date | |
| due_at | timestamptz | 時刻付き期日 |
| priority | smallint | 0:なし 1:低 2:中 3:高 |
| status | varchar(20) | todo / in_progress / done |
| position | numeric | カンバン/リスト並び順（分数インデックス） |
| completed_at | timestamptz | |
| recurrence_rule | text | RRULE（V1.x） |
| created_by | uuid | |
| version | int | 楽観ロック |

**task_relations**：`task_id`, `depends_on_task_id`, `type (blocks)` ※循環参照は登録時に検出して拒否

**comments**：`task_id`, `author_id`, `body`
**attachments**：`task_id`, `comment_id (nullable)`, `s3_key`, `file_name`, `size`, `mime_type`
**reactions**：`comment_id`, `user_id`, `emoji`
**tags**：`name`, `workspace_id` ／ **task_tags**：`task_id`, `tag_id`
**task_followers**：`task_id`, `user_id`
**checklist_items**：`task_id`, `content`, `is_done`, `position`
**notifications**：`user_id`, `type`, `task_id`, `payload (jsonb)`, `read_at`
**notification_settings**：`user_id`, `type`, `channel (inapp/email/push/slack)`, `mode (realtime/digest/off)`
**push_subscriptions**：`user_id`, `endpoint`, `keys (jsonb)`
**saved_filters**：`user_id`, `name`, `conditions (jsonb)`
**share_links**：`task_id`, `token`, `expires_at`, `created_by`
**templates**：`workspace_id`, `type (project/task)`, `name`, `body (jsonb)`
**audit_logs**：`entity`, `entity_id`, `action`, `actor_id`, `timestamp`, `diff (jsonb)`

### 4.3 インデックス（一元ビュー最適化）
- `tasks (assignee_id, status, due_at)`：My Tasks / フォーカス
- `tasks (project_id, status, position)`：カンバン・リスト
- `tasks (workspace_id, due_at) WHERE status <> 'done'`：遅延タスク
- `tasks` の title/description に全文検索インデックス（MVP：pg_trgm / tsvector）

---

## 5. 権限設計

### 5.1 権限マトリクス

| 操作 | Workspace Admin | Project Admin | Member | Guest/Viewer |
|---|:-:|:-:|:-:|:-:|
| 課金・全体設定 | ○ | - | - | - |
| メンバー招待/削除（WS） | ○ | - | - | - |
| プロジェクト作成 | ○ | ○ | ○ | - |
| プロジェクト設定・権限委譲 | ○ | ○ | - | - |
| タスク閲覧 | ○ | ○ | ○ | ○（参加プロジェクトのみ） |
| タスク作成/編集 | ○ | ○ | ○ | - |
| タスク削除 | ○ | ○ | 自分作成分 | - |
| コメント/メンション | ○ | ○ | ○ | 設定による |
| 限定共有リンク発行 | ○ | ○ | ○ | - |
| 監査ログ閲覧 | ○ | 自プロジェクト | - | - |

### 5.2 認可の実装方針
1. **API層**：NestJS Guard でリソースごとにロールを判定（ポリシー関数で一元管理）
2. **DB層**：RLS で `workspace_id` 単位のテナント分離を強制（リクエストごとに `SET app.user_id` / `app.workspace_id`）
3. **メンション対象**：候補はプロジェクト参加者に限定し、サーバ側でも検証
4. **限定共有リンク**：推測困難なトークン（256bit）、有効期限、閲覧専用、失効可能

---

## 6. API設計

### 6.1 共通仕様
- ベースURL：`/api/v1`、形式：JSON、認証：`Authorization: Bearer <JWT>`
- ページング：カーソル方式（`?cursor=...&limit=50`）
- 楽観ロック：`PATCH` 時に `If-Match: <version>`、競合時 `409`
- エラー形式：`{ "error": { "code": "TASK_NOT_FOUND", "message": "..." } }`

### 6.2 エンドポイント一覧

| メソッド | パス | 概要 | リリース |
|---|---|---|---|
| POST | /tasks | タスク作成 | MVP |
| GET | /tasks?filters=… | タスク検索（一元ビュー含む） | MVP |
| GET | /tasks/{id} | タスク詳細 | MVP |
| PATCH | /tasks/{id} | タスク更新 | MVP |
| DELETE | /tasks/{id} | タスク削除（論理） | MVP |
| POST | /tasks/quick | 自然言語クイック追加 | MVP |
| POST | /tasks/{id}/comments | コメント追加 | MVP |
| POST | /tasks/{id}/attachments | 添付アップロードURL発行 | MVP |
| POST | /tasks/{id}/relations | 依存関係追加 | V1.1 |
| POST | /tasks/{id}/share-links | 限定共有リンク発行 | MVP |
| POST | /projects | プロジェクト作成 | MVP |
| GET | /projects/{id}/tasks | プロジェクト内タスク | MVP |
| GET/POST | /saved-filters | スマートフィルタ | MVP |
| GET | /notifications | 通知一覧（Inbox） | MVP |
| POST | /notifications/subscribe | Web Push 登録 | MVP |
| POST | /imports/csv | CSVインポート（非同期ジョブ） | MVP |
| GET | /reports/overdue | 遅延タスク（担当者別） | V1.x |

### 6.3 タスク検索のフィルタ例

```
GET /api/v1/tasks?scope=me,teams&assignee=me&status=todo,in_progress
    &due_to=2026-10-12&priority=3&tag=release&q=レビュー&sort=due_at
```

| パラメータ | 内容 |
|---|---|
| scope | me（個人）/ teams（参加チーム）/ project:{id} |
| assignee, status, priority, tag, project | 絞り込み（カンマ区切りで複数） |
| due_from / due_to | 期日範囲 |
| q | テキスト検索 |
| sort | due_at / priority / updated_at / position |

---

## 7. 通知設計

### 7.1 通知種別

| 種別 | トリガー | 対象 |
|---|---|---|
| assigned | 担当割当 | 新担当者 |
| mentioned | コメントでの@メンション | メンションされたユーザー |
| due_soon | 期日の24時間前/当日朝 | 担当者 |
| overdue | 期日超過 | 担当者（＋リーダーはダイジェスト） |
| dependency_resolved | 先行タスクDone（V1.1） | 後続タスク担当者 |
| commented | フォロー中タスクへのコメント | フォロワー |

### 7.2 配信フロー

```mermaid
sequenceDiagram
  participant API
  participant Q as Redis Queue
  participant W as Worker
  participant DB
  participant U as User
  API->>DB: タスク更新 + 監査ログ
  API->>Q: イベント発行
  W->>Q: 取得
  W->>DB: 通知設定参照・通知レコード作成
  alt realtime
    W->>U: WebSocket / Web Push / メール
  else digest
    W->>DB: ダイジェスト対象として保留（定時に集約送信）
  end
```

### 7.3 通知スパム対策
- 同一タスクへの連続イベントは5分間で集約
- ユーザー単位で種別×チャネルごとに「即時/ダイジェスト/オフ」を設定可能
- 自分の操作による通知は送らない

---

## 8. 主要処理設計

| 処理 | 方式 |
|---|---|
| カンバン並び替え | 分数インデックス（position）で1件更新のみ。楽観的UI更新後、失敗時ロールバック |
| リアルタイム同期 | 更新をRedis Pub/Sub経由でWebSocket配信し、閲覧中クライアントに反映 |
| 繰り返しタスク（V1.x） | 完了時またはスケジュールジョブで次回分をRRULEに従い生成 |
| 依存関係（V1.1） | 登録時にグラフ探索で循環検出。先行未完了の後続タスクに「ブロック中」表示 |
| インポート | S3へアップロード→ワーカーで検証・登録→結果レポート（エラー行）を返却 |
| テンプレート | JSONでタスク構造を保持し、作成時に相対期日を展開 |
| 監査ログ | 更新系APIで変更差分（diff）を同一トランザクションで記録 |
| オンボーディング | 初回ログイン時にサンプルプロジェクトを自動生成 |

---

## 9. 非機能設計

| 区分 | 設計 |
|---|---|
| パフォーマンス | CloudFront キャッシュ、コード分割、Redisキャッシュ、楽観的更新、主要クエリのインデックス最適化（目標：初回ロード < 2s、主要操作 < 150ms 体感） |
| 可用性 | ECS複数AZ配置、RDS Multi-AZ、青/緑またはローリングデプロイ（目標 99.9%） |
| セキュリティ | OAuth 2.0 / OIDC、2FA（TOTP）、TLS 1.2+、RDS/S3 暗号化（KMS）、RLS、レート制限、CSRF/XSS対策、監査ログ |
| バックアップ | RDS 自動バックアップ＋PITR、S3 バージョニング |
| ログ/監視 | APM、CloudWatch 等の集中ログ、Sentry、主要指標のアラート |
| 多言語 | i18n（ja/en）、日時はUTC保存・ユーザーTZで表示 |
| アクセシビリティ | WCAG 2.1 AA 準拠を目標、キーボード操作、ARIA |

---

## 10. KPI計測設計

| ID | 指標 | 計測イベント |
|---|---|---|
| A1 | 初回タスク作成率 > 80% | `signup_completed`, `task_created`（初回セッション内） |
| A2 | D7継続率 > 30% | `session_start`（登録7日後） |
| A3 | WS平均メンバー数 > 3 | workspace_members 集計 |
| A4 | タスク完了/週/人 > 15 | `task_completed` |
| A5 | 一元ビュー週次利用率 > 60% | `view_opened{type=unified}` |

---

## 11. 開発・運用設計
- **Issue管理**：ユーザーストーリー＋受入条件のテンプレートを使用
- **ブランチ戦略**：main＋リリースブランチ、機能は Feature Flags で制御
- **CI/CD**：GitHub Actions（lint／テスト／ビルド／Terraform plan・apply）
- **リリース判断**：エラーバジェット（99.9% → 月約43分）消費状況で可否判断
- **環境**：dev / staging / production
- **フィードバック**：アプリ内NPS、フィードバックボックス

---

## 12. ロードマップと設計対応

| 期間 | フェーズ | 本書の主な対象章 |
|---|---|---|
| 0〜6週 | MVP設計・プロトタイピング | 3 画面、4 データ、6 API |
| 7〜12週 | 実装1（タスク、ビュー、認証、通知ベータ） | 3, 6, 7 |
| 13〜18週 | 実装2（共有・権限、依存、外部連携1本） | 5, 8 |
| 19〜22週 | クローズドβ（10〜20チーム） | 10 |
| 23〜26週 | 改善・公開準備（課金/プラン、オンボード） | 3.1, 8 |
