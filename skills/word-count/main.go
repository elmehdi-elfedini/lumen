package main

import (
	"fmt"
	"os"
	"strings"
)

func main() {
	fmt.Println("Words:", len(strings.Fields(strings.Join(os.Args[1:], " "))))
}
