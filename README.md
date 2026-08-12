# mini-X

X(旧Twitter)風のシンプルなSNSアプリ。Vite + React + TypeScript + Supabase。

## 機能

- メールアドレス/パスワードでのサインアップ・ログイン(二段階認証なし)
- つぶやきの投稿(280文字まで)
- タイムライン表示(リアルタイム更新)

## セットアップ

### 1. Supabaseプロジェクトを作る

1. https://supabase.com にログインし、新規プロジェクトを作成
2. 「SQL Editor」を開き、[`supabase/schema.sql`](./supabase/schema.sql) の中身をそのまま実行して `tweets` テーブルとRLSポリシーを作成
3. 「Project Settings > Data API」から `Project URL` を、「Project Settings > API Keys」から `anon public` キーを取得

> Authentication > Providers で Email を有効化(デフォルトで有効)。
> Authentication > Settings で「Confirm email」をオフにすると、サインアップ後すぐログインできて動作確認がラク。

### 2. ローカルで環境変数を設定

`.env.local` を編集し、取得した値を入れる(このファイルはgit管理外なので安全):

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxx
```

### 3. ローカル起動

```bash
npm install
npm run dev
```

### 4. GitHub Pagesへのデプロイ

このリポジトリの `Settings > Secrets and variables > Actions` で以下のRepository secretsを登録:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

`Settings > Pages` の Source を `GitHub Actions` に設定すれば、`main` ブランチへのpushで自動ビルド・デプロイされる([`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml))。

## セキュリティに関する注意

- `VITE_SUPABASE_ANON_KEY` はクライアント側で公開される前提のキーで、それ自体は秘密情報ではない(ビルド後のJSに埋め込まれる)。実際のデータ保護は `supabase/schema.sql` のRow Level Securityポリシーが担っている。
- 一方、Supabaseの `service_role` キーは絶対にフロントエンドやリポジトリに含めないこと。このプロジェクトでは使用していない。
- `.env` 系ファイルは `.gitignore` でコミット対象外にしている。
