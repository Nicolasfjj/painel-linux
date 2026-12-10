# NicolasTI | Painel Linux

Dashboard desktop desenvolvido em Python para monitoramento de recursos e informações de sistemas Linux.

## Autor

**Nicolas Samuel Corrêa Nascimento**

Técnico em Informática | Graduando em Análise e Desenvolvimento de Sistemas.

## Tecnologias

- Python
- Flask
- Waitress
- psutil
- GTK3
- PyGObject
- WebKitGTK 4.1
- HTML5, CSS3 e JavaScript

## Funcionalidades

- Monitoramento de CPU e núcleos lógicos.
- Monitoramento de memória RAM e armazenamento.
- Identificação do sistema operacional e kernel.
- Identificação de hostname e usuário.
- Identificação do IP local e IP do Tailscale.
- Verificação da conectividade com a internet.
- Monitoramento do tempo de atividade.
- Atualização periódica das informações.
- Interface desktop integrada ao ambiente gráfico.
- Sincronização de tema entre JavaScript e GTK.


## Arquitetura

O projeto utiliza uma arquitetura híbrida, combinando uma aplicação web Flask com uma interface desktop GTK3.

- `iniciar_painel.sh`: inicializa o servidor e a janela.
- `Waitress`: servidor WSGI responsável por atender às requisições HTTP.
- `app.py`: backend Flask e API HTTP.
- `WebKitGTK`: renderiza a aplicação web na janela desktop.
- `janela_painel.py`: gerencia a interface gráfica GTK3.
- `templates/`: arquivos HTML.
- `static/`: arquivos CSS e JavaScript.

A janela GTK3 carrega a aplicação Flask por meio do WebKitGTK. A comunicação entre JavaScript e GTK permite sincronizar o tema visual.

## Requisitos

- Ubuntu Linux.
- Python 3.
- GTK3 e PyGObject.
- WebKitGTK 4.1.
- curl.
- libnotify.

## Instalação

1. Instale as dependências do sistema:

```bash
sudo apt update
sudo apt install python3 python3-venv python3-pip python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.1 curl libnotify-bin
```

2. Crie o ambiente virtual:

```bash
python3 -m venv venv
```

3. Instale as dependências Python:

```bash
venv/bin/pip install -r requirements.txt
```

4. Torne o inicializador executável:

```bash
chmod +x iniciar_painel.sh
```

## Execução

Para iniciar o painel, execute:

```bash
./iniciar_painel.sh
```

O painel será iniciado no ambiente gráfico do Ubuntu.

## API HTTP

O painel disponibiliza endpoints HTTP para consulta de informações do sistema.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/` | Interface principal |
| GET | `/api/status` | Informações do sistema |
| GET | `/api/versao` | Versão dos arquivos da aplicação |

## Segurança

- A aplicação utiliza o servidor Waitress na porta 5000.
- O servidor está configurado para escutar em todas as interfaces IPv4 (`0.0.0.0`).
- Os endpoints da API não possuem autenticação.
- O acesso deve ser restrito a redes confiáveis.
- Não exponha a aplicação diretamente à internet sem implementar controles de segurança adequados.
