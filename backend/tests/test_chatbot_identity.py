import bcrypt
import unittest

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import create_access_token, decode_access_token
from app.database import Base
from app.models import ChatbotAccessAttempt, Rol, Usuario
from app.routes import chatbot
from app.schemas import ChatbotVerificarCuentaRequest


class ChatbotIdentityTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.session = sessionmaker(bind=self.engine, expire_on_commit=False)()
        rol = Rol(id_rol=1, nombre="cliente", estado="activo")
        rol_empleado = Rol(id_rol=2, nombre="empleado", estado="activo")
        self.usuario = Usuario(
            id_usuario=27,
            id_rol=rol.id_rol,
            nombres="Ana María",
            apellidos="López Ríos",
            tipo_documento="CC",
            numero_documento="123456789",
            email="ana@example.com",
            password=bcrypt.hashpw(b"Correct123!", bcrypt.gensalt()).decode(),
            estado="activo",
        )
        self.empleado = Usuario(
            id_usuario=28,
            id_rol=rol_empleado.id_rol,
            nombres="Carlos",
            apellidos="Gómez",
            tipo_documento="CC",
            numero_documento="108256212458",
            email="carlos@example.com",
            password=bcrypt.hashpw(b"Correct123!", bcrypt.gensalt()).decode(),
            estado="activo",
        )
        self.session.add_all([rol, rol_empleado, self.usuario, self.empleado])
        self.session.commit()

    def tearDown(self):
        self.session.close()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def _verificar_cuenta(self, documento="123456789", password="Correct123!"):
        return chatbot.verificar_cuenta_chatbot(
            ChatbotVerificarCuentaRequest(
                numero_documento=documento,
                password=password,
            ),
            self.session,
        )

    def test_correct_password_returns_user_profile_and_chat_token(self):
        response = self._verificar_cuenta()

        self.assertTrue(response.verificado)
        self.assertEqual(response.usuario.nombres, "Ana María")
        self.assertEqual(response.usuario.apellidos, "López Ríos")
        self.assertEqual(response.usuario.email, "ana@example.com")
        payload = decode_access_token(response.token)
        self.assertEqual(payload["sub"], "27")
        self.assertEqual(payload["purpose"], "chatbot")
        self.assertEqual(self.session.query(ChatbotAccessAttempt).count(), 0)

    def test_active_employee_password_is_validated(self):
        response = self._verificar_cuenta(
            documento="108256212458",
            password="Correct123!",
        )

        self.assertTrue(response.verificado)
        self.assertEqual(response.usuario.nombres, "Carlos")
        payload = decode_access_token(response.token)
        self.assertEqual(payload["sub"], "28")

    def test_wrong_password_does_not_return_profile_data(self):
        response = self._verificar_cuenta(password="Incorrect123!")

        self.assertFalse(response.verificado)
        self.assertIsNone(response.usuario)
        self.assertIsNone(response.token)
        self.assertNotIn("ana@example.com", response.mensaje)
        self.assertEqual(self.session.query(ChatbotAccessAttempt).count(), 1)

    def test_unknown_document_has_same_generic_failure_and_no_profile(self):
        response = self._verificar_cuenta(
            documento="999999999",
            password="Correct123!",
        )

        self.assertFalse(response.verificado)
        self.assertIsNone(response.usuario)
        self.assertIsNone(response.token)
        self.assertEqual(self.session.query(ChatbotAccessAttempt).count(), 1)

    def test_attempts_are_limited_per_document(self):
        for _ in range(chatbot.CHATBOT_MAX_INTENTOS):
            self.assertFalse(
                self._verificar_cuenta(password="Incorrect123!").verificado
            )

        locked = self._verificar_cuenta(password="Correct123!")
        self.assertFalse(locked.verificado)
        self.assertIsNone(locked.usuario)
        self.assertEqual(
            self.session.query(ChatbotAccessAttempt).count(),
            chatbot.CHATBOT_MAX_INTENTOS,
        )

    def test_chat_token_is_required_and_must_have_chatbot_purpose(self):
        with self.assertRaises(HTTPException) as missing_token:
            chatbot._obtener_usuario_chatbot(None, self.session)
        self.assertEqual(missing_token.exception.status_code, 401)

        login_token = create_access_token({"sub": "27", "rol": "cliente"})
        with self.assertRaises(HTTPException) as login_token_rejected:
            chatbot._obtener_usuario_chatbot(login_token, self.session)
        self.assertEqual(login_token_rejected.exception.status_code, 401)

        chatbot_token = create_access_token(
            {"sub": "27", "purpose": "chatbot"},
            expires_minutes=15,
        )
        self.assertEqual(
            chatbot._obtener_usuario_chatbot(chatbot_token, self.session).id_usuario,
            self.usuario.id_usuario,
        )


if __name__ == "__main__":
    unittest.main()
