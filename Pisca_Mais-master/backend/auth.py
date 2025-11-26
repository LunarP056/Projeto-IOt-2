from flask import Blueprint, request, jsonify, session
from models.user_model import criar_usuario, validar_login

auth = Blueprint("auth", __name__)

@auth.route("/register", methods=["POST"])
def register():
    data = request.json
    nome = data.get("nome")
    email = data.get("email")
    senha = data.get("senha")
    telefone = data.get("telefone")

    resultado = criar_usuario(nome, email, senha, telefone)

    if resultado is True:
        return jsonify({"ok": True, "msg": "Usuário criado com sucesso!"})

    if resultado == "email_duplicado":
        return jsonify({"ok": False, "msg": "Este email já está cadastrado!"})

    return jsonify({"ok": False, "msg": "Erro ao criar usuário!"})


@auth.route("/login", methods=["POST"])
def login_route():
    data = request.json
    email = data.get("email")
    senha = data.get("senha")

    resultado = validar_login(email, senha)

    if resultado == "email_inexistente":
        return jsonify({"ok": False, "msg": "Este email não está cadastrado!"})

    if resultado == "senha_incorreta":
        return jsonify({"ok": False, "msg": "Dados incorretos!"})

    user = resultado
    session["user_id"] = user["id"]
    session["user_nome"] = user["nome"]

    return jsonify({"ok": True, "msg": "Acesso realizado com sucesso!"})


@auth.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"ok": True, "msg": "Desconectado com sucesso!"})
