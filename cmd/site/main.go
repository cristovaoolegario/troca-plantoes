// O comando site serve a apresentação e a demonstração, ou escreve-as numa pasta.
package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"time"

	"troca-plantoes/site"
)

func main() {
	out := flag.String("out", "", "pasta onde escrever o site, em vez de servir")
	addr := flag.String("addr", "127.0.0.1:8090", "endereço onde servir")
	flag.Parse()

	if *out != "" {
		if err := site.Build(*out); err != nil {
			log.Fatal(err)
		}
		return
	}
	fmt.Println("Abra http://" + *addr)
	s := &http.Server{Addr: *addr, Handler: http.FileServerFS(site.Files()), ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(s.ListenAndServe())
}
