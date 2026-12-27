//go:build e2e

package e2e

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"

	pw "github.com/mxschmitt/playwright-go"

	"troca-plantoes/site"
)

var browser pw.Browser

func TestMain(m *testing.M) {
	opts := &pw.RunOptions{Browsers: []string{"chromium-headless-shell"}}
	if err := pw.Install(opts); err != nil {
		panic(err)
	}
	p, err := pw.Run(opts)
	if err != nil {
		panic(err)
	}
	if browser, err = p.Chromium.Launch(); err != nil {
		panic(err)
	}
	code := m.Run()
	_ = browser.Close()
	_ = p.Stop()
	os.Exit(code)
}

type tab struct {
	pw.Page
	t *testing.T
}

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

// open serve o site numa subpasta e falha se houver erro na página ou pedido para fora.
func open(t *testing.T, path string, width int) *tab {
	t.Helper()
	dir := t.TempDir()
	must(t, site.Build(dir))
	s := httptest.NewServer(http.StripPrefix("/app/", http.FileServer(http.Dir(dir))))
	t.Cleanup(s.Close)
	page, err := browser.NewPage(pw.BrowserNewPageOptions{Viewport: &pw.Size{Width: width, Height: 844}})
	must(t, err)
	page.SetDefaultTimeout(4000)
	var mu sync.Mutex
	var bad []string
	add := func(s string) { mu.Lock(); bad = append(bad, s); mu.Unlock() }
	page.OnRequest(func(r pw.Request) {
		if !strings.HasPrefix(r.URL(), s.URL+"/app/") {
			add("pedido para fora: " + r.URL())
		}
	})
	page.OnPageError(func(err error) { add("erro: " + err.Error()) })
	page.OnConsole(func(m pw.ConsoleMessage) {
		if m.Type() == "error" && !strings.Contains(m.Location().URL, "favicon") {
			add("consola: " + m.Text())
		}
	})
	t.Cleanup(func() {
		mu.Lock()
		defer mu.Unlock()
		for _, b := range bad {
			t.Error(b)
		}
		_ = page.Close()
	})
	_, err = page.Goto(s.URL + "/app/" + path)
	must(t, err)
	return &tab{page, t}
}

func (p *tab) click(name string) {
	p.t.Helper()
	must(p.t, p.Locator("#app, .guia, .rodape, .topo").GetByRole("button", pw.LocatorGetByRoleOptions{Name: name}).First().Click())
}

func (p *tab) has(sel, text string) {
	p.t.Helper()
	if err := p.Locator(sel).Filter(pw.LocatorFilterOptions{HasText: text}).First().WaitFor(); err != nil {
		got, _ := p.Locator(sel).First().InnerText()
		p.t.Fatalf("faltou %q em %s; está: %s", text, sel, got)
	}
}

func (p *tab) hasNot(sel, text string) {
	p.t.Helper()
	got, err := p.Locator(sel).InnerText()
	must(p.t, err)
	if strings.Contains(got, text) {
		p.t.Fatalf("%q não devia aparecer em %s: %s", text, sel, got)
	}
}

// fits falha se a página rolar para o lado.
func (p *tab) fits() {
	p.t.Helper()
	v, err := p.Evaluate(`() => { const c = document.querySelector('.corpo'); return document.documentElement.scrollWidth <= innerWidth && (!c || c.scrollWidth <= c.clientWidth) }`)
	must(p.t, err)
	if v != true {
		p.t.Error("a página rola para o lado")
	}
}

// shot guarda a tela em SHOTS, para olhar o visual.
func (p *tab) shot(name string) {
	if dir := os.Getenv("SHOTS"); dir != "" {
		_, err := p.Screenshot(pw.PageScreenshotOptions{Path: pw.String(filepath.Join(dir, name+".png")), FullPage: pw.Bool(true)})
		must(p.t, err)
	}
}

// aceita leva a história até Diego aceitar.
func (p *tab) aceita() {
	p.t.Helper()
	p.click("Trocar este plantão")
	p.click("Criar mensagem para o WhatsApp")
	p.click("Mandar no grupo")
	p.click("Ver o celular do Diego")
	p.click("Ver e aceitar a troca")
	p.click("Aceitar e folgar no dia 16")
}

