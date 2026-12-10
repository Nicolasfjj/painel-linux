from flask import Flask, render_template, jsonify, request
import psutil
import platform
import socket
import time
import getpass
import os
import threading
from datetime import datetime

app = Flask(__name__)


def obter_ip_local():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "Não disponível"


def obter_ip_tailscale():
    interfaces = psutil.net_if_addrs()

    for endereco in interfaces.get("tailscale0", []):
        if endereco.family == socket.AF_INET:
            return endereco.address

    return "Não conectado"


def verificar_internet():
    try:
        with socket.create_connection(("1.1.1.1", 443), timeout=2):
            return "Online"
    except OSError:
        return "Offline"


def obter_status():
    cpu = psutil.cpu_percent(interval=None)
    nucleos = psutil.cpu_count(logical=True)

    memoria = psutil.virtual_memory()
    ram = memoria.percent
    ram_total = round(memoria.total / (1024 ** 3), 2)
    ram_livre = round(memoria.available / (1024 ** 3), 2)

    armazenamento = psutil.disk_usage("/")
    disco = armazenamento.percent
    disco_total = round(armazenamento.total / (1024 ** 3), 2)
    disco_livre = round(armazenamento.free / (1024 ** 3), 2)

    sistema = platform.system()
    kernel = platform.release()
    hostname = socket.gethostname()
    usuario = getpass.getuser()
    python = platform.python_version()

    ip = obter_ip_local()
    tailscale_ip = obter_ip_tailscale()
    internet = verificar_internet()

    data_hora = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    tempo_ligado = time.time() - psutil.boot_time()
    dias = int(tempo_ligado // 86400)
    horas = int((tempo_ligado % 86400) // 3600)
    minutos = int((tempo_ligado % 3600) // 60)

    return {
        "cpu": cpu,
        "nucleos": nucleos,
        "ram": ram,
        "ram_total": ram_total,
        "ram_livre": ram_livre,
        "disco": disco,
        "disco_total": disco_total,
        "disco_livre": disco_livre,
        "sistema": sistema,
        "kernel": kernel,
        "hostname": hostname,
        "usuario": usuario,
        "python": python,
        "ip": ip,
        "tailscale_ip": tailscale_ip,
        "internet": internet,
        "data_hora": data_hora,
        "dias": dias,
        "horas": horas,
        "minutos": minutos
    }


# Cache centralizado: uma coleta compartilhada por todos os dispositivos
status_cache = obter_status()
status_lock = threading.Lock()

def coletor_status():
    while True:
        time.sleep(1)
        dados = obter_status()
        dados["amostra_cpu"] = time.strftime("%H:%M:%S")
        with status_lock:
            status_cache.clear()
            status_cache.update(dados)

def obter_status_compartilhado():
    with status_lock:
        return status_cache.copy()

threading.Thread(target=coletor_status, daemon=True, name="coletor-status").start()


@app.after_request
def evitar_cache(resposta):
    resposta.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    resposta.headers["Pragma"] = "no-cache"
    resposta.headers["Expires"] = "0"
    return resposta


@app.route("/")
def home():
    dados = obter_status_compartilhado()

    return render_template(
        "index.html",
        **dados,
        endereco_flask=request.host_url
    )


@app.route("/api/status")
def api_status():
    return jsonify(obter_status_compartilhado())


@app.route("/api/versao")
def api_versao():
    arquivos = [
        app.root_path + "/templates/index.html",
        app.root_path + "/static/style.css",
        app.root_path + "/static/atualizacao.js"
    ]

    versao = "-".join(str(os.stat(arquivo).st_mtime_ns) for arquivo in arquivos)

    return jsonify({"versao": versao})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
