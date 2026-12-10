(function () {
    var agente = navigator.userAgent || "";
    var tvAntiga = /Android 4/i.test(agente) || new RegExp("Chrome/(?:[1-7]?[0-9]|80|81)[.]","i").test(agente);
    if (tvAntiga) document.body.className += " tv-antiga";

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext && canvas.getContext("2d");

    if (!ctx) return;

    canvas.id = "nicolasti-hud";
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "0";
    canvas.style.pointerEvents = "none";

    document.body.appendChild(canvas);

    var largura = 0;
    var altura = 0;
    var tamanho = 18;
    var colunas = [];
    var particulas = [];
    var caracteres = "01 NICOLASTI LINUX 1010";

    var intervaloQuadro = 33;
    function redimensionar() {
        largura = window.innerWidth || document.documentElement.clientWidth;
        altura = window.innerHeight || document.documentElement.clientHeight;
        intervaloQuadro = largura < 800 ? 40 : 33;

        canvas.width = largura;
        canvas.height = altura;

        colunas = [];
        particulas = [];

        if (tvAntiga) {
            ctx.clearRect(0, 0, largura, altura);
            return;
        }

        for (var i = 0; i < Math.ceil(largura / tamanho); i++) {
            colunas[i] = Math.random() * -altura / tamanho;
        }

        var quantidade = largura < 800 ? 12 : 45;

        for (var j = 0; j < quantidade; j++) {
            particulas.push({
                x: Math.random() * largura,
                y: Math.random() * altura,
                vx: (Math.random() - 0.5) * 0.6,
                vy: (Math.random() - 0.5) * 0.6
            });
        }
    }

    if (tvAntiga) {
        redimensionar();
        return;
    }

    var solicitarQuadro = window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        function (funcao) {
            return window.setTimeout(function () {
                funcao(new Date().getTime());
            }, 33);
        };

    var ultimoQuadro = 0;

    function animar(tempo) {
        tempo = tempo || new Date().getTime();

        if (tempo - ultimoQuadro < intervaloQuadro) {
            solicitarQuadro(animar);
            return;
        }

        ultimoQuadro = tempo;

        ctx.clearRect(0, 0, largura, altura);
        ctx.font = tamanho + "px monospace";
        ctx.fillStyle = "rgba(0,191,255,0.35)";

        for (var i = 0; i < colunas.length; i++) {
            var letra = caracteres.charAt(
                Math.floor(Math.random() * caracteres.length)
            );

            var y = colunas[i] * tamanho;
            ctx.fillText(letra, i * tamanho, y);

            if (y > altura && Math.random() > 0.98) {
                colunas[i] = 0;
            }

            colunas[i] += 0.35;
        }

        for (var p = 0; p < particulas.length; p++) {
            var a = particulas[p];

            a.x += a.vx;
            a.y += a.vy;

            if (a.x < 0 || a.x > largura) a.vx *= -1;
            if (a.y < 0 || a.y > altura) a.vy *= -1;

            ctx.beginPath();
            ctx.arc(a.x, a.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = "#00bfff";
            ctx.fill();

            for (var q = p + 1; q < particulas.length; q++) {
                var b = particulas[q];
                var dx = a.x - b.x;
                var dy = a.y - b.y;

                if (dx * dx + dy * dy < 14400) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = "rgba(0,191,255,0.18)";
                    ctx.stroke();
                }
            }
        }

        solicitarQuadro(animar);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);
    solicitarQuadro(animar);
})();
