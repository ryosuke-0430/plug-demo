"""LLM の接続先を LLM_PROVIDER で切り替える。app.py から呼ばれる。

foundry: Azure OpenAI (Foundry) に Entra ID (az login) で接続する。
gateway: OpenAI 互換の社内ゲートウェイに API キーで接続する。プロキシは HTTPS_PROXY で指定する。
"""

import os

from agent_framework.openai import OpenAIChatCompletionClient


def create_chat_client() -> OpenAIChatCompletionClient:
    """環境変数から Chat Completions のクライアントを作る。未知の LLM_PROVIDER は ValueError。"""
    provider = os.environ.get("LLM_PROVIDER", "foundry")
    if provider == "foundry":
        from azure.identity import AzureCliCredential

        return OpenAIChatCompletionClient(
            model=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
            azure_endpoint=os.environ["AZURE_OPENAI_ENDPOINT"],
            credential=AzureCliCredential(),
        )
    if provider == "gateway":
        return OpenAIChatCompletionClient(
            model=os.environ["LLM_MODEL"],
            base_url=os.environ["LLM_BASE_URL"],
            api_key=os.environ["LLM_API_KEY"],
        )
    raise ValueError(f"未知の LLM_PROVIDER です: {provider}")
