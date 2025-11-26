import sys
sys.dont_write_bytecode = True

from flask import Flask
from flask_cors import CORS
from database import init_db

from auth import auth
from routes import pages
from monitoramento import monitoramento

polling_thread = None
active_session = None

app = Flask(__name__, static_folder="../frontend", template_folder="../frontend/pages")
app.secret_key = "PISCA_MAIS"
CORS(app, supports_credentials=True)

app.register_blueprint(auth)
app.register_blueprint(pages)
app.register_blueprint(monitoramento, url_prefix="/monitoramento")

init_db()

if __name__ == "__main__":
    app.run(debug=True)