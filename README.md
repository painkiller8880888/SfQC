# SfQC

**QC検定2級を目標とした、統計学の初学者向けの解説主体のWeb教材＋問題集**です。

解説 → 演習 → 誤答フィードバック → 関連する解説・前提知識の復習 → 再演習、という学習サイクルを中心に開発します。図やグラフはコードによる描画を基本とし、生成画像・生成アセットは使用しません。

GitHub Pagesで公開し、学習・採点・進捗保存をブラウザ内で完結させる方針です。P2では平均・分散・標準偏差の解説と演習、誤答からの前提復習、進捗保存までを公開しました。P2.1、基本統計量の本実装への移行、全体マップの再設計（#101〜#104）は完了しています。現在は親Issue [#187](https://github.com/painkiller8880888/SfQC/issues/187) のもとで、計量値の推定・検定6単元の制作を進めています。

## プロジェクト方針

[プロジェクト基本方針（Draft v0.1）](docs/PROJECT_CHARTER_DRAFT.md)

スクリーンリーダー対応の現行範囲と、引き続き対応するキーボード操作・フォーカス要件は[AGENTS.md](AGENTS.md)に定めています。

## 現行の作業と文書の優先順位

現行の教材制作基準は[教材作成ガイドライン v1](docs/LESSON_AUTHORING_GUIDELINES.md)です。既存6単元、前期5単元、第2期5単元の計16単元で制作上の適用を評価しました。付録D・Eに評価と規則維持の根拠を記録します。第2期の統合受入と公開版確認は [#173](https://github.com/painkiller8880888/SfQC/issues/173) で追跡します。生成・採点・履歴・保存・バックアップ・復帰の契約は[独立演習の標準仕様](docs/INDEPENDENT_EXERCISE_STANDARD.md)を参照してください。

現在の作業は[親Issue #187](https://github.com/painkiller8880888/SfQC/issues/187)と子Issue [#188〜#201](https://github.com/painkiller8880888/SfQC/issues/188)で追跡します。親Issueが共通範囲と受入条件、各子Issueが目的・依存・許可範囲・受入条件を定めます。原則1 Issueにつき1 PRとし、モックの採用と本実装の受入を分けます。各着手時に詳細計画と検証計画をIssueコメントへ記録します。

[第3期の制作入口と引継ぎ](docs/PHASE_3_PRODUCTION_GATE.md)で契約・公式対応・前期公開証拠・検証手順を照合します。#188 の受入後に各モック #189・#191・#193・#195・#197・#199 を進めます。各モックの明示採用後に本実装へ進み、#190 の受入後に #192・#194、#194 の受入後に #196、#192 の受入後に #198・#200 を進めます。6本実装の受入後に #201 で統合評価・ガイドライン維持改訂判断・公開版受入を行います。

### 第2期の制作順と完了記録

制作と受入の順序は次のとおりです。

1. [#162](https://github.com/painkiller8880888/SfQC/issues/162) で制作入口と前期引継ぎを整理します。所有者または指定担当の受入後に #163 へ進みます。
2. 二項分布は [モック採用 #163](https://github.com/painkiller8880888/SfQC/issues/163) の受入後に [本実装 #164](https://github.com/painkiller8880888/SfQC/issues/164) へ進みます。
3. ポアソン分布は #164 受入後に [モック採用 #165](https://github.com/painkiller8880888/SfQC/issues/165)、その受入後に [本実装 #166](https://github.com/painkiller8880888/SfQC/issues/166) を進めます。
4. 正規分布は #166 受入後に [モック採用 #167](https://github.com/painkiller8880888/SfQC/issues/167)、その受入後に [本実装 #168](https://github.com/painkiller8880888/SfQC/issues/168) を進めます。
5. 大数の法則と中心極限定理は #168 受入後に [モック採用 #169](https://github.com/painkiller8880888/SfQC/issues/169)、その受入後に [本実装 #170](https://github.com/painkiller8880888/SfQC/issues/170) を進めます。
6. 標本分布は #170 受入後に [モック採用 #171](https://github.com/painkiller8880888/SfQC/issues/171)、その受入後に [本実装 #172](https://github.com/painkiller8880888/SfQC/issues/172) を進めます。
7. [#173](https://github.com/painkiller8880888/SfQC/issues/173) は #162〜#172 の受入後に横断レビュー、ガイドライン評価、統合受入を行います。

制作順は教材上の必須前提を追加しません。ポアソン分布の収録後は34単元中13 included / 21 planned、curriculumRevision 15です。各単元の固定IDと公式ID、直接必須前提は[前提マップ](docs/curriculum/PREREQUISITE_MAP_DRAFT.md)の各行で確認します。

- 二項分布 `binomial-distribution`、SRC-0022、確率変数・確率の基礎・数え方の基本
- ポアソン分布 `poisson-distribution`、SRC-0023、確率変数・確率の基礎
- 正規分布 `normal-distribution`、SRC-0021、確率変数・指数と平方根
- 大数の法則と中心極限定理 `law-large-numbers-clt`、SRC-0026、確率変数・基本統計量
- 標本分布 `sampling-distributions`、SRC-0024、母集団と標本・基本統計量・確率変数。共通節は `common`、方法別の `t`・`chi-square`・`f` は後続の条件付き参照を確認します。

公式項目と出典は[シラバス対応表](docs/curriculum/SYLLABUS_MAPPING_DRAFT.md)、実装は[registry](src/lesson-registry.mjs)、照合は[curriculum契約テスト](scripts/lesson-curriculum.test.mjs)を入口にします。Draft表記の資料も契約テストの入力です。差異がある場合は影響を記録し、確定契約の変更は明示判断を得ます。

### 制作と検証の入口

ガイドラインの導入・節構成・前提、本文・表・図、例題・節内演習・独立演習、誤答フィードバックと復習先を順に照合します。公式範囲と学習者向け出典の版・参照箇所・確認日を確認し、独自の例題を用います。図は [src/figures](src/figures)、演習は既存の `src/*-exercises.mjs`、採点は [question-grading](src/question-grading.mjs)、復習復帰は [route-history](src/route-history.mjs)、履歴は [practice-results](src/practice-results.mjs)、復元は [backup](src/backup.mjs) を参照します。

[#159](https://github.com/painkiller8880888/SfQC/issues/159) / [PR #160](https://github.com/painkiller8880888/SfQC/pull/160) の `numericErrorHint` は問題指定の中立な確認箇所を有効な数値誤答後に表示します。未回答・形式誤りを区別し、指定がなければ共通案内を使います。正答や完成した途中式を先出しせず、数値から原因を断定しません。[表示](src/lesson-view.tsx)と[回帰テスト](scripts/practice-app.test.mjs)で復習復帰、個別・一括再生成、初回判定と履歴を確認します。新たな共通基盤変更が必要なら影響と対応方針を記録します。

### 前期の完了と引継ぎ

[#135](https://github.com/painkiller8880888/SfQC/issues/135)・[#147](https://github.com/painkiller8880888/SfQC/issues/147)・[PR #158](https://github.com/painkiller8880888/SfQC/pull/158) は前期の完了記録です。前期の採否と規則維持はガイドライン付録D、[#147 の最終承認](https://github.com/painkiller8880888/SfQC/issues/147#issuecomment-7789717860)と [#135 の最終承認](https://github.com/painkiller8880888/SfQC/issues/135#issuecomment-7791110176)を参照します。付録Dの母分散・抽出条件は後続で照合し、二段抽出・重み付き推定の保留事項は該当する後続制作で判断します。

[PR #134 の所有者確認](https://github.com/painkiller8880888/SfQC/pull/134#issuecomment-7539690340)は #113・#116・#117 の実機タッチ、独立演習起点の可視フォーカス、異常系・保存・バックアップの確認を記録しています。[#142 の再レビュー](https://github.com/painkiller8880888/SfQC/pull/153#pullrequestreview-6342737188)と [受入判断](https://github.com/painkiller8880888/SfQC/issues/142#issuecomment-7763054305)では実機タッチは人力確認済みです。対象 `8849aaa` の入れ子復習・履歴復帰、個別・一括再生成、保存・バックアップの追加Chrome確認は共通自動テストで代替しました。[#136 の引継ぎ](https://github.com/painkiller8880888/SfQC/pull/148)も参照してください。

[#146 の再レビュー](https://github.com/painkiller8880888/SfQC/pull/157#issuecomment-7762602133)と [所有者判断](https://github.com/painkiller8880888/SfQC/pull/157#issuecomment-7762674006)を参照してください。Chrome DevTools のタッチエミュレーションは初回 `62d5382`、再検証 `f49ad0e` を対象とします。物理タッチと最終SHA `e0e275d` のChrome実画面は未検証です。所有者による代替は先行検証の範囲に限ります。

[PR #158](https://github.com/painkiller8880888/SfQC/pull/158) の対象は `56dbcf3` です。実ファイルの書き出し・復元は未実施で、同SHAの共通自動テストを代替としました。同SHAの物理タッチも未実施で、先行PRの実機確認を代替としました。

[PR #160](https://github.com/painkiller8880888/SfQC/pull/160) のChrome操作は `322e99dd` が対象です。現行mainは後続の `b74dd51` の契約修正と自動検証を含みます。目視、履歴一覧の実操作、スクリーンショット取得、Chromeの版は未確認です。自動テスト・実画面・実機タッチの証拠を分け、後続教材の統合確認は #173 で追跡します。#162 は所有者または指定担当が対象SHAの受入を記録した後に #163 へ進みます。


正本と参照先は次のとおりです。

- 作業範囲と受入条件は#161および各子Issueに従います。完了したマップ再設計は[親Issue #101](https://github.com/painkiller8880888/SfQC/issues/101)と子Issue [#102](https://github.com/painkiller8880888/SfQC/issues/102)、[#103](https://github.com/painkiller8880888/SfQC/issues/103)、[#104](https://github.com/painkiller8880888/SfQC/issues/104)を参照してください。#101の2026-11-17の後続判断は、前提表示、マップ進捗保存、マップ／詳細の正答率表示に関する現行契約として引き続き適用します。
- ガイドラインv1は[Issue #108の後続判断](https://github.com/painkiller8880888/SfQC/issues/108#issuecomment-7153999701)に沿って適用します。制定・既存教材への適用根拠は[Issue #118](https://github.com/painkiller8880888/SfQC/issues/118)と[PR #134](https://github.com/painkiller8880888/SfQC/pull/134)にあります。制作上の評価範囲は16単元です。前期と第2期の評価はガイドライン付録D・Eを参照してください。
- 教育上の前提と単元・節参照は[前提マップ](docs/curriculum/PREREQUISITE_MAP_DRAFT.md)、公式項目との照合は[シラバス対応表](docs/curriculum/SYLLABUS_MAPPING_DRAFT.md)を参照します。Draft表記でもcurriculum契約テストの入力です。教材データの実装正本は[`src/lesson-registry.mjs`](src/lesson-registry.mjs)、構造・参照の検証はcontract、validator、関連テストが担います。
- 教育方針は[プロジェクト基本方針Draft](docs/PROJECT_CHARTER_DRAFT.md)を参照します。初期画面、進捗、フェーズの案は確定仕様ではありません。
- P2.1の確定契約と完了状況は[親Issue #43](https://github.com/painkiller8880888/SfQC/issues/43)、過去の実行順は[P2.1実装計画の完了記録](docs/P2_1_IMPLEMENTATION_PLAN.md)を参照してください。基本統計量移行の完了記録は[3段階の移行計画](docs/ISSUE_81_MIGRATION_PLAN.md)と[調査報告](docs/ISSUE_81_INVESTIGATION_REPORT.md)にあります。比較モックの適用範囲と既存契約の確認記録は[こちら](docs/MVP_DESIGN_DRAFT.md#mock-contract-snapshot)です。legacy資料と旧パスの案内は履歴であり、現行の実装指示ではありません。文書の分類と優先順位は[AGENTS.md](AGENTS.md#文書の優先順位)を参照してください。

## 開発の進め方

Issue番号を指定した対応依頼は、明示された範囲を優先し、原則として計画、独立レビューと修正、実装、Draft PR、独立レビューと修正、マージまで進めます。Issue指定のマージ後検証がある場合は公開版などの証跡を確認して完了とします。起動条件、承認ゲート、再レビューとマージの条件は[AGENTS.md](AGENTS.md#issue-対応の標準フロー)を参照してください。各PRの完了後に次のIssueを具体化する方針です。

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
