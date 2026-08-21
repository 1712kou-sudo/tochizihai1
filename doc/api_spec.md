# API仕様書：まちの受け皿マップ

**バージョン**：MVP（First Stage提出版）
**バックエンド**：Cloudflare Pages Functions（`functions/api/miss.js` のみ）
**静的データ**：`public/data/` 配下のJSONファイル（fetch で取得）

---

## 全体構成

```
クライアント（ブラウザ）
  │
  ├─ fetch（静的JSON）─────→ public/data/*.json       受け皿・自治体・職業構成比
  │
  └─ fetch（API）──────────→ /api/miss                空振り記録の読み書き
                                 │
                                 └─ Cloudflare KV（本番）
                                    localStorage（デモ）
```

> **デモ環境**：`/api/miss` を呼ばず、すべて `src/lib/missStore.js` 経由で localStorage を使用する。
> **本番環境**：`/api/miss` を経由して Cloudflare KV を読み書きする。

---

## 静的データ（fetch対象JSONファイル）

### GET /data/municipalities.json

自治体マスタ。アプリ起動時に1回だけ取得。

**レスポンス例**
```json
[
  { "code": "13105", "name": "文京区" },
  { "code": "13107", "name": "墨田区" },
  { "code": "13112", "name": "世田谷区" }
]
```

| フィールド | 型 | 説明 |
|---|---|---|
| `code` | string | 全国地方公共団体コード（5桁） |
| `name` | string | 区市町村名 |

---

### GET /data/receptacles.json

受け皿データ一覧。アプリ起動時に1回だけ取得。`scripts/build-data.js` が生成する。

