# システム設計書：まちの受け皿マップ

## 1. システム概要

シルバー人材センター・地域包括支援センターの**窓口担当者が使う**Webツール。

- 高齢者と一緒に画面を見ながら条件（区・頻度・体力・職歴）を入力し、区内の受け皿（活動先）を提示する
- 該当0件だったとき、その条件の組み合わせを記録する（空振り記録）
- 溜まった空振りデータが「この区に足りない受け皿」の開拓リストになる

---

## 2. アクター

| アクター | 役割 |
|---|---|
| 窓口担当者（主ユーザー） | シルバー人材センター・地域包括支援センター職員。ツールの操作者 |
| 高齢者 | 窓口の相談者。画面は見るが操作しない |
| 高齢福祉課・社協職員（副ユーザー） | 空振りダッシュボードを施策立案に使う |

---

## 3. ユースケースと機能要件（MVP）

### モードA：さがす（窓口モード）

| 機能ID | 機能名 | 説明 |
|---|---|---|
| F-01 | 条件入力 | 4問（区／活動頻度／体力／職歴）をフォームで入力 |
| F-02 | 受け皿の提示 | 条件に合う受け皿をカード表示（名称・分野・役割・住所・報酬有無） |
| F-03 | 地図表示 | Leaflet + OSMで受け皿をピン表示 |
| F-04 | ゼロ件時の空振り記録 | 0件のとき条件の組み合わせをKVにカウント保存（心臓部） |
| F-05 | 印刷用表示 | 検索結果をブラウザ印刷できる形に整形 |

### モードB：ひらく（開拓モード）

| 機能ID | 機能名 | 説明 |
|---|---|---|
| F-11 | 空振りランキング | 見つからなかった条件を件数順に表示。区で絞り込み可 |
| F-12 | 受け皿の分布グラフ | 分野別・条件別の受け皿数を棒グラフ表示 |
| F-13 | 職業経歴とのつき合わせ | 国勢調査の職業構成比と受け皿の分布を並列比較 |
| F-14 | CSV書き出し | 空振りランキング・受け皿一覧をCSVダウンロード |

---

## 4. データモデル（論理ER図）

```mermaid
erDiagram

    Municipality {
        string code PK "例：13105（文京区）"
        string name "区市町村名"
    }

    DataSource {
        string id PK "D-1, D-2 ... D-8"
        string name "データセット名称"
        string url "公開URL"
        string note "備考・利用条件"
    }

    FacilityCategory {
        int id PK
        string name "施設種別名 例：地域包括支援センター"
        string field "分野（表示用） 例：見守り"
        string role "想定される役割 例：訪問の同行"
        string frequency_tags "対応頻度タグ（カンマ区切り）"
        string physical_tags "対応体力タグ（カンマ区切り）"
        string career_tags "対応職歴タグ（カンマ区切り）"
        boolean paid "報酬の有無"
    }

    Receptacle {
        string id PK "例：r0001"
        string name "施設・団体名"
        string municipality_code FK "区コード"
        int category_id FK "施設種別"
        string source_id FK "出典データID"
        string field "分野（表示用）"
        string role "想定される役割"
        string address "住所"
        float lat "緯度"
        float lng "経度"
        string frequency_tags "対応頻度タグ（週1回,週2-3回,月に数回,不定期）"
        string physical_tags "対応体力タグ（平気,軽作業,座り仕事）"
        string career_tags "対応職歴タグ（事務,専門技術,販売接客,製造技能,その他）"
        boolean paid "報酬の有無"
        boolean estimated "タグが推定値かどうか"
    }

    MissRecord {
        string municipality_code FK "区コード"
        string frequency "活動頻度 例：週2-3回"
        string physical "体力区分 例：座り仕事"
        string career "職歴区分 例：事務"
        int count "空振りカウント"
        datetime last_recorded_at "最終記録日時"
    }

    CareerRatio {
        string municipality_code FK "区コード"
        string career "職業区分 例：事務"
        float value "構成比（%） 例：28.4"
        string source_note "出典・注釈"
    }

    Municipality ||--o{ Receptacle : "に存在する"
    Municipality ||--o{ MissRecord : "の空振り記録"
    Municipality ||--o{ CareerRatio : "の職業経歴構成比"
    DataSource ||--o{ Receptacle : "出典"
    FacilityCategory ||--o{ Receptacle : "種別"
```

