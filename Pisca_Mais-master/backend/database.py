import sqlite3
from pathlib import Path

DB_PATH = Path("instance/pisca.db")
DB_PATH.parent.mkdir(exist_ok=True)

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            telefone TEXT,
            senha_hash TEXT NOT NULL
        );
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS sessoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            data_inicio TEXT NOT NULL,
            data_fim TEXT,
            minimo_piscadas INTEGER NOT NULL,
            maximo_piscadas INTEGER NOT NULL,
            minima_distancia INTEGER NOT NULL,
            maxima_distancia INTEGER NOT NULL,
            minima_luminosidade INTEGER NOT NULL,
            maxima_luminosidade INTEGER NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS monitoramento (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            sessao_id INTEGER,
            data_criacao TEXT NOT NULL,
            quantidade_piscadas INTEGER NOT NULL,
            frequencia_piscadas INTEGER NOT NULL,
            distancia_tela INTEGER NOT NULL,
            iluminacao_ambiente INTEGER NOT NULL,
            usando_oculos TEXT CHECK(usando_oculos IN ('SIM','NAO')),
            situacao_piscadas TEXT,
            situacao_distancia_tela TEXT,
            situacao_iluminacao_ambiente TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (sessao_id) REFERENCES sessoes(id)
        );
    """)

    conn.commit()
    conn.close()

