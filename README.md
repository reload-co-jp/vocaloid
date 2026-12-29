# ボカロアーカイブ

ボーカロイド動画を視聴しながら、ボカロ文化の歴史を振り返り、新しい楽曲やクリエイターを発見できるメディア。

- URL: https://vocaloid.reload.co.jp
- MVP 対象: 2007〜2026年 / VOCALOID 中心 / ニコニコ動画・YouTube の公式埋め込み

## 技術スタック

- Next.js 16（App Router / Static Export）+ React 19 + TypeScript
- データ: JSON（`data/`）、特集記事: MDX（`content/specials/`）
- テスト: Vitest（データの参照整合性チェックを含む）

## ページ構成

| パス                     | 内容                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `/`                      | TOP（年代別入口・おすすめ楽曲・特集）                                                                    |
| `/history/`              | 歴史年表                                                                                                 |
| `/era/[year]/`           | 年代ごとの楽曲一覧・傾向・出来事・ボカロP                                                                |
| `/song/`                 | 楽曲データベース（年代別ページへの入口）                                                                 |
| `/song/year/[year]/`     | 旧 URL。`/era/[year]/` へ転送                                                                            |
| `/song/[id]/`            | 楽曲情報・動画・有名なカバー・収録ゲーム・披露されたライブ・収録CD・タイアップ・関連する出来事・関連楽曲 |
| `/producer/`             | ボカロP図鑑（活動開始年別ページへの入口）                                                                |
| `/producer/year/[year]/` | 活動開始年ごとのボカロP一覧                                                                              |
| `/producer/[id]/`        | プロフィール・活動データ・全曲の連続再生・代表曲・派生動画・特集・関連クリエイター                       |
| `/genre/`                | ジャンル一覧                                                                                             |
| `/genre/[id]/`           | ジャンルの説明・ランダムプレイリスト・楽曲一覧（60曲ごとに `page/[n]/` へ分割）                          |
| `/genre/[id]/producer/`  | ジャンルごとのボカロP一覧                                                                                |
| `/voicebank/`            | 歌声別一覧                                                                                               |
| `/voicebank/[id]/`       | 歌声ライブラリの説明・定番曲・デュエット曲・楽曲一覧（60曲ごとに `page/[n]/` へ分割）                    |
| `/ranking/`              | 人気曲ランキング（歌ってみた・踊ってみたなどの件数順）と年ごとの人気曲                                   |
| `/ranking/[kind]/`       | カテゴリ別の人気曲 TOP100                                                                                |
| `/theme/[id]/`           | 目的・気分別のおすすめ曲（選曲理由つき）                                                                 |
| `/concert/[id]/`         | マジカルミライの開催年ごとのセットリスト                                                                 |
| `/game/[id]/`            | ゲームの収録曲一覧。プロセカはユニット別の書き下ろし曲 `/game/project-sekai/[unit]/` も                  |
| `/report/[id]/chart.png` | ボカロ白書のグラフ画像                                                                                   |
| `/duet/`                 | デュエット曲の組み合わせ一覧                                                                             |
| `/duet/[id]/`            | 2人の歌声によるデュエット曲の一覧                                                                        |
| `/special/`              | 特集一覧                                                                                                 |
| `/special/[slug]/`       | 特集記事（MDX）                                                                                          |
| `/playlist/`             | マイ再生リスト（追加した曲の連続再生。ブラウザの localStorage に保存）                                   |
| `/search/`               | 曲とボカロPの検索（`/search-index.json` を読み込みブラウザ上で検索）                                     |
| `/sitemap.xml` ほか      | SEO 用のサイトマップ・robots.txt                                                                         |

## ディレクトリ構成

