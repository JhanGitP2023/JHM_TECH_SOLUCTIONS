import unittest
from unittest.mock import Mock, patch

from app import chatbot_ai


class GeminiChatbotTests(unittest.TestCase):
    def test_sends_conversation_to_gemini_with_system_instruction(self):
        response = Mock()
        response.json.return_value = {
            "candidates": [
                {"content": {"parts": [{"text": "Respuesta de Gemini"}]}}
            ]
        }

        with (
            patch.object(chatbot_ai, "GEMINI_API_KEY", "gemini-secret"),
            patch.object(chatbot_ai, "GEMINI_MODEL", "gemini-test-model"),
            patch.object(chatbot_ai, "OPENAI_API_KEY", "openai-secret"),
            patch.object(chatbot_ai.httpx, "post", return_value=response) as post,
        ):
            resultado = chatbot_ai.generar_respuesta_chatbot(
                "Consulta actual",
                [
                    {"role": "user", "content": "Consulta anterior"},
                    {"role": "assistant", "content": "Respuesta anterior"},
                ],
            )

        self.assertEqual(resultado, ("Respuesta de Gemini", "ia"))
        post.assert_called_once()
        self.assertEqual(
            post.call_args.args[0],
            f"{chatbot_ai.GEMINI_API_URL}/gemini-test-model:generateContent",
        )
        self.assertEqual(
            post.call_args.kwargs["headers"],
            {"x-goog-api-key": "gemini-secret"},
        )
        body = post.call_args.kwargs["json"]
        self.assertEqual(
            body["systemInstruction"],
            {"parts": [{"text": chatbot_ai.SYSTEM_PROMPT}]},
        )
        self.assertEqual(
            body["contents"],
            [
                {
                    "role": "user",
                    "parts": [{"text": "Consulta anterior"}],
                },
                {
                    "role": "model",
                    "parts": [{"text": "Respuesta anterior"}],
                },
                {
                    "role": "user",
                    "parts": [{"text": "Consulta actual"}],
                },
            ],
        )

    def test_placeholder_gemini_key_keeps_rule_based_chatbot(self):
        with (
            patch.object(chatbot_ai, "GEMINI_API_KEY", "Aqui va la clave de Gemini"),
            patch.object(chatbot_ai, "OPENAI_API_KEY", ""),
            patch.object(chatbot_ai.httpx, "post") as post,
        ):
            respuesta, fuente = chatbot_ai.generar_respuesta_chatbot("Hola", [])

        self.assertEqual(fuente, "reglas")
        self.assertIn("Soy el asistente virtual", respuesta)
        post.assert_not_called()

    def test_gemini_failure_uses_rule_based_response(self):
        with (
            patch.object(chatbot_ai, "GEMINI_API_KEY", "gemini-secret"),
            patch.object(chatbot_ai, "OPENAI_API_KEY", ""),
            patch.object(
                chatbot_ai.httpx,
                "post",
                side_effect=chatbot_ai.httpx.TimeoutException("timeout"),
            ),
            patch("builtins.print"),
        ):
            respuesta, fuente = chatbot_ai.generar_respuesta_chatbot("Hola", [])

        self.assertEqual(fuente, "reglas")
        self.assertIn("Soy el asistente virtual", respuesta)


if __name__ == "__main__":
    unittest.main()
