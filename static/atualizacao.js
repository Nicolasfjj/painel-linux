(function () {
    var versaoInicial = null;

    function atualizar() {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "/api/status?t=" + Date.now(), true);
        xhr.timeout = 8000;

        xhr.onload = function () {
            if (xhr.status !== 200) return;

            try {
                var d = JSON.parse(xhr.responseText);

                var linhas = [
                    "Sistema: " + d.sistema,
                    "Kernel: " + d.kernel,
                    "Hostname: " + d.hostname,
                    "IP Local: " + d.ip,
                    "🌐 IP Tailscale: " + d.tailscale_ip,
                    "👤 Usuário: " + d.usuario,
                    "🐍 Python: " + d.python,
                    "🕒 Data/Hora: " + d.data_hora,
                    "CPU: " + d.cpu + "% | Amostra: " + d.amostra_cpu,
                    "🧠 Núcleos: " + d.nucleos,
                    "RAM: " + d.ram + "%",
                    "💾 RAM Total: " + d.ram_total + " GB",
                    "💾 RAM Livre: " + d.ram_livre + " GB",
                    "Disco: " + d.disco + "%",
                    "💽 Disco Livre: " + d.disco_livre + " GB",
                    "⏱️ Tempo ligado: " + d.dias + "d " + d.horas + "h " + d.minutos + "min",
                    "Status da Internet: " + d.internet,
                    "Endereço Flask: " + window.location.origin
                ];

                var elementos = document.querySelectorAll(".card p");

                for (var i = 0; i < linhas.length && i < elementos.length; i++) {
                    elementos[i].textContent = linhas[i];
                }
            } catch (e) {
                console.log("Erro ao atualizar painel:", e);
            }
        };

        xhr.send();
    }

    function verificarVersao() {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "/api/versao?t=" + Date.now(), true);
        xhr.timeout = 5000;

        xhr.onload = function () {
            if (xhr.status !== 200) return;

            try {
                var dados = JSON.parse(xhr.responseText);

                if (versaoInicial === null) {
                    versaoInicial = dados.versao;
                } else if (dados.versao !== versaoInicial) {
                    window.location.reload(true);
                }
            } catch (e) {
                console.log("Erro ao verificar versão:", e);
            }
        };

        xhr.send();
    }

    atualizar();
    verificarVersao();

    window.setInterval(atualizar, 1000);
    window.setInterval(verificarVersao, 2000);
})();
