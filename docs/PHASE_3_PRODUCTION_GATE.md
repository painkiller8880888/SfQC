# 第3期 制作入口と引継ぎ

[親 #187](https://github.com/painkiller8880888/SfQC/issues/187) の先行ゲート [#188](https://github.com/painkiller8880888/SfQC/issues/188) の照合記録。対象は計量値の推定・検定6単元。単元の本文・演習の本実装とモック採用は各子Issueで行う。現行の正本は [registry](../src/lesson-registry.mjs)、[前提マップ](curriculum/PREREQUISITE_MAP_DRAFT.md)、[公式対応表](curriculum/SYLLABUS_MAPPING_DRAFT.md)、[教材作成ガイドライン](LESSON_AUTHORING_GUIDELINES.md)、[独立演習標準](INDEPENDENT_EXERCISE_STANDARD.md) と各Issueである。

## 契約照合

2026-12-23、registry、前提マップの単元・節・条件付き前提、公式対応表の SRC-0027〜0032 を照合した。34単元、included 16 / planned 18、curriculumRevision 18。6単元はいずれも planned、節IDは宣言済みの予定節で、本文や演習の収録を示さない。6単元の収録後の見込みは included 22 / planned 12。revision は各実装の変更出力に応じて判定する。

| 公式ID・単元ID | 目標と公式項目 | 予定節ID | 共通必須前提 |
|---|---|---|---|
| SRC-0027 `inference-basics` | 検定と推定の考え方。点・区間推定、信頼水準、仮説、有意水準、p値、誤りを区別する | 節IDの宣言なし | `population-sample`、`probability-foundations` |
| SRC-0028 `mean-inference` | 1つの母平均に関する検定と推定。条件に応じて方法を選び、区間・結論を解釈する | `z`、`t`、`large-sample` | `inference-basics`、`descriptive-statistics`、`sampling-distributions#common` |
| SRC-0029 `variance-inference` | 1つの母分散に関する検定と推定。分布仮定と自由度を明示して解釈する | `chi-square` | `inference-basics`、`descriptive-statistics`、`sampling-distributions#common` |
| SRC-0030 `variance-ratio-inference` | 2つの母分散の比に関する検定と推定。独立性・分布条件と比の向きを確認する | `f` | `variance-inference`、`sampling-distributions#common` |
| SRC-0031 `mean-difference-inference` | 2つの母平均の差に関する検定と推定。独立2標本で等分散・Welch等の条件を区別する | `pooled-t`、`welch`、`large-sample` | `mean-inference`、`sampling-distributions#common` |
| SRC-0032 `paired-inference` | データに対応がある場合の検定と推定。対応差の平均を分析する | `t`、`large-sample` | `mean-inference`、`descriptive-statistics`、`sampling-distributions#common` |

公式項目は JSA の L2 p.1「計量値データに基づく検定と推定」、M p.1 の2級◎（3級欄は該当なし）に対応する。公式対応表の方法別節指定は SRC-0028〜0032 の予定節に一致する。SRC-0027 は単元単位の対応であり、節IDを新設した扱いにしない。

照合した6単元のID・公式対応・予定節・共通／条件付き前提に契約上の不一致は見つからなかった。対応表の単元単位と方法別節指定の粒度の違いは、同じ単元に属する方法として扱う。前提マップの条件付き表は適用条件を説明し、registry の条件付き辺に対応する。

| 対象節 | 条件付き前提と適用条件 |
|---|---|
| `mean-inference#z` | 母標準偏差既知で正規母集団を仮定するz法では `normal-distribution` |
| `mean-inference#t` | 母標準偏差未知のt法では `sampling-distributions#t`。小標本では `normal-distribution` |
| `mean-inference#large-sample` | 大標本近似では `law-large-numbers-clt`。標本サイズと近似条件を確認する |
| `variance-inference#chi-square` | カイ二乗法では `sampling-distributions#chi-square` と `normal-distribution`。正規性を確認する |
| `variance-ratio-inference#f` | 独立な正規母集団のF法では `sampling-distributions#f` と `normal-distribution` |
| `mean-difference-inference#pooled-t` | 等分散のpooled t法では `sampling-distributions#t`。小標本では各母集団の `normal-distribution` |
| `mean-difference-inference#welch` | 等分散を置かないWelch法では `sampling-distributions#t`。小標本では各母集団の `normal-distribution` |
| `mean-difference-inference#large-sample` | 大標本近似では `law-large-numbers-clt` |
| `paired-inference#t` | 対応差のt法では `sampling-distributions#t`。小標本では差の `normal-distribution` |
| `paired-inference#large-sample` | 対応差の平均の大標本近似では `law-large-numbers-clt` |

共通必須前提は全方法に適用し、条件付き前提は該当方法を選ぶ場合に適用する。2母分散比には1母分散、2母平均差と対応データには母平均を共通前提とする。独立2群と対応差を区別し、平均差の前にF検定を必須にしない。制作順から前提を追加しない。前提マップ・対応表・registry の差異を見つけた場合は根拠と影響を記録し、確定契約に触れる変更は明示判断を得る。

照合入口は [lesson-contract の validateLessonRegistry](../src/lesson-contract.mjs)、[契約テスト](../scripts/lesson-contract.test.mjs)、[curriculum契約テスト](../scripts/lesson-curriculum.test.mjs)。件数・節参照・条件付き前提はこれらの検査と文書の対応行を併せて確認する。

今回の変更は文書の照合記録と入口の更新のみ。教材・演習の出力、節・前提・保存形式は変更せず、§8.2 に照らして教材・演習・curriculumRevision は維持する。§9.2 の画面への影響なし。今回の画面実測は行わず、前期の証拠は対象版の記録として引き継ぐ。

## 出典と制作判断

2026-12-23 に [L2 2級レベル表](https://webdesk.jsa.or.jp/pdf/qc/md_4927.pdf) と [M 手法編マトリックス](https://webdesk.jsa.or.jp/pdf/qc/md_4806.pdf) の Ver.20150130.2、p.1 を確認した。L2 の計量値データに基づく検定と推定、M の同欄の6項目と2級の印を照合した。Mの印は公式要求水準を示し、節構成や問題数の指定ではない。教材制作時には [公式対応表](curriculum/SYLLABUS_MAPPING_DRAFT.md) と学習者向け出典を確認し、資料名・版・URL・章節またはページ・確認日・使用目的とクレジットを references に記録する。公式設問や解説を転載せず独自の例題・設問を作る。

1. 目標ごとに学習者が説明・計算・判断する内容を列挙し、節がそれを担うか確認する。予定節IDを維持し、変更が必要なら影響する参照と revision を確認する。
2. 各目標について節内演習で直後の理解を確認し、単元全体で反復する価値がある判断・計算に独立演習カテゴリを採用する。採否、対応目標、理由をモックで記録する。カテゴリ数を固定せず、採用時は [独立演習標準](INDEPENDENT_EXERCISE_STANDARD.md) の登録・生成・初回判定・保存契約に従う。
3. 本文と独立に式を導出し、データ・単位・独立性・正規性・分散仮定、自由度、片側／両側、分位点と裾、近似と丸めを検算する。例題と演習の値を区別し、別解・境界・差や比の向きを確認する。検定結果は帰無仮説の下での証拠として解釈し、信頼区間の意味と区別する。
4. 本文・図・設問・正答・採点・誤答別復習先を同じ条件で照合する。選択肢は唯一の正答、誤答のもっともらしさ、答えの先出しを確認する。誤答の数値だけから原因を断定せず、復習後に再挑戦できるか確認する。
5. モックPRには候補版SHA、採用判断者・日付・理由、未検証事項、引継ぎ担当・対応・検証・受入条件・追跡Issueを記録する。所有者または指定担当の明示採用後に本実装へ進み、構成や導線を変えた場合は再採用を得る。本実装PRでは採用SHAと差分、独立検算・回帰・画面証拠、未実施事項、独立レビューと受入SHAを別に記録する。

各モックで比較する独立演習の候補は次のとおり。採否は各モックの評価で決める。

| 単元 | 候補と反復の判断点 |
|---|---|
| 推定と検定の基礎 | 仮説・結論。p値の誤解と非棄却の意味を異なる場面で判断できるか |
| 母平均 | 方法選択・計算。既知／未知、標準偏差と標準誤差、区間と検定を区別できるか |
| 1母分散 | カイ二乗法。裾と端点、分散と標準偏差の単位を反復して区別できるか |
| 2母分散比 | F法。分子・分母と自由度、比の向き、独立正規標本の条件を確認できるか |
| 2母平均差 | 独立2群の方法選択・計算。pooled / Welch の条件と差の向きを判断できるか |
| 対応データ | 対応差。独立2群との判別、差への変換と差のt法を確認できるか |

節内で十分な理解確認ができ、単元全体での反復目的が重複する候補は独立カテゴリの不採用理由を記録する。

## 前期の証拠と残項目

[#173 公開版記録](https://github.com/painkiller8880888/SfQC/issues/173#issuecomment-7982021603)、[PR #186](https://github.com/painkiller8880888/SfQC/pull/186)、[#161 総括](https://github.com/painkiller8880888/SfQC/issues/161#issuecomment-7982048645) を照合した。ガイドライン付録D/Eの制作評価は既存6・前期5・第2期5の16単元。付録Eは第2期の適用漏れと v1 維持理由を記録する。第3期6単元の統合評価と最終的な維持・改訂判断は #201 で行う。

- PR #186 base `a254ddd1efd65b4f7be090c458be9b3aece97de1`、head `c24aa80e95a7b9a54b1a96f20542663608b9af54`、merge `a18835b8d3e6fb90b3f79ee872829bd5f81987d7`。head と merge の比較は変更0件。[PR CI](https://github.com/painkiller8880888/SfQC/actions/runs/51251583001) 成功、[main Pages Actions](https://github.com/painkiller8880888/SfQC/actions/runs/51262857240) build / deploy 成功。
- 2026-12-23 06:17 UTC、[公開版](https://painkiller8880888.github.io/SfQC/) を Chrome 320px Light で確認。16/18、マップから5単元、標本分布 common/t/chi-square/f、二項・Poisson の狭幅図とグリッド、LLN の変更選択肢を照合した。画面にSHA表示がなく deploy と版固有の表示で照合した。既存の手動完了1/34を保護した。
- 公開版の採点・誤答復習・復帰・テーマ切替は未実施。同一実装ツリーの production preview と自動テストの証拠を [#173](https://github.com/painkiller8880888/SfQC/issues/173#issuecomment-7982021603) に記録した。各本実装で関連回帰を確認し、#201 で公開版の操作を追跡する。
- PR #186 の head の Chrome preview は二項・ポアソンの4条件と操作を確認。残る3単元の4条件、14図・11カテゴリ・復習復帰は影響を照合して先行 `0cade5a1` の証拠を使用。初回判定・25件上限・教材間分離・手動完了・保存復元は自動テストの範囲。[所有者の実機確認](https://github.com/painkiller8880888/SfQC/pull/186#issuecomment-7981747859) は端末・幅・操作別詳細が未記載で、その範囲は特定できない。

## Chrome の検証と証拠

Browser Use で Chrome を使用する。検証用の空の専用プロファイルを用い、公開 origin の既存進捗を変更しない。公開版の保存操作には専用環境を使う。Browser Use で操作できない場合は [AGENTS.md](../AGENTS.md) のブラウザ操作方針に従う。

1. ローカルでは `npm ci`、`npm run dev` を実行し、表示されたURLを開く。production preview は `npm run build` 後に `npm run preview -- --host 127.0.0.1` を実行し、`http://127.0.0.1:4173/SfQC/` を開く。対象SHAと作業ツリー状態を記録する。
2. preview で 1280px / 320px × Light / Dark の4条件を確認する。はみ出し、横スクロール、表・図・コントラスト、軸と表示範囲を目視する。キーボードの可視フォーカスと操作後の対象の可視性、マウス・タッチ、図の操作と初期化を確認する。
3. 該当する場合は「もっと正確に」、事例切替、採点、誤答からの復習・入れ子復帰、再生成、保存を操作する。実画面、タッチエミュレーション、実機タッチ、自動テストを区別し、未実施と追跡先を残す。
4. マージ後は Pages deploy の成功・SHA・URLを確認し、公開版で版固有の表示を照合する。SHA表示がない場合は deploy と表示内容を根拠にする。#201 では前期未実施の採点・誤答復習・復帰・テーマ切替を確認する。
5. PR に対象SHA、URL、日時、Chrome版、環境・端末、幅・テーマ、操作・結果、証拠の所在、未実施・担当・追跡先を記録する。今回の #188 は文書の照合と手順整理で、画面実測は行わない。

## 制作順

#188 の受入後、モック #189・#191・#193・#195・#197・#199 を進める。各モックの明示採用後、#190 の受入から #192・#194、#194 の受入から #196、#192 の受入から #198・#200 へ進む。6本実装の受入後に #201 で統合評価・ガイドライン判断・Pages 公開版受入を行う。各Issueの個別条件を優先する。
