"""LLM の接続先を LLM_PROVIDER で切り替える。app.py から呼ばれる。

foundry: Azure OpenAI (Foundry) に接続する。AZURE_OPENAI_API_KEY があればキー、なければ Entra ID (az login)。
gateway: OpenAI 互換の社内ゲートウェイに API キーで接続する。プロキシは HTTPS_PROXY で指定する。
"""

import os

from agent_framework.openai import OpenAIChatCompletionClient


def create_chat_client() -> OpenAIChatCompletionClient:
    """環境変数から Chat Completions のクライアントを作る。未知の LLM_PROVIDER は ValueError。"""
    provider = os.environ.get("LLM_PROVIDER", "foundry")
    if provider == "foundry":
        model = os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
        endpoint = os.environ["AZURE_OPENAI_ENDPOINT"]
        if api_key := os.environ.get("AZURE_OPENAI_API_KEY"):
            return OpenAIChatCompletionClient(model=model, azure_endpoint=endpoint, api_key=api_key)
        from azure.identity import AzureCliCredential

        return OpenAIChatCompletionClient(model=model, azure_endpoint=endpoint, credential=AzureCliCredential())
    if provider == "gateway":
        return OpenAIChatCompletionClient(
            model=os.environ["LLM_MODEL"],
            base_url=os.environ["LLM_BASE_URL"],
            api_key=os.environ["LLM_API_KEY"],
        )
    raise ValueError(f"未知の LLM_PROVIDER です: {provider}")