```
.
├── app/                  # ページ（表示ロジック）
├── components/           # UI コンポーネント
├── content/specials/     # 特集記事（MDX）
├── data/                 # 楽曲・動画・ボカロP・出来事・年代（JSON）
│   ├── songs.json
│   ├── videos.json
│   ├── covers.json
│   ├── producers.json
│   ├── events.json
│   ├── genres.json
│   ├── games.json
│   ├── concerts.json
│   ├── albums.json
│   ├── tieups.json
│   ├── themes.json       # 目的・気分別の選曲
│   ├── song-notes.json   # 主要曲の詳しい解説
│   ├── report-2026.json  # ボカロ白書2026の集計結果（scripts/build-report.mjs で生成。公開後は値を固定）
│   ├── video-stats.json  # 本家動画の再生数・長さ（scripts/fetch-video-stats.mjs で更新）
│   ├── voicebanks.json
│   ├── duets.json
│   └── eras.json
├── lib/
│   ├── types.ts          # データの型定義
│   ├── data.ts           # データ取得・相互リンク・整合性チェック
│   ├── format.ts         # 日付・動画 URL の整形
│   └── specials.ts       # MDX 特集の読み込み
└── mdx-components.tsx    # MDX 内で使えるコンポーネント
```

## データの追加方法

データを追加するだけでページが自動生成されます。追加後は `pnpm test` で参照整合性（存在しない ID の参照、日付形式、動画の有無など）を確認してください。

- **ID** は英小文字・数字・ハイフンのみ（URL に使われます）
- **日付** は `YYYY-MM-DD` / `YYYY-MM` / `YYYY` のいずれか

### 楽曲（`data/songs.json`）

```json
{
  "id": "melt",
  "title": "メルト",
  "producerIds": ["ryo"],
  "date": "2007-12-07",
  "voicebanks": ["初音ミク"],
  "genres": ["ポップ", "ロック"],
  "description": "楽曲の解説",
  "descriptionSource": "https://example.com/article",
  "relatedSongIds": ["world-is-mine"],
  "featured": true
}
```

`genres` は1つ以上、重複なしで書きます。新しいジャンルを使うときは `data/genres.json` に `id`（URL に使用）と `name` を追加してください（未定義のジャンルはテストで検出）。`description`（ジャンル自体の説明）は必須で、`vocaloid`（ボカロとの関係）は書くことがある場合だけ添えます。どちらも `/genre/[id]/` の1ページ目に表示されます。ジャンルの説明を調べて書いたときは `descriptionSource` に出典 URL を記録してください。`description` を紹介記事などで調べて書いたときは、出典 URL を `descriptionSource` に添えてください（任意。楽曲解説に出典リンクが表示されます）。文章はそのまま引用せず、自分の言葉でまとめます。

`quote` を書くと、楽曲解説に投稿者による動画説明文からの引用が出典リンク付きで表示されます（任意）。

```json
"quote": {
  "text": "最高速、最高圧縮の別れの歌。",
  "videoId": "sm2937784"
}
```

- `text` は説明文から**原文どおり**に短く抜き出す（要約・改変しない）。引用はあくまで解説（`description`）の補足として使う
- `videoId` は `videos.json` の `id`（同じ楽曲の動画であること）

下ネタ・性的な表現を含む楽曲には `explicit: true` を付けます（任意）。楽曲カードと楽曲ページに「下ネタ注意」が表示され、一覧の動画サムネイルはぼかして表示されます。`explicit` の楽曲は `featured` にできません（テストで検出）。

`featured: true` の楽曲は TOP の「おすすめ楽曲」に表示されます。関連楽曲は `relatedSongIds` → 他の曲からの参照 → 同じボカロPの曲 → 同年の曲 の順に自動補完されます。

### 動画（`data/videos.json`）

楽曲とは別データで管理し、1曲に複数の動画を紐付けられます（`songId` で参照）。

```json
{
  "id": "sm1715919",
  "songId": "melt",
  "platform": "niconico",
  "videoId": "sm1715919",
  "kind": "original",
  "label": "オリジナル投稿",
  "publishedAt": "2007-12-07"
}
```

