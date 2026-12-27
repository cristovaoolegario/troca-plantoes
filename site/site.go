// Package site guarda a apresentação e a demonstração, que são arquivos estáticos.
package site

import (
	"embed"
	"io/fs"
	"os"
)

//go:embed public
var files embed.FS

// Files devolve o site pronto para servir.
func Files() fs.FS {
	public, err := fs.Sub(files, "public")
	if err != nil {
		panic(err) // só falha se o embed acima estiver errado
	}
	return public
}

// Build escreve o site em dir. Não substitui arquivos que já existam.
func Build(dir string) error { return os.CopyFS(dir, Files()) }
