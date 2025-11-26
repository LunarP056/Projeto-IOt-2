from flask import Blueprint, render_template, session, redirect, url_for

pages = Blueprint("pages", __name__)

def login_required(f):
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("pages.login_page"))
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

@pages.app_context_processor
def inject_user():
    return dict(nome_usuario=session.get("user_nome"))

@pages.route("/")
def index():
    if "user_id" in session:
        return redirect(url_for("pages.monitoramento_page"))
    return redirect(url_for("pages.login_page"))

@pages.route("/Login")
def login_page():
    if "user_id" in session:
        return redirect(url_for("pages.monitoramento_page"))
    return render_template("Login.html")

@pages.route("/Cadastro")
def cadastro_page():
    if "user_id" in session:
        return redirect(url_for("pages.monitoramento_page"))
    return render_template("Cadastro.html")

@pages.route("/Monitoramento")
@login_required
def monitoramento_page():
    return render_template("Monitoramento.html")

@pages.route("/Relatorios")
@login_required
def relatorios_page():
    return render_template("Relatorios.html")

@pages.route("/Configuracoes")
@login_required
def configuracoes_page():
    return render_template("Configuracoes.html")