- `platform`: `niconico` | `youtube`
- `kind`: `original`（本家投稿）| `official`（公式の別アップロード）| `alternate`（別バージョン）
- `thumbnailUrl`（任意・ニコニコ動画のみ）: サムネイル画像の URL。新しめの動画はサムネイル URL にハッシュが付き動画 ID から組み立てられないため、`https://ext.nicovideo.jp/api/getthumbinfo/<動画ID>` の `thumbnail_url` を記録する（末尾に `.M` を付けた 320×180 の大サイズが取得できる場合はそちらを使う）。省略時は動画 ID から組み立てた URL を使う

### 派生動画（`data/derivatives.json`）

楽曲ごとの「歌ってみた」「演奏してみた」「踊ってみた」「MMD」「アンサーソング」の件数と、再生数上位の動画を記録します。楽曲ページの「DERIVATIVES」セクションと、特集記事の `<DerivativeRanking kind="utattemita" />` で使われます。手で編集せず、スクリプトで生成してください。

```sh
node scripts/fetch-derivatives.mjs          # 全曲を集計（1時間ほどかかります）
node scripts/fetch-derivatives.mjs melt     # 指定した楽曲だけ更新
node scripts/fetch-derivatives.mjs --resume # 中断後、未集計の楽曲だけ集計
```

- 集計元はニコニコ動画の公開 API（スナップショット検索 API・`getthumbinfo`・コンテンツツリー API）。YouTube の派生動画は含みません
- 楽曲タグは、曲名と本家動画のタグから候補を作り、「候補タグ AND 歌ってみた」の件数が最も多いものを採用します。「曲名(ボカロP名)」のように同名曲と区別されたタグが十分に使われている場合はそちらを優先します
- 各カテゴリの件数は「楽曲タグ AND カテゴリタグ」のタグ完全一致検索の件数です。アンサーソングは、楽曲タグが付きタイトルかタグに「アンサー」を含む動画と、タイトルに曲名と「アンサー」を含む動画を合わせたものです
- `treeChildren` は本家動画を親作品としてコンテンツツリーに登録している子作品の数です
- 派生動画は投稿者以外による動画のため、ここでは埋め込みはせずリンクのみ掲載します（有名なカバーだけは次の `covers.json` で埋め込みます）

### 有名なカバー（`data/covers.json`）

楽曲ページの「COVERS」セクションで視聴できるカバー動画（歌ってみた）です。サムネイルを押すと公式の埋め込みプレーヤーを読み込みます。

```sh
node scripts/fetch-covers.mjs           # 全曲のニコニコ動画のカバーを更新（20分ほどかかります）
node scripts/fetch-covers.mjs melt      # 指定した楽曲だけ更新
node scripts/fetch-covers.mjs --youtube # YouTube の動画の情報だけ補完・確認
```

- **ニコニコ動画**: `derivatives.json` の楽曲タグと「歌ってみた」タグが付いた1万再生以上の動画から、再生数の多い順に最大3件（投稿者の重複なし）を自動で選びます。タイトルに曲名がない動画、メドレー・替え歌・踊ってみたなど、埋め込みが許可されていない動画は除きます
- **YouTube**: 手で選びます。`songId`・`platform`（`youtube`）・`videoId` だけを書いた項目を `items` に追加して `--youtube` を実行すると、題名とチャンネル名が補完されます。歌い手本人または公式チャンネルの投稿だけを選び、転載は載せないでください

### ボカロP（`data/producers.json`）

`relatedProducerIds` は片方に書けば双方向に表示されます。

`genres`（作風・ジャンル）は紹介記事や百科事典などで調べたものを書き、出典 URL を `genresSource` に必ず添えてください。省略したボカロPは、ページ上で掲載曲のジャンルの集計を表示します。

`style`（作風・楽曲の傾向）は、発表してきた曲の傾向を紹介記事などから要約して書き、出典 URL を `styleSource` に必ず添えてください。文章はそのまま引用せず、自分の言葉でまとめます。

