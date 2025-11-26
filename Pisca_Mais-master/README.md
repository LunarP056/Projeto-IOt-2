# 📘 README — Projeto Web Pisca+

## 🌎 Visão Geral

Este projeto é uma aplicação web desenvolvida em Flask para monitoramento de piscadas, distância da tela e iluminação do ambiente, com funcionalidades de autenticação, cadastro e relatórios básicos. A interface é feita em HTML, CSS e JavaScript, consumindo o backend em Flask.

O backend gerencia rotas, autenticação, banco de dados SQLite e fornece dados para a interface web. O frontend é responsivo e interativo, incluindo monitoramento em tempo real via webcam.

---

## 📁 Estrutura do Projeto
```
C:.
│   .gitignore
│   README.md
│   Requisitos_Projeto_Iot.pdf
│   run.bat
│
├───backend
│   │   app.py
│   │   auth.py
│   │   database.py
│   │   monitoramento.py
│   │   requirements.txt
│   │   routes.py
│   │
│   └───models
│           monitoramento_model.py
│           user_model.py
│
├───frontend
│   ├───assets
│   │       Logo_Pisca+.png
│   │
│   ├───pages
│   │       Base.html
│   │       BasePublic.html
│   │       Cadastro.html
│   │       Configuracoes.html
│   │       Login.html
│   │       Monitoramento.html
│   │       Relatorios.html
│   │
│   ├───scripts
│   │   │   auth.js
│   │   │   base.js
│   │   │   cadastro.js
│   │   │   configs.js
│   │   │   configuracoes.js
│   │   │   login.js
│   │   │   monitoramento.js
│   │   │   relatorios.js
│   │   │   toast.js
│   │   │   toastManager.js
│   │   │
│   │   └───states
│   │           cardState.js
│   │           configState.js
│   │           monitoramentoState.js
│   │           sessionManager.js
│   │
│   └───styles
│           Base.css
│           Cadastro.css
│           Login.css
│           Monitoramento.css
│           Relatorio.css
│
└───instance
        pisca.db
```
---

## 🧰 Bibliotecas Necessárias

Todas as dependências estão listadas no arquivo `requirements.txt` do backend. Entre elas:

```
- flask
- flask-cors
- werkzeug
- opencv-python
- numpy 
- Pillow
- mediapipe
- requests
```

Para instalar todas, basta executar:

`pip install -r backend/requirements.txt`

---

## 🚀 Como Executar o Projeto

Execute o arquivo  
`run.bat` para o servidor e o sistema web iniciarem.

---

## 🔐 Funcionalidades Principais

- Cadastro e login de usuários  
- Monitoramento em tempo real de piscadas, distância da tela e iluminação via webcam  
- Configurações personalizadas  
- Relatórios básicos exportável como CSV  
- Integração backend/frontend via rotas Flask  

---

## 📬 Suporte

Para dúvidas sobre instalação, execução ou manutenção, só nós chamar!


