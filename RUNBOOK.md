# 🛠️ EC2 デプロイ・運用コマンド集 (Runbook)

このファイルは、EC2 サーバー上で実行する具体的なコマンドをまとめたものです。

---

## 🚀 1. 初期セットアップ (初回のみ)

サーバーにログインした後、最初に一度だけ実行してください。

### Docker と Docker Compose のインストール
```bash
# システムの更新
sudo dnf update -y

# Docker のインストールと起動
sudo dnf install -y docker
sudo systemctl start docker
sudo systemctl enable docker

# 自分のユーザーに Docker 権限を付与 (重要！)
# 実行後、一度ログアウトして再ログインしないと反映されません
sudo usermod -aG docker $USER

# Docker Compose のインストール
sudo dnf install -y docker-compose-plugin

# 設定を反映させるためにログアウト
exit
```
**⚠️ 注意:** `exit` で一度ログアウトし、再度 `ssh -i "your-key.pem" ec2-user@IP` でログインしてください。

---

## 📦 2. アプリケーションのデプロイ

### コードの取得と設定
```bash
# リポジトリをクローン (例)
git clone https://github.com/your-username/your-repo.git
cd your-repo

# 環境変数ファイルの作成
# 注意: .env.example の内容を基に、必ず実際の値に書き換えてください
cp .env.example .env

# .env の編集 (IPアドレスの書き換えが最重要！)
# 例: NEXT_PUBLIC_API_URL=http://13.xxx.xxx.xxx:3000
vi .env
```

### 起動
```bash
# コンテナをビルドしてバックグラウンドで起動
docker compose up -d --build
```

---

## 🔍 3. 運用・トラブルシューティング

### 状態の確認
```bash
# 動いているコンテナの一覧を表示
docker compose ps

# リアルタイムでログを表示 (何が起きているか見る)
# バックエンドのログを見たい場合:
docker compose logs -f backend

# フロントエンドのログを見たい場合:
docker compose logs -f frontend
```

### 再起動・停止
```bash
# アプリを停止
docker compose down

# 設定変更後などに、コンテナを作り直して再起動
docker compose up -d --build
```

### エラーが起きたら
```bash
# コンテナが落ちていないか確認
docker compose ps

# コンテナのログを詳しく見る (直近100行)
docker compose logs --tail=100 backend
```