ジャンル別のボカロP一覧（`/genre/[id]/producer/`）には、そのジャンルの楽曲を掲載しているか、`genres` に `genres.json` と同じ名前が書かれているボカロPを、該当曲数の多い順に掲載します。

### 出来事（`data/events.json`）・年代（`data/eras.json`）

出来事は `songIds` / `producerIds` で楽曲・ボカロPと紐付けます。新しい年代を追加する場合は `eras.json` に年を追加すると、ERA ページ・年表・一覧に反映されます（その年の楽曲・出来事も追加してください）。

`eras.json` の `songTrend` は `/era/[year]/` に、`producerTrend` は `/producer/year/[year]/` に「傾向と特徴」として表示されます。その年に楽曲・活動を始めたボカロPがいる場合は必須です（テストで検出）。ジャンルと音声ライブラリの曲数は掲載データから自動で集計されるため、文章には具体的な曲数を書かないでください。

### 歌声（`data/voicebanks.json`）・デュエット（`data/duets.json`）

`/voicebank/[id]/` と `/duet/[id]/` のページになります。検索から直接訪れる人に向けたページのため、内容の薄いページを増やさないよう、掲載曲が5曲以上あるものだけを追加します（テストで検出）。

- `voicebanks.json` の `name` は `songs.json` の `voicebanks` に書く名前と一致させる。`description` に製品・キャラクターの説明、`songTrend` に掲載曲の傾向を書き、調べて書いたときは `descriptionSource` に出典 URL を記録する
- `duets.json` の `voicebankIds` は `voicebanks.json` の `id` を2つ書く。対象になるのはその2人だけが歌う曲で、3人以上の曲は含まない
- 「定番曲」は `derivatives.json` の「歌ってみた」の件数から自動で選ばれる
- 曲数は自動で集計されるため、文章には具体的な曲数を書かない

### ゲームの収録曲（`data/games.json`）

ボカロ曲を収録しているゲームの情報と、収録曲の一覧です。特集記事の `<GameSongs id="project-sekai" />` で一覧を表示し、楽曲ページには「収録ゲーム」として特集へのリンクを表示します。

- `groups` は追加された年や追加コンテンツごとの収録曲。`title` / `credit` はゲーム内の表記で書く
- 当サイトに掲載している楽曲は `songId` で紐付ける（別ミックスも同じ楽曲として扱う）。掲載していない曲やボカロ以外の曲は省略する
- `original` は書き下ろし楽曲、`unit` は担当するゲーム内のユニット
- `source` に収録曲の出典 URL、`asOf` に調べた日を記録し、曲を追加したら更新する
- `specialSlug` は一覧を載せた特集記事のファイル名（記事に `<GameSongs>` がないとテストで検出）

### ライブのセットリスト（`data/concerts.json`）

「マジカルミライ」の開催年ごとの会場・テーマソング・セットリストです。特集記事の `<ConcertSetlists />` で一覧を、`<MostPerformedSongs />` で披露回数の多い曲を表示し、楽曲ページには披露された年を特集へのリンクとして表示します。

- `setlists` は歌われた順に書く。公演地で曲目が大きく違う年だけ `label` を付けて分ける
- `title` は披露されたときの曲名、`songId` は掲載している楽曲（別バージョンも同じ楽曲として扱う）
- 日替わり曲など一部の公演だけで歌われた曲は `note` に公演日を、アンコールは `encore: true` を書く
- `source` にセットリストの出典 URL、`officialUrl` に曲目を掲載している Blu-ray / DVD の公式サイトを記録する

### CD の収録曲（`data/albums.json`）

ボカロ曲を収録した市販の CD と、その収録曲です。特集記事の `<AlbumTracks kind="compilation" />`・`<AlbumTracks kind="artist" />` で一覧を、`<MostReleasedSongs />` で多くの CD に収録された曲を表示し、楽曲ページには「収録CD」として特集へのリンクを表示します。

