# Software Design Document (SDD)
## Overview
本プロジェクトは、ローカルLLMをコアとして「人間同様の思考ループと記憶領域を持ち、自律的に状況を判断して振る舞うバディ（疑似知性）」を構築し、その成長過程を観察・育成するためのソフトウェアです。

## Architecture
本システムは、関心の分離に基づき3層のモジュール構造を採用しています。

### 1. Input Layer (Sensors & Pipeline)
- 外部（ファイル等）からの入力を取得し、整形します。
- `InputEvent` 型のオブジェクトを生成します。
- ベクトル検索を用いた「自動想起（コンテキスト抽出）」もこの層で実施します。

### 2. Core Loop (Core Brain)
- TypeScriptのオーケストレーターです。
- InputEvent、Working Memory（作業記憶）、Short-term Memory（短期記憶）を組み立ててLLMにプロンプトとして渡します。
- LLMの出力を受け取り、構造化されたJSON（`inner_thought` と `action` を含む）としてパースします。

### 3. Output Layer (Executors)
- Core Loopからの指示（`ActionRequest`）を受け取り、物理的な実行（ファイル出力、記憶の保存など）を行います。

### 4. Memory Modules
- **Working Memory**: 現在の目標やルールを保持するファイル。
- **Short-term Memory**: 直近の会話や状態を保持する容量制限付きのJSONキュー。
- **Long-term Memory**: 過去の全履歴をベクトル化して保持するSQLite（`better-sqlite3`）ベースのデータベース。OllamaのEmbedding APIを利用してベクトル化し、コサイン類似度で検索します。

## Execution Strategy
- バッチ処理（逐次実行型）を採用し、状態の安全な永続化（Stateless by Design）を実現します。
- ファイルベースのロック機構を用いて、排他制御を行います。
