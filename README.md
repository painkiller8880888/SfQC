# SfQC

**QC検定2級を目標とした、統計学の初学者向けの解説主体のWeb教材＋問題集**です。

解説 → 演習 → 誤答フィードバック → 関連する解説・前提知識の復習 → 再演習、という学習サイクルを中心に開発します。図やグラフはコードによる描画を基本とし、生成画像・生成アセットは使用しません。

GitHub Pagesで公開し、学習・採点・進捗保存をブラウザ内で完結させる方針です。P2では平均・分散・標準偏差の解説と演習、誤答からの前提復習、進捗保存までを公開しました。P2.1、基本統計量の本実装への移行、全体マップの再設計（#101〜#104）は完了しています。現在は親Issue [#135](https://github.com/painkiller8880888/SfQC/issues/135) のもとで、新しい5単元の横断評価と統合受入を進めています。

## プロジェクト方針

[プロジェクト基本方針（Draft v0.1）](docs/PROJECT_CHARTER_DRAFT.md)

スクリーンリーダー対応の現行範囲と、引き続き対応するキーボード操作・フォーカス要件は[AGENTS.md](AGENTS.md)に定めています。

## 現行の作業と文書の優先順位

現行の教材制作基準は [教材作成ガイドライン v1](docs/LESSON_AUTHORING_GUIDELINES.md) です。v1は既存6単元と新規5単元で照合しています。新規5単元の評価と規則維持の根拠はガイドライン付録Dを参照してください。独立演習の技術契約は[独立演習の標準仕様](docs/INDEPENDENT_EXERCISE_STANDARD.md)を参照してください。

現在の作業は[親Issue #135](https://github.com/painkiller8880888/SfQC/issues/135)と子Issue [#136](https://github.com/painkiller8880888/SfQC/issues/136)〜[#147](https://github.com/painkiller8880888/SfQC/issues/147)で追跡しています。#135は対象範囲と共通受入条件、各子Issueは個別の目的・依存・許可範囲・受入条件の正本です。原則として各Issueを1 PRで進め、モックの採用と本実装の受入を分けます。

正式な順序とゲートは次のとおりです。

1. **先行ゲート** — [#136](https://github.com/painkiller8880888/SfQC/issues/136) を受け入れた後に、教材モックの制作を始めます。
2. **母集団と標本** — [モックと採用判断 #137](https://github.com/painkiller8880888/SfQC/issues/137) の受入後に [本実装 #138](https://github.com/painkiller8880888/SfQC/issues/138) へ進みます。#137は#136の受入後に着手します。
3. **標本抽出と誤差** — [モックと採用判断 #139](https://github.com/painkiller8880888/SfQC/issues/139) の受入後に [本実装 #140](https://github.com/painkiller8880888/SfQC/issues/140) へ進みます。#139は#138の受入後に着手します。
4. **数え方の基本** — [モックと採用判断 #141](https://github.com/painkiller8880888/SfQC/issues/141) の受入後に [本実装 #142](https://github.com/painkiller8880888/SfQC/issues/142) へ進みます。#141は#140の受入後に着手します。
5. **確率の基礎** — [モックと採用判断 #143](https://github.com/painkiller8880888/SfQC/issues/143) の受入後に [本実装 #144](https://github.com/painkiller8880888/SfQC/issues/144) へ進みます。#143は#142の受入後に着手します。
6. **確率変数** — [モックと採用判断 #145](https://github.com/painkiller8880888/SfQC/issues/145) の受入後に [本実装 #146](https://github.com/painkiller8880888/SfQC/issues/146) へ進みます。#145は#144の受入後に着手します。
7. **横断レビューと統合受入** — [#147](https://github.com/painkiller8880888/SfQC/issues/147) は#136〜#146の全ての受入後に着手します。

教材上の単元依存は「母集団と標本 → 標本抽出と誤差」と「確率の基礎 → 確率変数」です。数え方の基本から確率の基礎への依存辺は追加しません。それ以外の子Issue間の順序は制作・レビューの進行管理によります。

正本と参照先は次のとおりです。

- 作業範囲と受入条件は#135および各子Issueに従います。完了したマップ再設計は[親Issue #101](https://github.com/painkiller8880888/SfQC/issues/101)と子Issue [#102](https://github.com/painkiller8880888/SfQC/issues/102)、[#103](https://github.com/painkiller8880888/SfQC/issues/103)、[#104](https://github.com/painkiller8880888/SfQC/issues/104)を参照してください。#101の2026-11-17の後続判断は、前提表示、マップ進捗保存、マップ／詳細の正答率表示に関する現行契約として引き続き適用します。
- ガイドラインv1は[Issue #108の後続判断](https://github.com/painkiller8880888/SfQC/issues/108#issuecomment-7153999701)に沿って適用します。制定・既存教材への適用根拠は[Issue #118](https://github.com/painkiller8880888/SfQC/issues/118)と[PR #134](https://github.com/painkiller8880888/SfQC/pull/134)にあります。検証済みの範囲は既存6単元と新規5単元です。新規5単元はガイドライン付録Dを参照してください。
- 教育上の前提と単元・節参照は[前提マップ](docs/curriculum/PREREQUISITE_MAP_DRAFT.md)、公式項目との照合は[シラバス対応表](docs/curriculum/SYLLABUS_MAPPING_DRAFT.md)を参照します。Draft表記でもcurriculum契約テストの入力です。教材データの実装正本は[`src/lesson-registry.mjs`](src/lesson-registry.mjs)、構造・参照の検証はcontract、validator、関連テストが担います。
- 教育方針は[プロジェクト基本方針Draft](docs/PROJECT_CHARTER_DRAFT.md)を参照します。初期画面、進捗、フェーズの案は確定仕様ではありません。
- P2.1の確定契約と完了状況は[親Issue #43](https://github.com/painkiller8880888/SfQC/issues/43)、過去の実行順は[P2.1実装計画の完了記録](docs/P2_1_IMPLEMENTATION_PLAN.md)を参照してください。基本統計量移行の完了記録は[3段階の移行計画](docs/ISSUE_81_MIGRATION_PLAN.md)と[調査報告](docs/ISSUE_81_INVESTIGATION_REPORT.md)にあります。比較モックの適用範囲と既存契約の確認記録は[こちら](docs/MVP_DESIGN_DRAFT.md#mock-contract-snapshot)です。legacy資料と旧パスの案内は履歴であり、現行の実装指示ではありません。文書の分類と優先順位は[AGENTS.md](AGENTS.md#文書の優先順位)を参照してください。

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
