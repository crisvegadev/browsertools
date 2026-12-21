import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_INPUT = "10.20.30.40/22";

const SAMPLE_OUTPUT = `cidr          10.20.30.40/22
network       10.20.28.0
broadcast     10.20.31.255
first host    10.20.28.1
last host     10.20.31.254
mask          255.255.252.0
wildcard      0.0.3.255
binary mask   11111111.11111111.11111100.00000000
total         1,024
usable hosts  1,022`;

export const cidrSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Type an IPv4 address with a prefix length and this CIDR calculator shows the full range as you type: network and broadcast address, first and last usable host, subnet mask, wildcard mask, binary mask and host counts. The math runs in your browser, so your internal addressing plan never leaves your device.",
    sections: [
      {
        heading: "How to calculate a CIDR range",
        paragraphs: [
          "The number after the slash says how many leading bits belong to the network. A /22 keeps 22 bits, which gives the mask 255.255.252.0 and leaves 10 bits for hosts: 2^10 = 1,024 addresses. The network address is your IP with the host bits set to 0, and the broadcast address is the same IP with the host bits set to 1.",
          "You do not need to start from the network address. Enter any IP inside the block and the calculator finds the block for you: 10.20.30.40/22 belongs to the range 10.20.28.0 – 10.20.31.255. The usable hosts exclude the network and broadcast addresses.",
        ],
        example: [
          { label: "Input", code: SAMPLE_INPUT },
          { label: "Result", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Edge cases: /31, /32 and plain IPs",
        paragraphs: [
          "A /31 has two addresses and both count as usable, following the point-to-point link convention (RFC 3021), so 10.0.0.0/31 reports 2 usable hosts. A /32 is a single host. If you type an address without a prefix, such as 8.8.8.8, it is treated as a /32.",
          "The wildcard mask is the inverse of the subnet mask (0.0.3.255 for a /22) and is what Cisco ACLs and OSPF network statements expect. The tool works with IPv4 only: IPv6 prefixes such as 2001:db8::/32 are rejected. It also does not split a block into smaller subnets or turn an arbitrary start–end range into CIDR blocks.",
        ],
      },
    ],
    howTo: [
      {
        name: "Enter an address",
        text: "Type an IPv4 address with its prefix, for example 192.168.1.0/24. A plain IP is read as /32.",
      },
      {
        name: "Read the range",
        text: "The network, broadcast, first and last host, masks and host counts update instantly. An invalid input shows an error instead.",
      },
      {
        name: "Copy a value",
        text: "Use the copy button next to any row to paste it into a firewall rule, a VPC config or a router.",
      },
    ],
    faq: [
      {
        question: "How do I calculate CIDR usable hosts?",
        answer:
          "Subtract the prefix from 32 to get the host bits, raise 2 to that power and subtract 2 for the network and broadcast addresses. A /24 has 2^8 = 256 addresses and 254 usable hosts. The calculator shows both numbers.",
      },
      {
        question: "Can I enter an IP that is not the network address?",
        answer:
          "Yes. The cidr row keeps the address you typed and the other rows show the block it belongs to. 172.16.5.9/12, for example, gives the network 172.16.0.0 and the broadcast 172.31.255.255.",
      },
      {
        question: "Does this CIDR calculator support IPv6?",
        answer:
          "No. It only accepts IPv4 addresses with a prefix from /0 to /32. IPv6 notation is reported as invalid.",
      },
      {
        question: "Is my network data sent anywhere?",
        answer:
          "No. The CIDR calculator runs entirely in your browser. Nothing you type is uploaded and there is no account or sign-up.",
      },
    ],
  },
  es: {
    intro:
      "Escribe una dirección IPv4 con su longitud de prefijo y esta calculadora CIDR muestra el rango completo mientras escribes: dirección de red y de broadcast, primer y último host utilizable, máscara de subred, máscara wildcard, máscara en binario y número de hosts. El cálculo corre en tu navegador, así que tu plan de direcciones internas nunca sale de tu dispositivo.",
    sections: [
      {
        heading: "Cómo calcular un rango CIDR",
        paragraphs: [
          "El número después de la diagonal indica cuántos bits iniciales pertenecen a la red. Un /22 conserva 22 bits, lo que da la máscara 255.255.252.0 y deja 10 bits para hosts: 2^10 = 1,024 direcciones. La dirección de red es tu IP con los bits de host en 0, y la de broadcast es la misma IP con los bits de host en 1.",
          "No necesitas empezar desde la dirección de red. Escribe cualquier IP dentro del bloque y la calculadora encuentra el bloque por ti: 10.20.30.40/22 pertenece al rango 10.20.28.0 – 10.20.31.255. Los hosts utilizables excluyen las direcciones de red y de broadcast.",
        ],
        example: [
          { label: "Entrada", code: SAMPLE_INPUT },
          { label: "Resultado", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Casos especiales: /31, /32 e IPs sin prefijo",
        paragraphs: [
          "Un /31 tiene dos direcciones y ambas cuentan como utilizables, según la convención de enlaces punto a punto (RFC 3021), así que 10.0.0.0/31 reporta 2 hosts utilizables. Un /32 es un solo host. Si escribes una dirección sin prefijo, como 8.8.8.8, se trata como /32.",
          "La máscara wildcard es el inverso de la máscara de subred (0.0.3.255 para un /22) y es la que esperan las ACL de Cisco y los comandos network de OSPF. La herramienta solo trabaja con IPv4: los prefijos IPv6 como 2001:db8::/32 se rechazan. Tampoco divide un bloque en subredes más pequeñas ni convierte un rango inicio–fin arbitrario en bloques CIDR.",
        ],
      },
    ],
    howTo: [
      {
        name: "Escribe una dirección",
        text: "Escribe una dirección IPv4 con su prefijo, por ejemplo 192.168.1.0/24. Una IP sin prefijo se lee como /32.",
      },
      {
        name: "Revisa el rango",
        text: "La red, el broadcast, el primer y último host, las máscaras y el número de hosts se actualizan al instante. Si la entrada no es válida, verás un error.",
      },
      {
        name: "Copia un valor",
        text: "Usa el botón de copiar junto a cualquier fila para pegarlo en una regla de firewall, la configuración de una VPC o un router.",
      },
    ],
    faq: [
      {
        question: "¿Cómo calculo los hosts utilizables de un CIDR?",
        answer:
          "Resta el prefijo a 32 para obtener los bits de host, eleva 2 a esa potencia y resta 2 por las direcciones de red y de broadcast. Un /24 tiene 2^8 = 256 direcciones y 254 hosts utilizables. La calculadora muestra ambos números.",
      },
      {
        question: "¿Puedo escribir una IP que no sea la dirección de red?",
        answer:
          "Sí. La fila cidr conserva la dirección que escribiste y las demás filas muestran el bloque al que pertenece. Por ejemplo, 172.16.5.9/12 da la red 172.16.0.0 y el broadcast 172.31.255.255.",
      },
      {
        question: "¿Esta calculadora CIDR soporta IPv6?",
        answer:
          "No. Solo acepta direcciones IPv4 con un prefijo de /0 a /32. La notación IPv6 se marca como inválida.",
      },
      {
        question: "¿Se envían mis datos de red a algún servidor?",
        answer:
          "No. La calculadora CIDR corre completamente en tu navegador. Nada de lo que escribes se sube y no necesitas cuenta ni registro.",
      },
    ],
  },
};
