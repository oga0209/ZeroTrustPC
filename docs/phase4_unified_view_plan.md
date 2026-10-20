# Phase 4: Unified View & Specialized Views 実装詳細プラン

## 1. 目的とゴール
本フェーズでは、プロダクトのコア価値である「一元ビュー（Single Pane of Glass）」を実現し、ユーザーが個人タスクとチームタスクを効率的に管理できる環境を構築する。

- **ゴール1**: バックエンドをモックから本物のDB連携に移行し、パフォーマンスを最適化する。
- **ゴール2**: `scope` パラメータによる柔軟なタスク取得 API を提供する。
- **ゴール3**: カンバンボードとフォーカスビュー（今日/今週）を実装し、UXを向上させる。

## 2. 実装詳細

### 2.1 バックエンド (API & Data Layer)
- **DB連携への移行**:
    - `TasksService` のメモリ配列を廃止し、PostgreSQL クエリに置き換える。
    - `JwtAuthGuard` から取得した `userId` をベースに、ユーザー権限に基づいたデータ取得を徹底する。
    - 全クエリに `deleted_at IS NULL` を適用し、論理削除を正しく扱う。
- **一元ビュー API (`/api/v1/tasks`)**:
    - `scope` パラメータの処理:
        - `me`: `assignee_id = :userId`
        - `teams`: ユーザーが所属する全プロジェクト/ワークスペースのタスクを抽出（JOIN またはサブクエリ）。
        - `combined`: 上記のユニオン。
    - フィルタリング: ステータス、優先度、タグによる絞り込みを実装。
    - ページネーション: 大量タスクに対応するため、カーソルベースのページネーションを導入。
- **フォーカスビュー用ロジック**:
    - `due_at` を基準に「今日」および「今週」のタスクを抽出する専用クエリを実装。
- **分数インデックス (Fractional Indexing)**:
    - タスクの並び順を管理する `position` フィールドの更新ロジックを実装。
    - 2つのタスクの中間に挿入する場合、`(pos1 + pos2) / 2` を計算して更新する。

### 2.2 フロントエンド (UI & UX)
- **データフェッチの共通化**:
    - `useTasks` カスタムフックを導入し、API 呼び出し、状態管理、エラーハンドリングを共通化。
- **プロジェクト詳細ルート**:
    - `frontend/src/app/projects/[projectId]/page.tsx` を作成し、プロジェクト単位のタスク管理画面を実装。
- **一元ビュー UI (`/my-tasks`)**:
    - 画面上部に「個人 / チーム / すべて」のスコープ切り替えスイッチを配置。
    - `TaskList` と `TaskItem` を使用して、フィルタリングされたタスクストリームを表示。
- **カンバンボード (`KanbanBoard.tsx`)**:
    - `dnd-kit` を導入し、ドラッグ＆ドロップによるステータス変更と順序変更を実装。
    - 楽観的更新 (Optimistic UI) を適用し、操作時の体感速度を向上。
- **Home 画面 (フォーカスビュー)**:
    - 「今日やるべきこと」と「今週の予定」を視覚的に分けたダッシュボードを実装。

## 3. 影響範囲と重要ファイル
- `backend/src/tasks/tasks.service.ts` (DBクエリ、Scope/Focusロジック、Position計算)
- `backend/src/tasks/tasks.controller.ts` (Scopeパラメータ、Guard連携)
- `frontend/src/app/my-tasks/page.tsx` (一元ビューUI)
- `frontend/src/app/projects/[projectId]/page.tsx` (プロジェクトビュー)
- `frontend/src/app/page.tsx` (Home/フォーカスビュー)
- `frontend/src/components/tasks/KanbanBoard.tsx` (カンバン実装)
- `frontend/src/hooks/useTasks.ts` (API抽象化フック)

## 4. 検証プラン
- **API検証**:
    - `scope=me,teams` で個人タスクとチームタスクが正しく返ってくるか。
    - 権限のないプロジェクトのタスクが混入していないか。
- **パフォーマンス検証**:
    - `idx_tasks_unified` インデックスが効いており、1,000件以上のタスク取得が 200ms 以内に完了するか。
- **UX検証**:
    - カンバンボードでの移動後、リロードしても順序が保持されているか。
    - フォーカスビューに正しい日付のタスクが表示されているか。