---

## 5. エンティティ詳細

### Municipality（区市町村）
- 全62区市町村を保持するが、**MVPは3区のみ対応**
- `municipalities.json` として静的JSONで管理

### DataSource（データ出所）
- D-1〜D-8 の7種類（要件定義書7-1参照）
- 各受け皿カードに出典を表示するためのマスタ

### FacilityCategory（施設種別マスタ）
- `src/data/category-tags.js` に相当
- 40〜60種別の施設名に対して、表示用の分野・役割・マッチングタグを定義
- チームで手作りする「最大のリスクを抱えた設計判断」

### Receptacle（受け皿）
- `public/data/receptacles.json` に相当
- `build-data.js` がCSVを読み込み、FacilityCategoryの対応表を適用して生成
- `estimated: true` のレコードには「推定」バッジを表示

### MissRecord（空振り記録）
- **Cloudflare KV で管理**（唯一の書き込みデータ）
- キー形式：`miss:{municipality_code}:{frequency}:{physical}:{career}`
- 値：`{ "count": 47, "last": "2026-08-23T10:12:00Z" }`
- **個人情報は一切保存しない。保存するのは条件の組み合わせとカウントのみ**

### CareerRatio（職業経歴構成比）
- 国勢調査（D-6）から算出
- `public/data/career-ratio/{municipality_code}.json` として静的JSONで管理
- F-13「受け皿の分布 vs 区内シニアの職業経歴」の比較に使用

---

## 6. 条件タグの値一覧

| タグ種別 | 選択肢 | 選択数 |
|---|---|---|
| 活動頻度 (frequency) | 週1回 / 週2〜3回 / 月に数回 / 不定期 | 1つ |
| 体力区分 (physical) | 平気 / 軽作業 / 座り仕事 | 1つ |
| 職歴区分 (career) | 事務 / 専門・技術 / 販売・接客 / 製造・技能 / その他 | **1つ（確定）** |

> **確定 2026-08-22**：職歴は1つだけ選択。受け皿側のcareer配列にその職歴が含まれていればマッチ。

## 7. 対象区（確定）

| 区名 | 区コード |
|---|---|
| 文京区 | 13105 |
| 墨田区 | 13107 |
| 世田谷区 | 13112 |

> **確定 2026-08-22**：プロトタイプはこの3区で進める。

---

## 7. データフロー

```
【開発時・1回だけ】
raw/（各区CSV・全都CSV）
  → scripts/build-data.js（papaparse + iconv-lite）
  → category-tags.js の対応表を適用してタグ付け
  → public/data/receptacles.json / municipalities.json / career-ratio/*.json
  → Gitにコミット・同梱

【実行時】
ブラウザ
  ├─ fetch → 同梱JSON（受け皿・自治体・職業構成比）
  └─ Pages Functions (functions/api/miss.js)
       ├─ GET → Cloudflare KV → 空振りランキングを返す
       └─ POST → Cloudflare KV → 空振りカウントを加算する
```

---

## 8. 未確認事項（設計上のリスク）

| # | 確認事項 | 影響 | 状態 |
|---|---|---|---|
| R-1 | 対象3区が介護サービス事業所一覧・公共施設一覧・子育て施設一覧を実際に公開しているか | 受け皿データの骨格が変わる | **要確認** |
| R-2 | 国勢調査D-6で年齢別×職業別の内訳が取れるか | 全年齢構成比で代用し画面に明記 | **確定（代用許容）** |
| R-3 | FacilityCategoryのタグ対応表（40〜60種別） | マッチング精度の全てがここにかかる | **着手済（src/data/category-tags.js）** |
| R-4 | D-8（シルバー人材センター連合統計）の利用可否 | プレゼン資料の出典表記に影響。アプリ機能には使わない | 要確認 |
