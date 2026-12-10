#!/usr/bin/python3

import gi

gi.require_version("Gtk", "3.0")
gi.require_version("WebKit2", "4.1")

from gi.repository import Gtk, Gdk, WebKit2


URL_PAINEL = "http://127.0.0.1:5000/"


class JanelaPainel(Gtk.Window):

    def __init__(self):
        super().__init__(title="NicolasTI | Painel Linux")

        self.set_default_size(720, 534)

        # Janela interativa posicionada abaixo dos aplicativos.
        self.set_type_hint(Gdk.WindowTypeHint.NORMAL)
        self.set_keep_below(True)
        self.set_skip_taskbar_hint(True)
        self.set_skip_pager_hint(True)
        self.stick()

        # Impede o redimensionamento manual.
        self.set_resizable(False)

        # Provider CSS da barra GTK.
        self.css_provider = Gtk.CssProvider()

        Gtk.StyleContext.add_provider_for_screen(
            Gdk.Screen.get_default(),
            self.css_provider,
            Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION
        )

        # Tema inicial.
        self.atualizar_tema("dark")

        # Container principal.
        caixa_principal = Gtk.Box(
            orientation=Gtk.Orientation.VERTICAL,
            spacing=0
        )

        # Canal de comunicação JavaScript -> GTK.
        self.user_content_manager = WebKit2.UserContentManager()

        self.user_content_manager.register_script_message_handler(
            "tema"
        )

        self.user_content_manager.connect(
            "script-message-received::tema",
            self.ao_receber_tema
        )

        # Dashboard Web.
        self.webview = WebKit2.WebView.new_with_user_content_manager(
            self.user_content_manager
        )

        self.webview.set_hexpand(True)
        self.webview.set_vexpand(True)

        # Montagem da interface.
        caixa_principal.pack_start(
            self.webview,
            True,
            True,
            0
        )

        self.add(caixa_principal)

        self.connect("destroy", Gtk.main_quit)
        self.connect("key-press-event", self.ao_pressionar_tecla)

        # Carrega o dashboard.
        self.webview.load_uri(URL_PAINEL)

        self.show_all()

        # Posiciona no canto superior direito.
        screen = self.get_screen()
        monitor = screen.get_primary_monitor()
        geometry = screen.get_monitor_geometry(monitor)

        largura, altura = self.get_size()

        x = geometry.x + geometry.width - largura - 16
        y = geometry.y + 48

        self.move(x, y)

    def atualizar_tema(self, tema):

        if tema == "light":
            css = b"""
            .barra-titulo {
                background-color: #e2e8f0;
                border-bottom: 1px solid #0284c7;
                min-height: 34px;
            }

            .texto-titulo {
                color: #0f172a;
                font-family: Sans;
                font-size: 13px;
                font-weight: bold;
            }
            """

        else:
            css = b"""
            .barra-titulo {
                background-color: #111820;
                border-bottom: 1px solid #00bfff;
                min-height: 34px;
            }

            .texto-titulo {
                color: #00bfff;
                font-family: Sans;
                font-size: 13px;
                font-weight: bold;
            }
            """

        self.css_provider.load_from_data(css)

    def ao_receber_tema(self, manager, resultado):

        try:
            valor = resultado.get_js_value().to_string()

            if valor in ("light", "dark"):
                self.atualizar_tema(valor)

        except Exception as erro:
            print("Erro ao atualizar tema GTK:", erro)

    def ao_pressionar_tecla(self, widget, event):

        ctrl = bool(
            event.state & Gdk.ModifierType.CONTROL_MASK
        )

        if ctrl and event.keyval == Gdk.KEY_r:
            self.webview.reload()
            return True

        if event.keyval == Gdk.KEY_F5:
            self.webview.reload()
            return True

        return False


def main():

    try:
        janela = JanelaPainel()
        Gtk.main()

    except KeyboardInterrupt:
        Gtk.main_quit()


if __name__ == "__main__":
    main()
