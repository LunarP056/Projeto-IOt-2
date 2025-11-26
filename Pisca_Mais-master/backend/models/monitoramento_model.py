import sqlite3
from database import get_connection
from datetime import datetime

def salvar_monitoramento(user_id, sessao_id,
                         quantidade_piscadas, frequencia_piscadas,
                         distancia_tela, iluminacao_ambiente,
                         usando_oculos="NAO",
                         situacao_piscadas=None,
                         situacao_distancia_tela=None,
                         situacao_iluminacao_ambiente=None):

    conn = get_connection()
    cur = conn.cursor()

    data_criacao = datetime.now().isoformat()

    cur.execute("""
        INSERT INTO monitoramento (
            user_id, sessao_id, data_criacao,
            quantidade_piscadas, frequencia_piscadas,
            distancia_tela, iluminacao_ambiente,
            usando_oculos,
            situacao_piscadas,
            situacao_distancia_tela,
            situacao_iluminacao_ambiente
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id, sessao_id, data_criacao,
        quantidade_piscadas, frequencia_piscadas,
        distancia_tela, iluminacao_ambiente,
        usando_oculos,
        situacao_piscadas,
        situacao_distancia_tela,
        situacao_iluminacao_ambiente
    ))

    conn.commit()
    conn.close()
    return True

def listar_por_usuario(user_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT 
            m.*, 
            s.id AS sessao_id,
            s.data_inicio,
            s.data_fim,
            s.minimo_piscadas,
            s.maximo_piscadas,
            s.minima_distancia,
            s.maxima_distancia,
            s.minima_luminosidade,
            s.maxima_luminosidade
        FROM monitoramento m
            JOIN sessoes s ON s.id = m.sessao_id
        WHERE m.user_id = ?
        ORDER BY m.data_criacao DESC
    """, (user_id,))

    dados_raw = cur.fetchall()
    conn.close()

    dados = []
    for row in dados_raw:
        m = dict(row)
        m['sessao'] = {
            'id': row['sessao_id'],
            'data_inicio': row['data_inicio'] if row['data_inicio'] else None,
            'data_fim': row['data_fim'] if row['data_fim'] else None,
            'minimo_piscadas': row['minimo_piscadas'],
            'maximo_piscadas': row['maximo_piscadas'],
            'minima_distancia': row['minima_distancia'],
            'maxima_distancia': row['maxima_distancia'],
            'minima_luminosidade': row['minima_luminosidade'],
            'maxima_luminosidade': row['maxima_luminosidade'],
        }
        dados.append(m)

    return dados

def criar_sessao(user_id, limites):
    conn = get_connection()
    cur = conn.cursor()
    
    cur.execute("""
        INSERT INTO sessoes (
            user_id, data_inicio,
            minimo_piscadas, maximo_piscadas,
            minima_distancia, maxima_distancia,
            minima_luminosidade, maxima_luminosidade
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        datetime.now().isoformat(),
        limites["minimo_piscadas"],
        limites["maximo_piscadas"],
        limites["minima_distancia"],
        limites["maxima_distancia"],
        limites["minima_luminosidade"],
        limites["maxima_luminosidade"]
    ))

    sessao_id = cur.lastrowid
    conn.commit()
    conn.close()
    return sessao_id

def finalizar_sessao(sessao_id):
    conn = get_connection()
    cur = conn.cursor()

    fim = datetime.now().isoformat()

    cur.execute("""
        UPDATE sessoes
        SET data_fim = ?
        WHERE id = ?
    """, (fim, sessao_id))

    conn.commit()
    conn.close()
