# SfQC

**QC検定2級を目標とした、統計学の初学者向けの解説主体のWeb教材＋問題集**です。

解説 → 演習 → 誤答フィードバック → 関連する解説・前提知識の復習 → 再演習、という学習サイクルを中心に開発します。図やグラフはコードによる描画を基本とし、生成画像・生成アセットは使用しません。

GitHub Pagesで公開し、学習・採点・進捗保存をブラウザ内で完結させる方針です。P2では平均・分散・標準偏差の解説と演習、誤答からの前提復習、進捗保存までを公開しました。P2.1と基本統計量の本実装への移行は完了し、現在は全体マップの再設計を進めています。

## プロジェクト方針

[プロジェクト基本方針（Draft v0.1）](docs/PROJECT_CHARTER_DRAFT.md)

スクリーンリーダー対応の現行範囲と、引き続き対応するキーボード操作・フォーカス要件は[AGENTS.md](AGENTS.md)に定めています。

## 現行の作業と文書の優先順位

現行の教材作成ガイドラインは [教材作成ガイドライン v1](docs/LESSON_AUTHORING_GUIDELINES.md) です。

現在の全体マップ再設計は[親Issue #101](https://github.com/painkiller8880888/SfQC/issues/101)と子Issue [#102](https://github.com/painkiller8880888/SfQC/issues/102)〜[#104](https://github.com/painkiller8880888/SfQC/issues/104)で追跡しています。各Issue本文と詳細計画コメントが目的・受入条件の正本です。#101の2026-11-17後続判断は、#43と[3段階の移行計画](docs/ISSUE_81_MIGRATION_PLAN.md)の前提表示、手動進捗保存、マップ/詳細の正答率表示に関する該当契約を置き換えます。基本統計量移行の完了状況と従来の契約は同計画を参照してください。既存契約と未決事項の背景は[比較モックの適用範囲と既存契約の確認記録](docs/MVP_DESIGN_DRAFT.md#mock-contract-snapshot)を参照してください。

P2.1の確定契約と完了状況は[親Issue #43](https://github.com/painkiller8880888/SfQC/issues/43)、過去の実行順は[P2.1実装計画の完了記録](docs/P2_1_IMPLEMENTATION_PLAN.md)、P2の履歴資料は[legacy index](docs/legacy/README.md)を参照してください。文書の分類と優先順位は[AGENTS.md](AGENTS.md#文書の優先順位)にあります。基本統計量移行の[調査報告](docs/ISSUE_81_INVESTIGATION_REPORT.md)と[3段階の移行計画](docs/ISSUE_81_MIGRATION_PLAN.md)は完了記録です。legacy資料と旧パスの案内は履歴であり、現行の実装指示ではありません。

## 開発の進め方

Issueで目的・受入条件を定義し、実装ブランチとPRで変更を提案し、レビュー・検証後にマージします。各PRの完了後に次のIssueを具体化する方針です。

初回のドキュメントは空リポジトリを初期化するため`main`へ直接登録しました。以降の変更は原則としてIssue → PRで進めます。

## ローカル開発

Node.js 20.19以上または22.12以上とnpmが必要です。

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview -- --host 127.0.0.1
```

previewは `http://127.0.0.1:4173/SfQC/` で確認できます。`check`はTypeScriptの型検査、画面URL解決・問題契約・ブラウザ内データ保存とJSON復元のテストを実行し、`build`は`check`・production build・生成HTML/404ページの検査を実行します。技術選定と検証結果は[技術選定記録](docs/TECH_STACK_DECISION.md)を参照してください。

## 破損データの保守復旧

`sfqc-learning-recovery-raw`形式の救出ファイルは保全専用で、アプリの通常の読み込み操作では復元できません。保守者が復旧する場合は、同じブラウザープロファイルで対象アプリのoriginを開き、開発者ツールのApplication（またはStorage）> Local Storageから次のキーを個別に扱います。

- `raw["sfqc:learning-state:v2"]`を`sfqc:learning-state:v2`の値へ、その文字列のまま設定します。
- `raw["sfqc:practice-results:v2"]`を`sfqc:practice-results:v2`の値へ、その文字列のまま設定します。
- 対応する値が`null`なら、そのキーを削除します。空文字やJSON文字列の`"null"`は代わりに使いません。

救出ファイルの外側JSONをキーの値として貼り付けず、元ファイルは編集せず保管してください。旧`sfqc:learning-state:v1`と`sfqc:practice-results:v1`は自動で読み取り・変換・削除せず、新しい形式へ引き継ぎません。片方ずつ設定または削除した後にアプリを再読み込みし、データ管理画面で保存状態を確認します。

## CI と GitHub Pages

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) は `main` 向けPRで `npm ci` と `npm run build` を実行し、`main` へのpushで同じ検査の後に `dist/` をGitHub Pagesへdeployします。PRからはdeployしません。Actionsタブで各workflowの結果を確認できます。公開先は [https://painkiller8880888.github.io/SfQC/](https://painkiller8880888.github.io/SfQC/) です。

初回公開時の管理者向け設定手順: Repository Settings > PagesのSourceをGitHub Actionsにし、`github-pages` environmentを作成してdeploy対象を`main`に制限してください。Settings > Actions > GeneralでActionsが無効化されておらず、workflowが使用するActionsが許可されていることも確認してください。設定変更はrepository admin/maintainerが行い、PagesのURLとdeploy成功をActionsタブで確認します。
