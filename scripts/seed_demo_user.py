"""Cria usuário demo com plano Pro ativo para testes locais."""
from app.db.user_store import (
    complete_payment,
    create_payment,
    create_user,
    get_user_by_email,
    init_db,
)
from app.services.auth_tokens import hash_password

DEMO_EMAIL = "demo@hawk.com"
DEMO_PASSWORD = "demo123"


def main() -> None:
    init_db()
    user = get_user_by_email(DEMO_EMAIL)
    if not user:
        salt, pwd_hash = hash_password(DEMO_PASSWORD)
        user = create_user(
            email=DEMO_EMAIL,
            name="Usuário Demo",
            company="HAWK",
            password_salt=salt,
            password_hash=pwd_hash,
        )
        payment = create_payment(user["id"], "pro", 19700, "pending")
        complete_payment(payment["id"], user["id"])
        print("Conta demo criada.")
    else:
        print("Conta demo já existe.")

    print()
    print("Login de teste:")
    print(f"  E-mail:   {DEMO_EMAIL}")
    print(f"  Senha:    {DEMO_PASSWORD}")
    print()
    print("Banco: data/saas.db")


if __name__ == "__main__":
    main()
