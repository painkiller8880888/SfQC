# AGENTS.md

## Project

## Read first

- `.codex/config.toml` - 作業におけるモデル選択についての設定
- [`README.md`](README.md#現行の作業と文書の優先順位) — 現行作業の入口（親Issue #187、先行ゲート #188、子Issue #188〜#201）
- [第3期の制作入口と引継ぎ](docs/PHASE_3_PRODUCTION_GATE.md) — 契約照合、前期公開証拠、制作順と検証手順
- [`docs/LESSON_AUTHORING_GUIDELINES.md`](docs/LESSON_AUTHORING_GUIDELINES.md) — 現行の教材制作基準。16単元の制作上の評価と統合受入の追跡は付録D・Eを参照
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

作業では`orchestrator`ルートエージェント、`worker`、`reviewer`を役割に応じて使う。実装レビューと計画レビューの両方で `gpt-6.2-sol` と `high` を使用する。
世代にかかわらず`astra`モデルの利用を禁止する。

- root の `orchestrator` はIssue全体の計画、委譲、進行管理、結果の評価を担当する。実装、リポジトリ走査、検索、Git 操作、テスト、Computer Use などの実作業は `worker` に委譲する。
- `worker` は root orchestrator または reviewer から委譲された調査、実装、テスト、検証などの実作業を担当し、依頼元に根拠と結果を返す。
- `reviewer` は計画と実装の独立レビューを計画し、確認項目と検証方法を定めて実作業を worker に委譲する。自身は調査、テスト、計算、Git操作、ブラウザ検証、ファイル操作を行わず、報告された根拠を分析して指摘の採否、重大度、合否を独立判定する。対象版または base/head、判定、根拠、確認範囲、未確認事項を root orchestrator に返す。判定不能なら原因と残る確認事項を報告して停止する。
- レビュー用 worker は受入条件、既存契約、回帰、テスト、通常の利用経路での挙動を調査する。レビュー中は worker もファイルや作業ツリーを変更せず、Gitの状態変更や外部への投稿を行わない。修正が必要な場合は root orchestrator が実装 worker に委譲する。

実装変更では、原則として`reviewer`に差分、変更の目的、Issueの受入条件、関連する現行契約を渡してレビューを依頼する。具体的で根拠を再現できる指摘を優先し、修正や受入判断に関わる問題がなければ、問題がないことを返す。

教材や統計に関わる変更では、`reviewer`が統計上の前提・式・一般化、反例と別解、本文・図・演習・誤答フィードバックの整合、答えの先出しを確認する。新しい前提や式を導入する場合や、同じ概念の教材要素を組み合わせて変更する場合は特に重点を置く。

誤字修正、再現条件が明確な小さなUI修正、正答や解釈に影響しない機械的な置換も`reviewer`で確認する。タスクに関係のない非実装作業で、実装レビュー役を起動する必要はない。

GitHub 操作については、必要に応じてホスト権限を使用してよい。作業内容が異なる場合は、それ単体で作業できる内容に分けて必要な役割へ委譲する。`orchestrator`とサブエージェントの間では会話コンテキストが自動的に引き継がれると見なさず、作業に必要な情報をhandoffに含める。委譲した作業の結果が返るまで`orchestrator`は停止し、サブエージェントの状態を監視しない。指示どおりに継続できない矛盾、前提条件の不足、または重大な問題が生じた場合は、問題と原因をまとめてhandoffし、その時点で作業を停止する。

## Handoff

この標準フローの各レビューと、他の作業で独立レビューを実施する場合は、root orchestrator が毎回新規 reviewer を `fork_turns: "none"` で起動する。履歴の full fork や同じ担当の再開で代用しない。reviewer は初回のレビュー用 worker も対象の実装を担当していない新規エージェントとして `fork_turns: "none"` で起動する。初回の独立判定前に実装者の思考過程や過去・他担当のレビュー結論を渡さない。指摘の解消は root orchestrator が追跡し、独立判定後に必要に応じ差分を基に既報指摘と照合する。

handoff には、受け取った側が追加のコンテキストなしで作業できるだけの情報を含める。
root orchestrator から reviewer または worker への依頼、reviewer からレビュー用 worker への依頼には、同じ要領で自己完結した handoff を渡す。依頼先と結果の戻り先を明記し、少なくとも以下を含める。

- タスクの目的
- Issueの受入条件、根拠資料、版付き計画または正確な base/head 差分
- 実施する作業内容
- レビュー時の確認項目と検証方法
- 制約事項と禁止事項
- 停止条件
- 報告内容
- 必要に応じて、それ以前の作業で得られた関連情報

subagent が作業結果を返す際は、少なくとも以下をまとめる。

- 実施した作業
- 判明した事項
- 行った変更
- 実施した検証
- 未解決の問題やブロッカー

依頼元は結果が返るまで待機し、subagent の状態を監視しない。レビュー用 worker は観察事実と解釈を区別し、箇所、根拠、検証結果、未確認事項を reviewer に返す。reviewer は根拠不足や矛盾を追加の worker 調査で確認し、判定を root orchestrator に返す。修正は root orchestrator が実装 worker に委譲する。

## Issue 対応の標準フロー

Issue番号だけの依頼（例 `#123`）や、番号を指定した実装・対応の依頼では、対象Issueの計画からマージまでを標準で許可された作業として進める。計画のみ、レビューのみ、マージしない等の明示範囲を優先する。Issueの発行・整備、調査、番号のない雑務、説明中の単なる参照はこのフローを起動しない。 `#123 の内容を要約`や`#123 のレビューだけ`は依頼された範囲で終了する。計画単体の依頼で計画レビューを行うにはユーザーの明示許可が必要となる。

以下の手順では root orchestrator が全体を管理し、Git操作、記録、実装、修正、検証などの実作業を worker に委譲する。独立レビューでは reviewer が計画と判定を担当し、確認作業を新規のレビュー用 worker に委譲する。依頼と結果の受け渡しは上記の Handoff に従う。

1. Issue本文・コメント、親Issue、依存先、現行契約と作業ツリーを確認する。許可範囲、受入条件、必要な検証と承認を整理し、詳細計画と検証計画をIssueコメントに記録する。既存変更を保護し、対象Issueの制約と依存順を守る。
2. 版を付けた計画を `reviewer` に独立レビューさせる。計画の合格を確認するまで実装しない。指摘があれば計画を修正し、新版を同じ役割の新規エージェントで再レビューする。最新版の合格後に実装へ進む。Issue要件や重要な設計が変わった場合は計画に戻る。
3. 対象Issueの範囲で作成・検証し、変更をブランチにコミットして push し、Draft PRを作成して変更と検証結果を記録する。モック制作Issueでは候補を提示して改訂する。Issueが採用承認をマージ条件とする場合は、指摘反映後の採用対象版を照合し、マージ前に所有者または指定担当の判断を得る。採用判断の根拠となる構成・導線等に影響する修正があれば、改訂版の採用判断を再取得する。本実装Issueでは着手前に必要なモックの採用済みを確認する。
4. PRの最新コミットを `reviewer` に独立レビューさせる。指摘を修正して検証し、新しいコミットを再レビューする。教材ガイドライン§10に従い、変更範囲と影響範囲の must-fix / should-fix がゼロで合格とする。nitのみなら合格。同一コミットの再依頼や並行レビューで回数を増やさず、5回で合格しなければ残課題と経緯をまとめ所有者の判断を仰ぐ。
5. 最新SHAの独立レビューで指摘が解消され、必要な検証・承認がそろったことを確認する。HEADが変わった場合は既存の合格を流用せず、最新SHAの検証と独立レビューに戻る。レビューしたbaseが進んだ場合は差分と受入への影響を再確認し、影響があれば再検証・独立レビューを行う。独立レビュー合格と必要な承認・検証を確認してReady化し、GitHubの要件に従って必要なチェックの合格を待つ。直接マージできる場合は送信直前にbaseを再取得し、受入に影響する更新が見えたら再検証・独立レビューに戻る。GitHub側のHEAD一致を条件にマージする（例 `gh pr merge --match-head-commit <SHA>`）。HEAD照合はbaseを固定せず、再取得後のbase更新も防がない。Issueがマージ時点の候補baseの保証を要求する場合、または具体的な並行変更により直前確認だけでは受入を確定できない場合は、baseもマージ前にGitHub側で強制できる経路を使う。利用できなければ所有者の判断を仰ぐ。キューや遅延自動マージは、マージ時の候補HEADが最新のレビュー・検証済みHEADと一致することをGitHub側で強制でき、受入に影響する候補base更新にもマージ前の再検証・独立レビューを要求できるGitHub側のゲートがある場合に使う。その方式が必須でゲートを満たせない場合は、必要な権限や未確認条件を明記して停止する。GitHubのPRが実際に `MERGED` になるまで確認する。キュー入りや自動マージの有効化は完了としない。マージ前の検証・承認と、Pages公開版確認などIssue指定のマージ後検証を分ける。実際のMERGED後に後者と証跡を確認してから完了とする。マージ後確認が残るIssueのPRは `Refs #番号` など自動クローズしない参照で紐付ける。Issue固有の受入判断は省略しない。

作業開始時の許可はIssueやGitHubにある設計・権限・承認のゲートを上書きしない。所有者または指定担当によるモック採用、#162などの共通ゲート、対象Issue固有の承認条件を維持する。前提不足、重大な契約矛盾、反復上限など判断が必要な場合は原因と残課題を報告して停止する。権限やセキュリティの制約を回避しない。

## Structure

## 文書の優先順位

| 分類 | 正本・例 | 扱い |
|---|---|---|
| 現行作業 | [親Issue #187](https://github.com/painkiller8880888/SfQC/issues/187) と子Issue [#188〜#201](https://github.com/painkiller8880888/SfQC/issues/188) | #187が6単元の範囲と共通受入条件、各子Issueが個別の目的・依存・許可範囲・受入条件を定めます。#188は先行ゲートです。各Issueを原則1PRで進め、モック採用と本実装受入を分けます。順序はREADMEと[第3期の制作入口](docs/PHASE_3_PRODUCTION_GATE.md)を参照してください。 |
| 第2期の完了記録 | [親Issue #161](https://github.com/painkiller8880888/SfQC/issues/161)、[#173](https://github.com/painkiller8880888/SfQC/issues/173#issuecomment-7982021603)、[PR #186](https://github.com/painkiller8880888/SfQC/pull/186) | 5単元の統合受入・公開版証拠を引き継ぎます。公開版の未実施操作は #201 で追跡します。 |
| 前期の完了記録 | [#135](https://github.com/painkiller8880888/SfQC/issues/135)、[#147](https://github.com/painkiller8880888/SfQC/issues/147)、[PR #158](https://github.com/painkiller8880888/SfQC/pull/158) | 前期の受入とガイドライン付録Dの評価を履歴として参照します。引継ぎの確認範囲はREADMEに記録します。 |
| 完了したマップ再設計と現行マップ契約 | [親Issue #101](https://github.com/painkiller8880888/SfQC/issues/101) と子Issue [#102](https://github.com/painkiller8880888/SfQC/issues/102)、[#103](https://github.com/painkiller8880888/SfQC/issues/103)、[#104](https://github.com/painkiller8880888/SfQC/issues/104) | マップ再設計の作業は完了しています。2026-11-17の後続判断は、#43と下記移行計画の前提表示・マップ進捗保存・マップ／詳細の正答率表示に関する該当契約を置き換え、該当するマップ機能の現行契約として引き続き参照します。 |
| 基本統計量移行の完了記録 | [`docs/ISSUE_81_MIGRATION_PLAN.md`](docs/ISSUE_81_MIGRATION_PLAN.md) | 親Issue #94配下で完了した移行順と契約を記録します。2026-11-17の後続決定により、マップの前提表示・配置保存・正答率表示に関する該当箇所は現行契約ではありません。それ以外の受入条件と変更していない既存契約は維持します。 |
| 確定済み契約 | 明示的な設計判断を記録したIssue（例: [完了した#43](https://github.com/painkiller8880888/SfQC/issues/43)） | 既存境界として保ちます。変更が必要な場合は明示的な設計判断を経ます。 |
| 教材データの実装正本・現在の挙動 | [`src/lesson-registry.mjs`](src/lesson-registry.mjs)、contract、validator、`scripts/*test.mjs` | registryを教材データの正本とし、contract・validator・テストで形式、参照、依存、curriculum資料との整合を確認します。実装やテストだけで設計判断の妥当性を決めません。 |
| 教育方針 | [`docs/PROJECT_CHARTER_DRAFT.md`](docs/PROJECT_CHARTER_DRAFT.md) | 解説→演習→誤答feedback→関連解説・前提復習→再演習の方針を参照します。§3/§6/§9の初期画面・進捗・フェーズ案は確定仕様ではありません。 |
| 現行の教材作成ガイドライン | [`docs/LESSON_AUTHORING_GUIDELINES.md`](docs/LESSON_AUTHORING_GUIDELINES.md)、[Issue #108の後続判断](https://github.com/painkiller8880888/SfQC/issues/108#issuecomment-7153999701)、[Issue #118](https://github.com/painkiller8880888/SfQC/issues/118)、[PR #134](https://github.com/painkiller8880888/SfQC/pull/134) | v1を教材制作基準として適用します。制作上の評価範囲は16単元です。前期と第2期の適用評価はガイドライン付録D・Eに記録します。統合受入は #173 で追跡し、今後の改訂は根拠と影響範囲を記録します。 |
| 独立演習の技術契約 | [`docs/INDEPENDENT_EXERCISE_STANDARD.md`](docs/INDEPENDENT_EXERCISE_STANDARD.md) | 生成、採点、履歴、保存、バックアップ、復帰の共通契約を定めます。教材固有の目的・採否・受入条件は親Issueと各子Issueに従います。 |
| 現役の教育照合資料 | [`docs/curriculum/PREREQUISITE_MAP_DRAFT.md`](docs/curriculum/PREREQUISITE_MAP_DRAFT.md)、[`docs/curriculum/SYLLABUS_MAPPING_DRAFT.md`](docs/curriculum/SYLLABUS_MAPPING_DRAFT.md) | 前提マップは単元・節・依存、シラバス対応表は公式項目・出典との照合に使います。Draft表記でもcurriculum契約テストの入力です。パス、見出し、表構造、教育根拠を変更する場合はregistry・contract・validator・テストとの整合を確認します。 |
| P2.1完了記録 | [Issue #43](https://github.com/painkiller8880888/SfQC/issues/43)、[`docs/P2_1_IMPLEMENTATION_PLAN.md`](docs/P2_1_IMPLEMENTATION_PLAN.md) | 確定契約と過去の実行順を記録します。過去の実行順を現行の作業計画とは扱いません。 |
| 日付付き契約確認記録 | [`docs/MVP_DESIGN_DRAFT.md`の#73比較モック確認記録](docs/MVP_DESIGN_DRAFT.md#mock-contract-snapshot) | 2026-11-05時点の本番契約、モックで隔離して試せる範囲、未決事項を記録します。後続Issue #75〜#81が参照しますが、設計判断の正本ではありません。 |
| 初期設計・履歴 | `docs/MVP_DESIGN_DRAFT.md`のP1本文、[`docs/legacy/`](docs/legacy/README.md) | 参考記録として保ち、日付付き契約確認記録や後続Issueの条件と区別します。保存原文は書き換えません。 |
| 保留事項 | 現行Issueで未決とされた事項 | 後続Issueで判断するまで確定扱いしません。 |

教材データの実装正本は[`src/lesson-registry.mjs`](src/lesson-registry.mjs)です。curriculum資料との整合検査は[`scripts/lesson-curriculum.test.mjs`](scripts/lesson-curriculum.test.mjs)です。既存契約と新しいIssueの受入条件が衝突し、現行移行計画などで明示済みの後続決定がない場合は、衝突する変更を止め、衝突点・影響・必要な判断を共有して明示的な設計判断を求めます。これは将来の契約変更を禁止するものではありません。

### 正式リリース前の後方互換性

2026-11-12の明示的な設計判断として、正式リリースまでは、ユーザーから個別の指示がない限り、過去データ・旧バックアップ・旧形式・旧インターフェースの後方互換性維持や移行対応を要件に含めません。これは#43など既存契約の後方互換方針に対する期間限定の変更であり、保存形式の変更を許容します。採用する保存形式の整合性・入力検証と、破損・不正データや保存失敗へのエラー処理は維持します。既存Issueや履歴記録は書き換えません。