func TestCaminhoCompleto(t *testing.T) {
	for name, width := range map[string]int{"celular": 390, "computador": 1280} {
		t.Run(name, func(t *testing.T) {
			t.Parallel()
			p := open(t, "", width)
			p.has("h1", "A troca combinada no WhatsApp")
			p.fits()
			p.shot("pagina-" + name)
			p.click("Ver depois da troca")
			p.has("#legenda", "Depois da troca")
			must(t, p.Locator("a.botao").First().Click())

			p.has("#guia", "Passo 1 de 6")
			p.fits()
			p.shot("1-agenda-" + name)
			p.click("Trocar este plantão")
			p.has("#app", "Você sai da Clínica Norte às 07:00 desse dia. Só você vê este aviso.")
			p.fits()
			p.shot("2-pedir-" + name)
			p.click("Criar mensagem para o WhatsApp")
			p.has(".balao", "sábado, 16/01")
			p.shot("3-mensagem-" + name)
			p.click("Mandar no grupo")
			p.has("#app", "Por enquanto, o dia 12 ainda é seu")
			p.click("Ver o celular do Diego")
			p.click("Ver e aceitar a troca")
			p.has("#app", "Dentro de todas as regras do setor")
			p.hasNot("#app", "Clínica Norte")
			p.shot("4-aceitar-" + name)
			p.click("Aceitar e folgar no dia 16")
			p.click("Ver o celular da Patrícia")
			p.has("h1", "2 trocas esperando você")
			p.click("Renata e Diego")
			p.hasNot("#app", "Clínica Norte")
			p.fits()
			p.shot("5-decidir-" + name)
			p.click("Aprovar")
			p.has("h1", "1 troca esperando você")
			p.click("Voltar para a Renata")
			p.has("h1", "Troca aprovada")
			p.has("#app", "2 das 3 trocas")
			p.shot("6-aprovada-" + name)
			p.click("Abrir comprovante")
			p.has("table", "Diego Martins")
			p.fits()
			p.shot("7-comprovante-" + name)
			p.instrucao()
			p.click("Agenda")
			if n, err := p.GetByRole("button", pw.PageGetByRoleOptions{Name: "Sábado, 16 de janeiro"}).Count(); err != nil || n != 1 {
				t.Errorf("o dia 16 devia estar na agenda da Renata: %d, %v", n, err)
			}
			if n, _ := p.GetByRole("button", pw.PageGetByRoleOptions{Name: "Terça, 12 de janeiro"}).Count(); n != 0 {
				t.Error("o dia 12 devia ter saído da agenda da Renata")
			}
		})
	}
}

func TestAvisoExigeJustificativa(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	p.click("Patrícia coordena")
	p.click("Marcos e Luana")
	p.has("#app", "Luana passaria do limite de 3 trocas")
	p.click("Aprovar")
	p.has(".erro", "Escreva a justificativa")
	must(t, p.Locator("textarea").Fill(`<img src=x onerror="alert(1)">`))
	p.click("Aprovar")
	p.has("#app", "Aprovada")
	p.shot("aprovar-lista")
}

func TestRecusaExigeMotivo(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	p.aceita()
	p.click("Ver o celular da Patrícia")
	p.click("Renata e Diego")
	p.click("Recusar")
	p.click("Confirmar recusa")
	p.has(".erro", "Escreva o motivo")
	p.shot("recusar")
	must(t, p.Locator("textarea").Fill("Falta gente <b>no dia</b> 12"))
	p.click("Confirmar recusa")
	p.click("Ver como ficou para a Renata")
	p.click("Folga 12/01")
	p.has("#app", "Falta gente <b>no dia</b> 12")
	p.click("Agenda")
	if n, _ := p.GetByRole("button", pw.PageGetByRoleOptions{Name: "Terça, 12 de janeiro"}).Count(); n != 1 {
		t.Error("o dia 12 devia continuar com a Renata")
	}
}

func TestRegraBloqueia(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	p.click("Patrícia coordena")
	p.click("Regras")
	p.shot("regras")
	_, err := p.Locator("[data-regra-acao=limite]").SelectOption(pw.SelectOptionValues{Values: &[]string{"bloqueia"}})
	must(t, err)
	p.Locator("#app").GetByRole("button", pw.LocatorGetByRoleOptions{Name: "Aprovar"}).Click()
	p.click("Marcos e Luana")
	p.has("#app", "Uma regra do setor bloqueia esta troca")
	if off, err := p.Locator("[data-acao=aprovar]").IsDisabled(); err != nil || !off {
		t.Error("aprovar devia estar desligado")
	}
	p.click("Painel")
	p.has("#app", "71%")
	p.shot("painel")
	must(t, p.Locator("[data-campo=porFora]").Fill("22"))
	must(t, p.Locator("[data-campo=porFora]").Blur())
	p.has("#app", "50%")
}

