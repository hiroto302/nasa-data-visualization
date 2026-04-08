# Artemis II Trajectory Visualization

Three.js + NASA データを使用した、アルテミスII ミッションの自由帰還軌道（Free-Return Trajectory）を3Dで可視化するインタラクティブデモ。

## Demo

![Overview](https://github.com/hiroto302/nasa-data-visualization/raw/main/artemis-overview-final.png)

## Features

- **3D 地球** - NASA Blue Marble 衛星画像テクスチャ
- **3D 月** - NASA Lunar Reconnaissance Orbiter (LRO) 撮影テクスチャ
- **アルテミスII 軌道** - CatmullRomCurve3 で近似した自由帰還軌道
- **宇宙船アニメーション** - GSAP タイムラインで軌道上を移動
- **ミッションフェーズラベル** - Launch, TLI, Outbound Coast, Lunar Flyby, Return Coast, Splashdown
- **星空背景** - 2500個のランダム生成ポイント
- **GUI コントロール** (lil-gui)
  - Play / Pause
  - 再生速度調整
  - ラベル表示切替
  - カメラプリセット（Overview / Earth Close-up / Moon Close-up）
- **OrbitControls** - マウスドラッグで自由にカメラ回転・ズーム

## Tech Stack

| ライブラリ | 用途 |
|---|---|
| [Three.js](https://threejs.org/) | 3D レンダリング |
| [GSAP](https://greensock.com/gsap/) | アニメーション |
| [lil-gui](https://lil-gui.georgealways.com/) | デバッグ GUI |
| [Vite](https://vitejs.dev/) | ビルドツール + dev サーバー |
| vite-plugin-glsl | GLSL シェーダーサポート |

## NASA Data Sources

| データ | ソース |
|---|---|
| 地球テクスチャ | [NASA Blue Marble](https://visibleearth.nasa.gov/) (via three-globe) |
| 月テクスチャ | [NASA LRO / CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) |

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
  index.html        # エントリポイント
  main.js           # シーン構築・アニメーション・GUI
  trajectory.js     # アルテミスII 軌道カーブ定義
  labels.js         # CSS2DRenderer ベースのラベル生成
  style.css         # スタイリング
static/
  earth.jpg         # NASA Blue Marble テクスチャ
  moon.jpg          # NASA LRO 月テクスチャ
```

---

## Claude Code で再現する方法

このプロジェクトは Claude Code との対話で作成されました。以下のプロンプトを順に入力することで、同様のプロジェクトを再現できます。

### Step 0: プロジェクトの初期化

Vite + Three.js のプロジェクトを事前に作成しておく:

```bash
npm create vite@latest nasa_data_visualization -- --template vanilla
cd nasa_data_visualization
npm install three gsap lil-gui
npm install -D vite-plugin-glsl vite-plugin-restart
```

### Step 1: アイデア出し

```
ここでは データビジュアライゼーションのアプリを threejs を組み合わせて作成することを目指している！
そこで nasa が確か色々な データ情報を提供してくれていたと思う。それを使用したいなと。
特にいま、アルテミス計画が実現している。月のテクスチャを提供してくれていたりしたよね。
どんな面白いものが作れると思う？20分で簡単に作れるデモのようなものでもいい
```

> Claude が NASA API・テクスチャリソースを調査し、4つのデモ案を提案してくれる。

### Step 2: 方向性の選択

```
課題がData Visualizationというものだから、2番が一番いいかな？？？
月にこだわらず、地球上の上を飛ぶ衛星を写すとかでもいいのかな？
```

> Data Visualization 課題に最適な方向性を再提案してくれる。

### Step 3: 具体的なデモの選択

```
地球-月+アルテミス軌道
```

> 選択した方向性で詳細な実装プランを設計・提示してくれる。

### Step 4: 実装

プランを承認すると、Claude Code が以下を自動で実装:

- `src/index.html` - canvas + ラベルオーバーレイ
- `src/style.css` - フルスクリーン canvas スタイル
- `src/main.js` - Three.js シーン全体
- `src/trajectory.js` - 軌道カーブ定義
- `src/labels.js` - CSS2D ラベル
- NASA テクスチャのダウンロード（CORS 対策としてローカル保存）

### Step 5: 見た目の調整

```
月や地球が見にくいから、もう少し環境光を強くして見やすくしたい
```

```
なんか光に依存しないマテリアル設定とかなかったけ？
```

> `MeshStandardMaterial` → `MeshBasicMaterial` に変更し、テクスチャが均一に明るく表示されるように。

### Step 6: Git & GitHub

```
現在の実装を gh コマンドで push & commit してください！
リモートリポジトリもないから、それも作成して commit & push してください。
```

> git init → commit → `gh repo create` → push まで自動実行。

### Tips

- **Plan Mode** を使うと、実装前に設計を確認・承認できる
- Claude Code は **Playwright** でブラウザを開いてスクリーンショットを撮り、見た目を確認しながら調整できる
- テクスチャの CORS エラーが出た場合、ローカルにダウンロードするのが確実
- `MeshBasicMaterial` は光源に依存しないので、宇宙空間のような暗いシーンでもテクスチャがはっきり見える

---

## License

NASA imagery and data are in the public domain. Code is MIT licensed.
