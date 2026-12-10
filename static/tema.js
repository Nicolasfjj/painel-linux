(function () {
    "use strict";

    var seletor = document.getElementById("themeSelector");

    var consultaSistema = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    var chaveArmazenamento = "painelLinuxTheme";

    function obterPreferencia() {
        try {
            var salva = localStorage.getItem(chaveArmazenamento);

            if (["light", "dark", "system"].indexOf(salva) !== -1) {
                return salva;
            }

        } catch (error) {
            console.warn(
                "Não foi possível acessar localStorage:",
                error
            );
        }

        return "system";
    }

    function resolverTema(preferencia) {

        if (preferencia === "system") {
            return consultaSistema.matches ? "dark" : "light";
        }

        return preferencia;
    }

    function comunicarTemaAoGtk(tema) {

        try {

            if (
                window.webkit &&
                window.webkit.messageHandlers &&
                window.webkit.messageHandlers.tema
            ) {
                window.webkit.messageHandlers.tema.postMessage(tema);
            }

        } catch (error) {
            console.warn(
                "Não foi possível comunicar o tema ao GTK:",
                error
            );
        }
    }

    function aplicarTema(preferencia) {

        var tema = resolverTema(preferencia);

        document.documentElement.dataset.theme = tema;

        var metaTema = document.querySelector(
            'meta[name="theme-color"]'
        );

        if (metaTema) {
            metaTema.setAttribute(
                "content",
                tema === "dark" ? "#0d1117" : "#f1f5f9"
            );
        }

        // Sincroniza a barra superior da janela GTK.
        comunicarTemaAoGtk(tema);
    }

    function salvarPreferencia(preferencia) {

        try {
            localStorage.setItem(
                chaveArmazenamento,
                preferencia
            );

        } catch (error) {
            console.warn(
                "Não foi possível salvar a preferência:",
                error
            );
        }
    }

    var preferenciaAtual = obterPreferencia();

    aplicarTema(preferenciaAtual);

    if (seletor) {

        seletor.value = preferenciaAtual;

        seletor.addEventListener("change", function () {

            preferenciaAtual = seletor.value;

            salvarPreferencia(preferenciaAtual);

            aplicarTema(preferenciaAtual);
        });
    }

    function acompanharSistema() {

        if (preferenciaAtual === "system") {
            aplicarTema("system");
        }
    }

    if (typeof consultaSistema.addEventListener === "function") {

        consultaSistema.addEventListener(
            "change",
            acompanharSistema
        );

    } else if (typeof consultaSistema.addListener === "function") {

        consultaSistema.addListener(
            acompanharSistema
        );
    }

})();
