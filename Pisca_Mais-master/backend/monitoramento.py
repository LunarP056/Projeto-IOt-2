from flask import Blueprint, request, jsonify, session
from models.monitoramento_model import (
    salvar_monitoramento,
    listar_por_usuario,
    criar_sessao,
    finalizar_sessao
)

monitoramento = Blueprint("monitoramento", __name__)

@monitoramento.route("/criar-sessao", methods=["POST"])
def criar_sessao_route():
    if "user_id" not in session:
        return jsonify({"ok": False, "msg": "Usuário não autenticado!"}), 401

    # Recebe limites enviados pelo front
    data = request.json or {}
    limites = {
        "minimo_piscadas": data.get("minimo_piscadas", 20),
        "maximo_piscadas": data.get("maximo_piscadas", 40),
        "minima_distancia": data.get("minima_distancia", 300),
        "maxima_distancia": data.get("maxima_distancia", 500),
        "minima_luminosidade": data.get("minima_luminosidade", 100),
        "maxima_luminosidade": data.get("maxima_luminosidade", 400),
    }

    sessao_id = criar_sessao(session["user_id"], limites)

    return jsonify({
        "ok": True,
        "sessao_id": sessao_id
    })


@monitoramento.route("/finalizar-sessao/<int:sessao_id>", methods=["POST"])
def finalizar_sessao_route(sessao_id):
    if "user_id" not in session:
        return jsonify({"ok": False, "msg": "Usuário não autenticado!"}), 401

    finalizar_sessao(sessao_id)

    return jsonify({
        "ok": True,
        "msg": "Sessão finalizada!"
    })


@monitoramento.route("/salvar", methods=["POST"])
def salvar():
    if "user_id" not in session:
        return jsonify({"ok": False, "msg": "Usuário não autenticado!"}), 401

    data = request.json

    ok = salvar_monitoramento(
        user_id=session["user_id"],
        sessao_id=data.get("sessao_id"),
        quantidade_piscadas=data.get("quantidade_piscadas"),
        frequencia_piscadas=data.get("frequencia_piscadas"),
        distancia_tela=data.get("distancia_tela"),
        iluminacao_ambiente=data.get("iluminacao_ambiente"),
        usando_oculos=data.get("usando_oculos", "NAO"),
        situacao_piscadas=data.get("situacao_piscadas"),
        situacao_distancia_tela=data.get("situacao_distancia_tela"),
        situacao_iluminacao_ambiente=data.get("situacao_iluminacao_ambiente")
    )

    return jsonify({"ok": True, "msg": "Novo registro de monitoramento salvo!"})


@monitoramento.route("/por-usuario", methods=["GET"])
def listar_usuario():
    if "user_id" not in session:
        return jsonify({"ok": False, "msg": "Usuário não autenticado!"}), 401

    user_id = session["user_id"]

    try:
        lista = listar_por_usuario(user_id)

        for m in lista:
            # Ajuste da data de criação do monitoramento
            if m.get("data_criacao"):
                if hasattr(m["data_criacao"], "isoformat"):
                    m["data_criacao"] = m["data_criacao"].isoformat()
                else:
                    m["data_criacao"] = str(m["data_criacao"])

            # Ajuste das datas da sessão
            sessao = m.get("sessao")
            if sessao:
                for key in ["data_inicio", "data_fim"]:
                    if sessao.get(key):
                        if hasattr(sessao[key], "isoformat"):
                            sessao[key] = sessao[key].isoformat()
                        else:
                            sessao[key] = str(sessao[key])

        return jsonify({
            "ok": True,
            "total": len(lista),
            "dados": lista
        })

    except Exception as e:
        return jsonify({"ok": False, "msg": f"Erro interno: {e}"}), 500
