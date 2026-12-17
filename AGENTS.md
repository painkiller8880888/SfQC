# AGENTS.md

## Project

## Read first

- `.codex/config.toml` - 作業におけるモデル選択についての設定
- [`README.md`](README.md#現行の作業と文書の優先順位) — 現行作業の入口（親Issue #161、先行ゲート #162、子Issue #162〜#173）
- [`docs/LESSON_AUTHORING_GUIDELINES.md`](docs/LESSON_AUTHORING_GUIDELINES.md) — 現行の教材制作基準。前期までの11単元で照合済み。今回の5単元は未検証
- [`docs/INDEPENDENT_EXERCISE_STANDARD.md`](docs/INDEPENDENT_EXERCISE_STANDARD.md) — 独立演習の技術契約
- `docs/curriculum/` — 前提マップと公式範囲対応表。Draft表記でもcurriculum契約テストの入力
- `docs/` — プロジェクトの実装計画と完了記録
- [`docs/P2_1_IMPLEMENTATION_PLAN.md`](docs/P2_1_IMPLEMENTATION_PLAN.md) — 完了したP2.1の実行順・確定契約の記録
- [`docs/legacy/README.md`](docs/legacy/README.md) — P2の履歴資料と文書の優先順位

## Commands

## Repository rules

QC検定2級を目標とした、統計学の初学者向けの解説主体のWeb教材＋問題集です。
解説 → 演習 → 誤答フィードバック → 関連する解説・前提知識の復習 → 再演習、という学習サイクルを中心に開発します。図やグラフはコードによる描画を基本とし、生成画像・生成アセットは使用しません。
GitHub Pagesで公開し、学習・採点・進捗保存をブラウザ内で完結させる方針です。

### スクリーンリーダー対応の範囲

2026-11-17の明示的な設計決定として、今後のスクリーンリーダー固有の対応と検証は対象外とします。この判断は[プロジェクト基本方針Draft](docs/PROJECT_CHARTER_DRAFT.md)にあるスクリーンリーダー配慮の記述を、現在の受入範囲として置き換えます。これは読み上げ名・順序・ライブ通知などのスクリーンリーダー固有要件に適用します。キーボード操作、可視フォーカス、操作後に対象が画面上で見えること、マウス/タッチ操作は引き続き実装・検証対象です。既存のARIA属性等はこの判断だけを理由に削除せず、スクリーンリーダー固有の追加開発は行いません。

### ブラウザ操作方針

- ブラウザ検証には、OSの既定ブラウザにかかわらずGoogle Chromeを使用すること。
- Webブラウザの操作には、原則としてBrowser Useを使用すること。
- DOMベースの操作が困難な場合も、Browser Useのスクリーンショットおよび座標ベースの操作を試みること。
- Browser Useで操作可能な対象に対して、ネイティブのComputer Useを使用しないこと。
- Browser Useで対応できない場合には、その具体的な理由を説明し、ユーザーの許可を得てからComputer Useに切り替えること。
- Windowsのデスクトップ、マウス、キーボードを占有する操作を、ユーザーの許可なく開始しないこと。
- 権限やセキュリティ上の制約を回避する目的で操作手段を切り替えないこと。

## agents

作業では`orchestrator`ルートエージェント、`worker`、`sol_reviewer`、`astra_advisor`、`plan_reviewer`を役割に応じて使う。

- `orchestrator`は計画、委譲、進行管理、結果の評価を担当する。実装、リポジトリ走査、検索、Git 操作、テスト、Computer Use などの実作業は担当しない。
- `worker`は委譲されたリポジトリ調査、実装、テスト、検証を担当する。
- `sol_reviewer`は実装変更のメインレビュアーで、受入条件、既存契約、回帰、テスト、通常の利用経路での挙動を確認する。レビュー中にファイルや作業ツリーを変更せず、Gitの状態変更や外部への投稿を行わない。
- `astra_advisor`は条件に該当する実装変更を別の視点から確認する助言役で、反例、別解、統計上の前提、本文・図・演習間の整合、誤答フィードバックでの答えの先出しを重点的に調べる。レビュー中にファイルや作業ツリーを変更せず、Gitの状態変更や外部への投稿を行わない。
- `plan_reviewer`は実装計画を独立してレビューする。ユーザーが計画レビューを明示的に許可していない場合は起動しない。

実装変更では、原則として`sol_reviewer`に差分、変更の目的、Issueの受入条件、関連する現行契約を渡してレビューを依頼する。具体的で根拠を再現できる指摘を優先し、修正や受入判断に関わる問題がなければ、問題がないことを返す。

次のいずれかに該当する場合は、`astra_advisor`にもレビューを依頼する。

1. 新しい統計上の前提、式、または一般化を教材に導入する。
2. 同じ概念について、本文・図・演習・誤答フィードバックを組み合わせた実質的な追加・変更を行う。
3. `sol_reviewer`のレビュー後、修正内容や受入判断を変えうる具体的な疑問が残る。

1または2に該当する場合、`sol_reviewer`と`astra_advisor`には同一の差分、目的、受入条件、関連契約を渡し、新しいコンテキストを使える場合はそれを使って互いのレビュー結果を見せずに独立して確認させる。3に該当する場合は、その疑問に関係する差分と仕様を渡し、結論を誘導しない形で確認を依頼する。`astra_advisor`の指摘は、`sol_reviewer`がソース、契約、テストで根拠を確認する。最終的な作業の評価と受入判断は`orchestrator`が担う。

誤字修正、再現条件が明確な小さなUI修正、正答や解釈に影響しない機械的な置換は`sol_reviewer`のみで確認する。タスクに関係のない非実装作業で、これらの実装レビュー役を起動する必要はない。

GitHub 操作については、必要に応じてホスト権限を使用してよい。作業内容が異なる場合は、それ単体で作業できる内容に分けて必要な役割へ委譲する。`orchestrator`とサブエージェントの間では会話コンテキストが自動的に引き継がれると見なさず、作業に必要な情報をhandoffに含める。委譲した作業の結果が返るまで`orchestrator`は停止し、サブエージェントの状態を監視しない。指示どおりに継続できない矛盾、前提条件の不足、または重大な問題が生じた場合は、問題と原因をまとめてhandoffし、その時点で作業を停止する。

## Handoff

handoff には、受け取った側が追加のコンテキストなしで作業できるだけの情報を含める。
依頼時の handoff には、少なくとも以下を含める。

- タスクの目的
- 実施する作業内容
- 制約事項と禁止事項
- 停止条件
- 必要に応じて、それ以前の作業で得られた関連情報

subagent が作業結果を返す際は、少なくとも以下をまとめる。

- 実施した作業
- 判明した事項
- 行った変更
- 実施した検証
- 未解決の問題やブロッカー

## planning

計画タスクを実行した後に、ユーザーからレビューの明示的な許可があった際は`plan_reviewer`サブエージェントを1度だけ呼び出し、計画レビューを依頼する。同一の計画セッション内では、`plan_reviewer`による計画レビューを再度実行しない。
レビューでは、少なくとも以下を確認する。

- 計画上の欠陥
- 考慮漏れ
- 要件や方針の矛盾
- 不要な作業
- 実装時のリスク

## Structure

## 文書の優先順位

| 分類 | 正本・例 | 扱い |
|---|---|---|
| 現行作業 | [親Issue #161](https://github.com/painkiller8880888/SfQC/issues/161) と子Issue [#162〜#173](https://github.com/painkiller8880888/SfQC/issues/162) | #161が5単元の範囲と共通受入条件、各子Issueが個別の目的・依存・許可範囲・受入条件を定めます。#162は先行ゲートです。各Issueを原則1PRで進め、モック採用と本実装受入を分けます。順序はREADMEを参照してください。 |
| 前期の完了記録 | [#135](https://github.com/painkiller8880888/SfQC/issues/135)、[#147](https://github.com/painkiller8880888/SfQC/issues/147)、[PR #158](https://github.com/painkiller8880888/SfQC/pull/158) | 前期の受入とガイドライン付録Dの評価を履歴として参照します。引継ぎの確認範囲はREADMEに記録します。 |
| 完了したマップ再設計と現行マップ契約 | [親Issue #101](https://github.com/painkiller8880888/SfQC/issues/101) と子Issue [#102](https://github.com/painkiller8880888/SfQC/issues/102)、[#103](https://github.com/painkiller8880888/SfQC/issues/103)、[#104](https://github.com/painkiller8880888/SfQC/issues/104) | マップ再設計の作業は完了しています。2026-11-17の後続判断は、#43と下記移行計画の前提表示・マップ進捗保存・マップ／詳細の正答率表示に関する該当契約を置き換え、該当するマップ機能の現行契約として引き続き参照します。 |
| 基本統計量移行の完了記録 | [`docs/ISSUE_81_MIGRATION_PLAN.md`](docs/ISSUE_81_MIGRATION_PLAN.md) | 親Issue #94配下で完了した移行順と契約を記録します。2026-11-17の後続決定により、マップの前提表示・配置保存・正答率表示に関する該当箇所は現行契約ではありません。それ以外の受入条件と変更していない既存契約は維持します。 |
| 確定済み契約 | 明示的な設計判断を記録したIssue（例: [完了した#43](https://github.com/painkiller8880888/SfQC/issues/43)） | 既存境界として保ちます。変更が必要な場合は明示的な設計判断を経ます。 |
| 教材データの実装正本・現在の挙動 | [`src/lesson-registry.mjs`](src/lesson-registry.mjs)、contract、validator、`scripts/*test.mjs` | registryを教材データの正本とし、contract・validator・テストで形式、参照、依存、curriculum資料との整合を確認します。実装やテストだけで設計判断の妥当性を決めません。 |
| 教育方針 | [`docs/PROJECT_CHARTER_DRAFT.md`](docs/PROJECT_CHARTER_DRAFT.md) | 解説→演習→誤答feedback→関連解説・前提復習→再演習の方針を参照します。§3/§6/§9の初期画面・進捗・フェーズ案は確定仕様ではありません。 |
| 現行の教材作成ガイドライン | [`docs/LESSON_AUTHORING_GUIDELINES.md`](docs/LESSON_AUTHORING_GUIDELINES.md)、[Issue #108の後続判断](https://github.com/painkiller8880888/SfQC/issues/108#issuecomment-7153999701)、[Issue #118](https://github.com/painkiller8880888/SfQC/issues/118)、[PR #134](https://github.com/painkiller8880888/SfQC/pull/134) | v1を教材制作基準として適用します。実証範囲は前期までの11単元です。前期の5単元の適用評価はガイドライン付録Dに記録されています。今回の5単元は #173 で評価し、今後の改訂は根拠と影響範囲を記録します。 |
| 独立演習の技術契約 | [`docs/INDEPENDENT_EXERCISE_STANDARD.md`](docs/INDEPENDENT_EXERCISE_STANDARD.md) | 生成、採点、履歴、保存、バックアップ、復帰の共通契約を定めます。教材固有の目的・採否・受入条件は親Issueと各子Issueに従います。 |
| 現役の教育照合資料 | [`docs/curriculum/PREREQUISITE_MAP_DRAFT.md`](docs/curriculum/PREREQUISITE_MAP_DRAFT.md)、[`docs/curriculum/SYLLABUS_MAPPING_DRAFT.md`](docs/curriculum/SYLLABUS_MAPPING_DRAFT.md) | 前提マップは単元・節・依存、シラバス対応表は公式項目・出典との照合に使います。Draft表記でもcurriculum契約テストの入力です。パス、見出し、表構造、教育根拠を変更する場合はregistry・contract・validator・テストとの整合を確認します。 |
| P2.1完了記録 | [Issue #43](https://github.com/painkiller8880888/SfQC/issues/43)、[`docs/P2_1_IMPLEMENTATION_PLAN.md`](docs/P2_1_IMPLEMENTATION_PLAN.md) | 確定契約と過去の実行順を記録します。過去の実行順を現行の作業計画とは扱いません。 |
| 日付付き契約確認記録 | [`docs/MVP_DESIGN_DRAFT.md`の#73比較モック確認記録](docs/MVP_DESIGN_DRAFT.md#mock-contract-snapshot) | 2026-11-05時点の本番契約、モックで隔離して試せる範囲、未決事項を記録します。後続Issue #75〜#81が参照しますが、設計判断の正本ではありません。 |
| 初期設計・履歴 | `docs/MVP_DESIGN_DRAFT.md`のP1本文、[`docs/legacy/`](docs/legacy/README.md) | 参考記録として保ち、日付付き契約確認記録や後続Issueの条件と区別します。保存原文は書き換えません。 |
| 保留事項 | 現行Issueで未決とされた事項 | 後続Issueで判断するまで確定扱いしません。 |

教材データの実装正本は[`src/lesson-registry.mjs`](src/lesson-registry.mjs)です。curriculum資料との整合検査は[`scripts/lesson-curriculum.test.mjs`](scripts/lesson-curriculum.test.mjs)です。既存契約と新しいIssueの受入条件が衝突し、現行移行計画などで明示済みの後続決定がない場合は、衝突する変更を止め、衝突点・影響・必要な判断を共有して明示的な設計判断を求めます。これは将来の契約変更を禁止するものではありません。

### 正式リリース前の後方互換性

2026-11-12の明示的な設計判断として、正式リリースまでは、ユーザーから個別の指示がない限り、過去データ・旧バックアップ・旧形式・旧インターフェースの後方互換性維持や移行対応を要件に含めません。これは#43など既存契約の後方互換方針に対する期間限定の変更であり、保存形式の変更を許容します。採用する保存形式の整合性・入力検証と、破損・不正データや保存失敗へのエラー処理は維持します。既存Issueや履歴記録は書き換えません。
