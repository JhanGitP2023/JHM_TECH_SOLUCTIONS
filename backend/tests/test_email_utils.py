import base64
import unittest
from email import message_from_bytes
from email.header import decode_header, make_header
from unittest.mock import Mock, patch

from app import email_utils


class GmailApiEmailTests(unittest.TestCase):
    def test_sends_mime_message_using_refreshed_access_token(self):
        token_response = Mock()
        token_response.json.return_value = {"access_token": "access-token"}
        send_response = Mock()
        send_response.json.return_value = {"id": "message-id"}

        with (
            patch.object(email_utils, "GMAIL_CLIENT_ID", "client-id"),
            patch.object(email_utils, "GMAIL_CLIENT_SECRET", "client-secret"),
            patch.object(email_utils, "GMAIL_REFRESH_TOKEN", "refresh-token"),
            patch.object(
                email_utils.httpx,
                "post",
                side_effect=[token_response, send_response],
            ) as post,
            patch("builtins.print"),
        ):
            email_utils._enviar_gmail_api(
                "destinatario@example.com",
                "Recuperación",
                "<p>Restablecer</p>",
                "Restablecer",
            )

        self.assertEqual(post.call_count, 2)
        token_call, send_call = post.call_args_list
        self.assertEqual(token_call.args[0], "https://oauth2.googleapis.com/token")
        self.assertEqual(
            token_call.kwargs["data"],
            {
                "client_id": "client-id",
                "client_secret": "client-secret",
                "refresh_token": "refresh-token",
                "grant_type": "refresh_token",
            },
        )
        self.assertEqual(
            send_call.args[0],
            "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
        )
        self.assertEqual(
            send_call.kwargs["headers"]["Authorization"],
            "Bearer access-token",
        )

        raw_message = send_call.kwargs["json"]["raw"]
        padding = "=" * (-len(raw_message) % 4)
        message = message_from_bytes(
            base64.urlsafe_b64decode(raw_message + padding)
        )
        self.assertEqual(message["To"], "destinatario@example.com")
        self.assertEqual(
            str(make_header(decode_header(message["Subject"]))),
            "Recuperación",
        )
        self.assertIn(b"Restablecer", message.get_payload()[0].get_payload(decode=True))
        self.assertIn(b"Restablecer", message.get_payload()[1].get_payload(decode=True))

    def test_gmail_api_takes_priority_over_brevo_when_configured(self):
        with (
            patch.object(email_utils, "GMAIL_CLIENT_ID", "client-id"),
            patch.object(email_utils, "GMAIL_CLIENT_SECRET", "client-secret"),
            patch.object(email_utils, "GMAIL_REFRESH_TOKEN", "refresh-token"),
            patch.object(email_utils, "BREVO_API_KEY", "brevo-key"),
            patch.object(email_utils, "_enviar_gmail_api") as gmail_send,
            patch.object(email_utils, "_enviar_brevo") as brevo_send,
        ):
            email_utils._enviar_correo(
                "destinatario@example.com",
                "Asunto",
                "<p>HTML</p>",
                "Texto",
            )

        gmail_send.assert_called_once()
        brevo_send.assert_not_called()

    def test_partial_gmail_configuration_does_not_fall_back_to_brevo(self):
        with (
            patch.object(email_utils, "GMAIL_CLIENT_ID", "client-id"),
            patch.object(email_utils, "GMAIL_CLIENT_SECRET", ""),
            patch.object(email_utils, "GMAIL_REFRESH_TOKEN", ""),
            patch.object(email_utils, "BREVO_API_KEY", "brevo-key"),
            patch.object(email_utils, "_enviar_brevo") as brevo_send,
        ):
            with self.assertRaisesRegex(RuntimeError, "Gmail API incompleta"):
                email_utils._enviar_correo(
                    "destinatario@example.com",
                    "Asunto",
                    "<p>HTML</p>",
                    "Texto",
                )

        brevo_send.assert_not_called()


if __name__ == "__main__":
    unittest.main()
