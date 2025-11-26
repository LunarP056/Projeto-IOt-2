import sqlite3
from database import get_connection
import hashlib

def criar_usuario(nome, email, senha, telefone=None):
    conn = get_connection()
    cur = conn.cursor()
    senha_hash = hashlib.sha256(senha.encode()).hexdigest()

    try:
        cur.execute(
            "INSERT INTO users (nome, email, telefone, senha_hash) VALUES (?, ?, ?, ?)",
            (nome, email, telefone, senha_hash)
        )
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return "email_duplicado"
    finally:
        conn.close()


def validar_login(email, senha):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = cur.fetchone()

    if not user:
        conn.close()
        return "email_inexistente"

    senha_hash = hashlib.sha256(senha.encode()).hexdigest()
    if user["senha_hash"] != senha_hash:
        conn.close()
        return "senha_incorreta"

    conn.close()
    return dict(user)
