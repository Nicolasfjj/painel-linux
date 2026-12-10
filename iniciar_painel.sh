#!/bin/bash

PROJETO="$HOME/painel-linux"
LOG="$PROJETO/logs"
URL="http://127.0.0.1:5000/"

mkdir -p "$LOG"

cd "$PROJETO" || exit 1

# Verifica se o servidor já está respondendo.
if ! curl -fsS --max-time 3 "$URL" >/dev/null 2>&1; then

    # Inicia o Waitress em segundo plano.
    nohup "$PROJETO/venv/bin/waitress-serve" \
        --host=0.0.0.0 \
        --port=5000 \
        app:app >> "$LOG/waitress.log" 2>&1 < /dev/null &

    # Aguarda o servidor ficar disponível.
    for tentativa in {1..20}; do
        if curl -fsS --max-time 2 "$URL" >/dev/null 2>&1; then
            break
        fi
        sleep 1
    done
fi

# Confirma se o painel está disponível.
if ! curl -fsS --max-time 3 "$URL" >/dev/null 2>&1; then
    notify-send "NicolasTI" "Não foi possível iniciar o servidor do painel." 2>/dev/null
    exit 1
fi

# Abre a janela GTK.
exec /usr/bin/python3 "$PROJETO/janela_painel.py"
