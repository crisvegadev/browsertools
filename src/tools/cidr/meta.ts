import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "cidr-subnet-calculator",
  id: "cidr",
  category: "generators",
  icon: "NET",
  name: { es: "Calculadora CIDR / Subred", en: "CIDR / Subnet Calculator" },
  shortName: { es: "CIDR", en: "CIDR" },
  description: {
    es: "Calcula rango, máscara, broadcast y número de hosts a partir de notación CIDR (IPv4).",
    en: "Compute range, mask, broadcast and host count from CIDR notation (IPv4).",
  },
  keywords: {
    es: ["cidr", "subred", "subnet", "red", "network", "mask", "ip", "broadcast", "hosts", "calculadora cidr", "calcular cidr", "rango cidr", "calculadora de subredes", "cidr calculator"],
    en: ["cidr", "subnet", "network", "mask", "ip", "broadcast", "hosts", "range", "cidr calculator", "cidr range calculator", "cidr calculator online", "calculate cidr", "subnet calculator"],
  },
  longDescription: {
    es: "CIDR (Classless Inter-Domain Routing) es la notación moderna para definir subredes IPv4, por ejemplo 192.168.1.0/24. Esta herramienta descompone la notación en rango de IPs, máscara de red, dirección de broadcast y cantidad de hosts utilizables, útil para planificar redes, VPNs y reglas de firewall.",
    en: "CIDR (Classless Inter-Domain Routing) is the modern notation for defining IPv4 subnets, e.g. 192.168.1.0/24. This tool expands the notation into IP range, network mask, broadcast address and usable host count — handy for network planning, VPNs and firewall rules.",
  },
  seoTitle: {
    es: "Calculadora CIDR – Rango y subred IPv4",
    en: "CIDR Calculator – IPv4 Subnet & Range",
  },
  seoDescription: {
    es: "Calculadora CIDR online: obtén el rango IPv4, red, broadcast, máscara de subred y wildcard y hosts utilizables. Todo en tu navegador, sin subir nada.",
    en: "CIDR calculator online: get the IPv4 range, network, broadcast, subnet and wildcard mask and usable hosts for any prefix. Runs in your browser, no upload.",
  },
  load: () => import("./CidrTool"),
};