func TestCoberturaViraDivida(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	p.click("Trocar este plantão")
	must(t, p.Locator("[data-acao=opcao][data-v='16']").Uncheck())
	if off, _ := p.Locator("[data-acao=criar]").IsDisabled(); !off {
		t.Error("sem opção de volta, não devia criar a mensagem")
	}
	must(t, p.Locator("[data-acao=depois]").Check())
	p.click("Criar mensagem para o WhatsApp")
	p.click("Mandar no grupo")
	p.click("Ver o celular do Diego")
	p.click("Ver e aceitar a troca")
	p.click("Aceitar e combinar depois")
	p.click("Ver o celular da Patrícia")
	p.click("Renata e Diego")
	p.shot("decidir-cobertura")
	must(t, p.Locator("textarea, [data-acao=aprovar]").First().WaitFor())
	if n, _ := p.Locator("textarea").Count(); n > 0 { // Diego passa de 24 horas na semana
		must(t, p.Locator("textarea").Fill("Diego concordou"))
	}
	p.click("Aprovar")
	p.click("Voltar para a Renata")
	p.click("Devidos")
	p.has("h2", "Você deve 2")
	p.shot("devidos")
}

// Os limites exatos de cada regra, com as funções que a demonstração usa.
func TestRegras(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	got, err := p.Evaluate(`async () => {
  const { conferir, avisoPrivado, semana } = await import('./regras.js');
  const { comeco } = await import('./dados.js');
  const e = comeco(), t = { pede: 'renata', aceita: 'diego', folga: 12, volta: 16 };
  const ruins = (m = {}, x = {}) => conferir({ ...e, ...m }, { ...t, ...x }).filter((r) => !r.ok).map((r) => r.id).join();
  const regra = (id, valor) => ({ regras: { ...e.regras, [id]: { valor, acao: 'avisa' } } });
  const falhas = [], igual = (n, a, b) => { if (a !== b) falhas.push(n + ': ' + a + ' em vez de ' + b); };
  igual('troca boa', ruins(), '');
  igual('3ª troca', ruins({ usadas: { ...e.usadas, renata: 2 } }), '');
  igual('4ª troca', ruins({ usadas: { ...e.usadas, renata: 3 } }), 'limite');
  igual('descanso exato', ruins(regra('descanso', 12)), '');
  igual('descanso curto', ruins(regra('descanso', 13)), 'descanso');
  igual('semana a mais', ruins({}, { volta: 23 }), 'semana');
  igual('semana exata', ruins(regra('semana', 36), { volta: 23 }), '');
  igual('antecedência exata', ruins({ agora: Date.UTC(2027, 0, 11, 7) }), '');
  igual('antecedência curta', ruins({ agora: Date.UTC(2027, 0, 11, 7, 1) }), 'antecedencia');
  igual('mesmo horário', ruins({}, { aceita: 'luana', folga: 12, volta: 15 }).includes('horario'), false);
  igual('horário ocupado', ruins({ plantoes: [...e.plantoes, { quem: 'diego', dia: 12, hora: 7, horas: 12 }] }).split(',')[0], 'horario');
  igual('função', ruins({ pessoas: { ...e.pessoas, diego: { nome: 'Diego', funcao: 'Enfermeiro(a)' } } }), 'funcao');
  igual('semana começa na segunda', semana(10) + 1, semana(11));
  igual('domingo na mesma semana', semana(17), semana(11));
  igual('saindo da noite', avisoPrivado(e.outros.renata, 14, 11), 'Você sai da Clínica Norte às 07:00 desse dia.');
  igual('entrando à noite', avisoPrivado(e.outros.renata, 13, 11), 'Você entra na Clínica Norte às 19:00 desse dia.');
  igual('dia livre', avisoPrivado(e.outros.renata, 16, 11), '');
  return falhas.join('\n');
}`)
	must(t, err)
	if got != "" {
		t.Error(got)
	}
}

// instrucao falha se a instrução do passeio estiver fora da vista depois de mudar de tela.
func (p *tab) instrucao() {
	p.t.Helper()
	v, err := p.Evaluate(`() => { const r = document.getElementById('guia').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight }`)
	must(p.t, err)
	if v != true {
		p.t.Error("a instrução do passeio está fora da vista")
	}
}

func TestRecomecar(t *testing.T) {
	t.Parallel()
	p := open(t, "demo/", 390)
	p.aceita()
	p.click("Recomeçar a demonstração")
	p.has("#guia", "Passo 1 de 6")
	p.has("h1", "Janeiro")
}

// Em telas estreitas nada pode rolar para o lado.
func TestTelaEstreita(t *testing.T) {
	t.Parallel()
	for _, path := range []string{"", "demo/"} {
		open(t, path, 320).fits()
	}
	p := open(t, "demo/", 900)
	p.fits()
	p.click("Patrícia coordena")
	p.fits()
}
