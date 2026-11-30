"""MAF のエージェントを AG-UI (SSE) で公開する FastAPI アプリ。

ツールは持たない。MCP のツールは前段の gateway (MCP Apps middleware) が AG-UI のツール定義として渡してくる。
LLM の接続先は llm.py が環境変数で切り替える。
"""

import os
from datetime import date

import uvicorn
from agent_framework import Agent
from agent_framework_ag_ui import add_agent_framework_fastapi_endpoint
from dotenv import load_dotenv
from fastapi import FastAPI

from plug_demo_agent.llm import create_chat_client

load_dotenv()

WEEKDAYS = "月火水木金土日"


def build_instructions(today: date) -> str:
    """エージェントへの指示。相対的な日付 (明日、金曜など) をツールの日付に直せるよう、起動日を埋め込む。"""
    return f"""あなたは社内の業務アシスタントです。日本語で、3〜5行以内で簡潔に答えます。
今日は {today.isoformat()} ({WEEKDAYS[today.weekday()]}曜日) です。
利用者の依頼に合うツールがあれば、毎回必ずツールを使ってください。以前の会話でツールを使わなかった場合でも同じです。
ツールが画面部品(フォームや一覧)を表示したら、その画面で操作するよう一言で案内し、内容を繰り返し説明しないでください。
合うツールがなければ、一般的な助言を短く述べ、社内の担当窓口に相談するよう添えてください。"""


agent = Agent(name="office-assistant", instructions=build_instructions(date.today()), client=create_chat_client())

app = FastAPI(title="plug-demo agent")
# why: ローカルのデモ専用。認可の所有者を 1 人に固定する (MAF 1.23 以降は宣言が必須)
add_agent_framework_fastapi_endpoint(app, agent, "/", single_user=True)


def main() -> None:
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("AGENT_PORT", "8888")))


if __name__ == "__main__":
    main()