- `kind` は `compilation`（複数のボカロPの曲を集めた CD）か `artist`（ボカロP自身の作品）
- `tracks` は CD の収録順に書く。特典の DVD は含めない
- `title` は CD での曲名、`songId` は掲載している楽曲（リミックスや別バージョンも同じ楽曲として扱う）。掲載していない曲とインストゥルメンタルは `songId` を省略する
- `source` に収録曲の出典 URL を記録する

### タイアップ（`data/tieups.json`）

企業・商品・作品などのために作られた曲や、CM・主題歌に使われた曲の一覧です。特集記事「タイアップで生まれたボカロ曲」の `<TieupSongs category="product" />` などで一覧を表示し、楽曲ページには「タイアップ」として特集へのリンクを表示します。

- `category` は `product`（商品・企業）・`place`（地域・施設）・`game`（ゲーム）・`media`（アニメ・漫画・番組など）・`racing`（モータースポーツ）
- `client` はタイアップ先の名前、`songs` は発表順に書く。`note` には実施年や担当キャラクターなどを短く書く（任意）
- `source` にはタイアップを確認できるページ（作者や公式による動画の説明文、発表記事など）の URL を記録する
- 「初音ミク Project DIVA」「プロセカ」の書き下ろし曲と、「マジカルミライ」「SNOW MIKU」などボカロのイベントのテーマソングは含めない

### 特集記事（`content/specials/*.mdx`）

ファイル名がそのまま URL（`/special/[ファイル名]/`）になります。メタデータは `export const metadata` で記述します。

```mdx
export const metadata = {
  title: "記事タイトル",
  description: "記事の概要",
  date: "2026-12-14",
  relatedSongIds: ["melt"],
  relatedProducerIds: ["ryo"],
}

## 見出し

本文。`<SongVideo id="melt" />` で楽曲の動画を、`<SongLink id="melt" />` で楽曲カードを埋め込めます。
```

## SEO

- **メタデータ**: 全ページで title / description（120字に丸める）/ canonical / OGP / Twitter Card（`summary_large_image`）を `lib/seo.ts` の `pageMetadata()` で統一して出力
- **OGP 画像**: 各ページの `og.png`（`app/**/og.png/route.tsx`）をビルド時に生成。日本語は Google Fonts から必要な文字だけのサブセットを取得し、取得できない場合は英字のみの画像にフォールバック
- **構造化データ（JSON-LD）**: WebSite / BreadcrumbList / MusicRecording + VideoObject / ProfilePage + Person / CollectionPage + ItemList / Article
- **その他**: `sitemap.xml`、`robots.txt`、`manifest.webmanifest`、favicon（`app/icon.svg`）

公開後は Google Search Console にサイトを登録し、`https://vocaloid.reload.co.jp/sitemap.xml` を送信してください。

## 外部コンテンツの扱い

- 動画は各プラットフォームの公式埋め込み（`embed.nicovideo.jp` / `youtube-nocookie.com`）のみを利用し、動画ファイルやサムネイル画像は保持しません。
- 掲載する動画は投稿者本人（カバーは歌い手本人）または公式チャンネルによるものを選んでいます。追加時も、埋め込みが許可されている公式投稿かを確認してください。

## スクリプト

| コマンド         | 説明                                 |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | 開発サーバーを起動                   |
| `pnpm build`     | 静的サイトをビルド（`/out` に出力）  |
| `pnpm test`      | テスト（データ整合性チェックを含む） |
| `pnpm lint`      | ESLint を実行                        |
| `pnpm typecheck` | TypeScript の型チェック              |
| `pnpm format`    | Prettier でコードをフォーマット      |

## デプロイ

main ブランチへの push で GitHub Pages に自動デプロイされます。独自ドメイン `vocaloid.reload.co.jp` を利用するため `basePath` は設定していません。リポジトリの **Settings → Pages** で Custom domain を設定し、DNS に `CNAME` レコード（`<owner>.github.io`）を追加してください。
