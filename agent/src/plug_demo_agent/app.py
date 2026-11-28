"""MAF のエージェントを AG-UI (SSE) で公開する FastAPI アプリ。

ツールは持たない。MCP のツールは前段の gateway (MCP Apps middleware) が AG-UI のツール定義として渡してくる。
LLM の接続先は llm.py が環境変数で切り替える。
"""

import os

import uvicorn
from agent_framework import Agent
from agent_framework_ag_ui import add_agent_framework_fastapi_endpoint
from dotenv import load_dotenv
from fastapi import FastAPI

from plug_demo_agent.llm import create_chat_client

load_dotenv()

INSTRUCTIONS = """あなたは社内の業務アシスタントです。日本語で簡潔に答えます。
利用できるツールがあれば使ってください。ツールが画面部品(フォームなど)を表示したら、
利用者がその画面で操作することを一言で案内し、内容を繰り返し説明しないでください。"""

agent = Agent(name="office-assistant", instructions=INSTRUCTIONS, client=create_chat_client())

app = FastAPI(title="plug-demo agent")
# why: ローカルのデモ専用。認可の所有者を 1 人に固定する (MAF 1.23 以降は宣言が必須)
add_agent_framework_fastapi_endpoint(app, agent, "/", single_user=True)


def main() -> None:
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("AGENT_PORT", "8888")))


if __name__ == "__main__":
    main()