**レスポンス例**
```json
[
  {
    "id": "r0101",
    "name": "○○地域包括支援センター",
    "municipality_code": "13105",
    "category": "地域包括支援センター",
    "field": "見守り・相談窓口のお手伝い",
    "role": "相談受付の補助・電話の見守り・資料整理",
    "address": "東京都文京区本郷5-3-2",
    "lat": 35.7080,
    "lng": 139.7570,
    "source": "D-4",
    "source_name": "社会福祉施設等一覧（東京都福祉局）",
    "frequency_tags": ["週1回", "週2〜3回"],
    "physical_tags": ["軽作業", "座り仕事"],
    "career_tags": ["事務", "専門・技術", "その他"],
    "paid": true,
    "estimated": true
  }
]
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `id` | string | ○ | 一意ID（例: r0101） |
| `name` | string | ○ | 施設・団体名 |
| `municipality_code` | string | ○ | 全国地方公共団体コード |
| `category` | string | ○ | 施設種別（category-tags.jsのキーと対応） |
| `field` | string | ○ | 分野（表示用・平易な言葉） |
| `role` | string | ○ | 想定される役割（表示用） |
| `address` | string | ○ | 住所 |
| `lat` | number | ○ | 緯度 |
| `lng` | number | ○ | 経度 |
| `source` | string | ○ | 出典データID（D-1〜D-5） |
| `source_name` | string | ○ | 出典データ名称（画面表示用） |
| `frequency_tags` | string[] | ○ | 対応頻度タグ。選択肢: `週1回` `週2〜3回` `月に数回` `不定期` |
| `physical_tags` | string[] | ○ | 対応体力タグ。選択肢: `平気` `軽作業` `座り仕事` |
| `career_tags` | string[] | ○ | 対応職歴タグ。選択肢: `事務` `専門・技術` `販売・接客` `製造・技能` `その他` |
| `paid` | boolean | ○ | 報酬（謝礼含む）の有無 |
| `estimated` | boolean | ○ | タグが施設種別からの推定値かどうか |

**タグのマッチングルール**
- `frequency_tags` に検索条件の frequency が含まれていれば一致
- `physical_tags` に検索条件の physical が含まれていれば一致
- `career_tags` に検索条件の career が含まれていれば一致
- 3条件すべてAND一致したレコードのみ返す

---

### GET /data/career-ratio/{code}.json

国勢調査由来の職業経歴構成比。`{code}` は自治体コード（例: `13105`）。

**レスポンス例**
```json
{
  "code": "13105",
  "name": "文京区",
  "source_note": "国勢調査（令和2年）・全年齢の職業構成比による推計",
  "ratio": [
    { "career": "事務",      "value": 32.4 },
    { "career": "専門・技術", "value": 24.1 },
    { "career": "販売・接客", "value": 16.8 },
    { "career": "製造・技能", "value": 10.2 },
    { "career": "その他",    "value": 16.5 }
  ]
}
```

| フィールド | 型 | 説明 |
|---|---|---|
| `code` | string | 自治体コード |
| `name` | string | 区市町村名 |
| `source_note` | string | 出典・注釈（画面に表示） |
| `ratio[].career` | string | 職歴区分（career_tagsと同一の値） |
| `ratio[].value` | number | 構成比（%）。小数点1桁 |

---

## APIエンドポイント（Cloudflare Pages Functions）

### POST /api/miss — 空振りカウントを加算する

検索結果が0件だったとき、条件の組み合わせのカウントを1増やす。

**リクエスト**

```
POST /api/miss
Content-Type: application/json
```

```json
{
  "municipality_code": "13105",
  "frequency": "週2〜3回",
  "physical": "座り仕事",
  "career": "事務"
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `municipality_code` | string | ○ | 自治体コード（5桁） |
| `frequency` | string | ○ | 活動頻度タグ |
| `physical` | string | ○ | 体力区分タグ |
| `career` | string | ○ | 職歴区分タグ |

**KVキー形式**
```
miss:{municipality_code}:{frequency}:{physical}:{career}
例: miss:13105:週2〜3回:座り仕事:事務
```

**KV値形式**
```json
{ "count": 48, "last": "2026-08-23T10:12:00Z" }
```

**レスポンス（成功）**
```
HTTP 200 OK
Content-Type: application/json
```
```json
{ "count": 48 }
```

| フィールド | 型 | 説明 |
|---|---|---|
| `count` | number | 加算後の累計件数 |

**レスポンス（バリデーションエラー）**
```
HTTP 400 Bad Request
```
```json
{ "error": "municipality_code, frequency, physical, career は必須です" }
```

**レスポンス（サーバーエラー）**
```
HTTP 500 Internal Server Error
```
```json
{ "error": "Internal server error" }
```

---

### GET /api/miss — 空振り記録を取得する

指定した自治体の空振り記録を件数の多い順に返す。

**リクエスト**

```
GET /api/miss?municipality_code=13105
```

| クエリパラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `municipality_code` | string | ○ | 自治体コード（5桁） |

**レスポンス（成功）**
```
HTTP 200 OK
Content-Type: application/json
```
```json
{
  "municipality_code": "13105",
  "records": [
    {
      "frequency": "週2〜3回",
      "physical": "座り仕事",
      "career": "事務",
      "count": 47,
      "last": "2026-08-22T09:00:00Z"
    },
    {
      "frequency": "週2〜3回",
      "physical": "座り仕事",
      "career": "専門・技術",
      "count": 31,
      "last": "2026-08-21T14:30:00Z"
    }
  ]
}
```

| フィールド | 型 | 説明 |
|---|---|---|
| `municipality_code` | string | 自治体コード |
| `records` | array | 空振り記録の配列（count 降順） |
| `records[].frequency` | string | 活動頻度タグ |
| `records[].physical` | string | 体力区分タグ |
| `records[].career` | string | 職歴区分タグ |
| `records[].count` | number | 累計件数 |
| `records[].last` | string | 最終記録日時（ISO 8601） |

**レスポンス（バリデーションエラー）**
```
HTTP 400 Bad Request
```
```json
{ "error": "municipality_code は必須です" }
```

---

## バリデーション仕様

### タグ値の許容範囲

| フィールド | 許容値 |
|---|---|
| `municipality_code` | `13105` / `13107` / `13112` |
| `frequency` | `週1回` / `週2〜3回` / `月に数回` / `不定期` |
| `physical` | `平気` / `軽作業` / `座り仕事` |
| `career` | `事務` / `専門・技術` / `販売・接客` / `製造・技能` / `その他` |

範囲外の値はサーバー側で `400` を返す。

---

## デモモードとの対応

| 本番（KV経由） | デモ（localStorage） |
|---|---|
| `POST /api/miss` | `missStore.incrementMiss(conditions)` |
| `GET /api/miss?municipality_code=xxx` | `missStore.getMissesByMunicipality(code)` |
| KVキー: `miss:13105:週2〜3回:座り仕事:事務` | localStorageキー: 同形式 |
| KV値: `{ count, last }` | localStorage値: 同形式 |

---

## 個人情報に関する方針

- 保存するのは**条件の組み合わせとカウントのみ**
- 相談者の氏名・住所・年齢・その他個人を特定できる情報は**一切保存しない**
- この方針はプレゼンでも明言する
