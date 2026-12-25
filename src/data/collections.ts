import type { CategorySlug } from "../lib/catalog";

export interface ComparePair {
  slug: string;
  title: string;
  titleZh: string;
  leftSlug: string;
  rightSlug: string;
  cat: CategorySlug;
  devices: number;
  techs: number;
  employees: number;
}

export interface BudgetScenario {
  slug: string;
  title: string;
  titleZh: string;
  cat: CategorySlug;
  devices: number;
  techs: number;
  employees: number;
  cycle: "annual" | "monthly";
  note: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  titleZh: string;
  desc: string;
  descZh: string;
  publishedDate: string;
  cat: CategorySlug;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "jamf-pro-vs-hexnode", title: "Jamf Pro vs Hexnode UEM", titleZh: "Jamf Pro 与 Hexnode UEM 对比", leftSlug: "jamf-pro", rightSlug: "hexnode", cat: "mdm-uem", devices: 50, techs: 3, employees: 50 },
  { slug: "jamf-pro-vs-jamf-now", title: "Jamf Pro vs Jamf Now", titleZh: "Jamf Pro 与 Jamf Now 对比", leftSlug: "jamf-pro", rightSlug: "jamf-now", cat: "mdm-uem", devices: 50, techs: 2, employees: 50 },
  { slug: "jamf-now-vs-simplemdm", title: "Jamf Now vs SimpleMDM", titleZh: "Jamf Now 与 SimpleMDM 对比", leftSlug: "jamf-now", rightSlug: "simplemdm", cat: "mdm-uem", devices: 50, techs: 2, employees: 50 },
  { slug: "hexnode-vs-scalefusion", title: "Hexnode UEM vs Scalefusion", titleZh: "Hexnode UEM 与 Scalefusion 对比", leftSlug: "hexnode", rightSlug: "scalefusion", cat: "mdm-uem", devices: 100, techs: 3, employees: 100 },
  { slug: "scalefusion-vs-esper", title: "Scalefusion vs Esper", titleZh: "Scalefusion 与 Esper 对比", leftSlug: "scalefusion", rightSlug: "esper", cat: "mdm-uem", devices: 100, techs: 3, employees: 100 },
  { slug: "simplemdm-vs-trio", title: "SimpleMDM vs Trio", titleZh: "SimpleMDM 与 Trio 对比", leftSlug: "simplemdm", rightSlug: "trio", cat: "mdm-uem", devices: 50, techs: 2, employees: 50 },
  { slug: "headwind-mdm-vs-mambo-emm", title: "Headwind MDM vs Mambo EMM", titleZh: "Headwind MDM 与 Mambo EMM 对比", leftSlug: "headwind-mdm", rightSlug: "mambo-emm", cat: "mdm-uem", devices: 100, techs: 2, employees: 100 },
  { slug: "fleet-mdm-vs-jamf-pro", title: "Fleet Premium vs Jamf Pro", titleZh: "Fleet Premium 与 Jamf Pro 对比", leftSlug: "fleet-mdm", rightSlug: "jamf-pro", cat: "mdm-uem", devices: 100, techs: 3, employees: 100 },
  { slug: "swif-ai-vs-electric", title: "Swif vs Electric", titleZh: "Swif 与 Electric 对比", leftSlug: "swif-ai", rightSlug: "electric", cat: "mdm-uem", devices: 50, techs: 2, employees: 50 },
  { slug: "fleetdm-oss-vs-micromdm", title: "Fleet OSS vs MicroMDM", titleZh: "Fleet OSS 与 MicroMDM 对比", leftSlug: "fleetdm-oss", rightSlug: "micromdm", cat: "mdm-uem", devices: 100, techs: 3, employees: 100 },

  { slug: "level-io-vs-gorelo", title: "Level vs Gorelo", titleZh: "Level 与 Gorelo 对比", leftSlug: "level-io", rightSlug: "gorelo", cat: "rmm-patching", devices: 100, techs: 3, employees: 100 },
  { slug: "syncro-vs-gorelo", title: "Syncro vs Gorelo", titleZh: "Syncro 与 Gorelo 对比", leftSlug: "syncro", rightSlug: "gorelo", cat: "rmm-patching", devices: 150, techs: 4, employees: 150 },
  { slug: "automox-vs-itarian", title: "Automox vs ITarian RMM", titleZh: "Automox 与 ITarian RMM 对比", leftSlug: "automox", rightSlug: "itarian", cat: "rmm-patching", devices: 100, techs: 3, employees: 100 },
  { slug: "pdq-deploy-vs-patch-my-pc", title: "PDQ Connect vs Patch My PC", titleZh: "PDQ Connect 与 Patch My PC 对比", leftSlug: "pdq-deploy", rightSlug: "patch-my-pc", cat: "rmm-patching", devices: 250, techs: 4, employees: 250 },
  { slug: "manageengine-patch-vs-automox", title: "ManageEngine Patch vs Automox", titleZh: "ManageEngine Patch 与 Automox 对比", leftSlug: "manageengine-patch", rightSlug: "automox", cat: "rmm-patching", devices: 100, techs: 2, employees: 100 },
  { slug: "level-io-vs-meshcentral", title: "Level vs MeshCentral OSS", titleZh: "Level 与 MeshCentral 开源对比", leftSlug: "level-io", rightSlug: "meshcentral", cat: "rmm-patching", devices: 100, techs: 3, employees: 100 },

  { slug: "splashtop-vs-screenconnect", title: "Splashtop vs ScreenConnect", titleZh: "Splashtop 与 ScreenConnect 对比", leftSlug: "splashtop", rightSlug: "screenconnect", cat: "remote-support", devices: 50, techs: 3, employees: 20 },
  { slug: "zoho-assist-vs-isl-online", title: "Zoho Assist vs ISL Online", titleZh: "Zoho Assist 与 ISL Online 对比", leftSlug: "zoho-assist", rightSlug: "isl-online", cat: "remote-support", devices: 50, techs: 3, employees: 20 },
  { slug: "remotepc-vs-rustdesk-pro", title: "RemotePC vs RustDesk Pro", titleZh: "RemotePC 与 RustDesk Pro 对比", leftSlug: "remotepc", rightSlug: "rustdesk-pro", cat: "remote-support", devices: 50, techs: 3, employees: 50 },
  { slug: "rustdesk-vs-guacamole", title: "RustDesk OSS vs Apache Guacamole", titleZh: "RustDesk 与 Apache Guacamole 对比", leftSlug: "rustdesk", rightSlug: "guacamole", cat: "remote-support", devices: 100, techs: 4, employees: 100 },
  { slug: "parsec-vs-splashtop", title: "Parsec Teams vs Splashtop", titleZh: "Parsec Teams 与 Splashtop 对比", leftSlug: "parsec", rightSlug: "splashtop", cat: "remote-support", devices: 25, techs: 2, employees: 25 },
  { slug: "termius-teams-vs-royal-ts", title: "Termius Team vs Royal TS", titleZh: "Termius Team 与 Royal TS 对比", leftSlug: "termius-teams", rightSlug: "royal-ts", cat: "remote-support", devices: 50, techs: 5, employees: 25 },

  { slug: "tailscale-vs-twingate", title: "Tailscale vs Twingate", titleZh: "Tailscale 与 Twingate 对比", leftSlug: "tailscale", rightSlug: "twingate", cat: "zero-trust-access", devices: 50, techs: 3, employees: 50 },
  { slug: "cloudflare-zt-vs-tailscale", title: "Cloudflare Zero Trust vs Tailscale", titleZh: "Cloudflare Zero Trust 与 Tailscale 对比", leftSlug: "cloudflare-zt", rightSlug: "tailscale", cat: "zero-trust-access", devices: 50, techs: 3, employees: 50 },
  { slug: "firezone-cloud-vs-twingate", title: "Firezone Cloud vs Twingate", titleZh: "Firezone Cloud 与 Twingate 对比", leftSlug: "firezone-cloud", rightSlug: "twingate", cat: "zero-trust-access", devices: 50, techs: 3, employees: 50 },
  { slug: "nordlayer-vs-openvpn-cloud", title: "NordLayer vs OpenVPN CloudConnexa", titleZh: "NordLayer 与 OpenVPN CloudConnexa 对比", leftSlug: "nordlayer", rightSlug: "openvpn-cloud", cat: "zero-trust-access", devices: 50, techs: 3, employees: 50 },
  { slug: "headscale-vs-netbird-oss", title: "Headscale vs NetBird OSS", titleZh: "Headscale 与 NetBird 开源对比", leftSlug: "headscale", rightSlug: "netbird-oss", cat: "zero-trust-access", devices: 100, techs: 3, employees: 100 },

  { slug: "bitwarden-biz-vs-1password-biz", title: "Bitwarden Teams vs 1Password Business", titleZh: "Bitwarden Teams 与 1Password Business 对比", leftSlug: "bitwarden-biz", rightSlug: "1password-biz", cat: "password-managers", devices: 50, techs: 2, employees: 50 },
  { slug: "bitwarden-biz-vs-zoho-vault", title: "Bitwarden Teams vs Zoho Vault", titleZh: "Bitwarden Teams 与 Zoho Vault 对比", leftSlug: "bitwarden-biz", rightSlug: "zoho-vault", cat: "password-managers", devices: 50, techs: 2, employees: 50 },
  { slug: "vaultwarden-vs-keepassxc", title: "Vaultwarden vs KeePassXC", titleZh: "Vaultwarden 与 KeePassXC 对比", leftSlug: "vaultwarden", rightSlug: "keepassxc", cat: "password-managers", devices: 50, techs: 2, employees: 50 },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "mdm-15devices-1tech-annual", title: "15 Devices · 1 Tech MDM", titleZh: "15 台设备 · 1 技师终端管理", cat: "mdm-uem", devices: 15, techs: 1, employees: 15, cycle: "annual", note: "Entry minimum tier check for Hexnode and Apple startup teams." },
  { slug: "mdm-25devices-2techs-annual", title: "25 Devices · 2 Techs MDM", titleZh: "25 台设备 · 2 技师终端管理", cat: "mdm-uem", devices: 25, techs: 2, employees: 25, cycle: "annual", note: "Meets Jamf Pro 25-device minimum on annual billing." },
  { slug: "mdm-50devices-3techs-annual", title: "50 Devices · 3 Techs MDM", titleZh: "50 台设备 · 3 技师终端管理", cat: "mdm-uem", devices: 50, techs: 3, employees: 50, cycle: "annual", note: "Mid-market benchmark comparing Jamf, Hexnode, SimpleMDM, and Trio." },
  { slug: "mdm-100devices-4techs-annual", title: "100 Devices · 4 Techs MDM", titleZh: "100 台设备 · 4 技师终端管理", cat: "mdm-uem", devices: 100, techs: 4, employees: 100, cycle: "annual", note: "Growing cross-OS fleet budget on annual commitment." },
  { slug: "mdm-250devices-6techs-annual", title: "250 Devices · 6 Techs MDM", titleZh: "250 台设备 · 6 技师终端管理", cat: "mdm-uem", devices: 250, techs: 6, employees: 250, cycle: "annual", note: "Multi-office device fleet scaling benchmark." },
  { slug: "mdm-500devices-10techs-annual", title: "500 Devices · 10 Techs MDM", titleZh: "500 台设备 · 10 技师终端管理", cat: "mdm-uem", devices: 500, techs: 10, employees: 500, cycle: "annual", note: "Large fleet reference before enterprise volume quotes." },

  { slug: "rmm-10devices-1tech-annual", title: "10 Devices Free RMM Threshold", titleZh: "10 台设备免费 RMM 临界测算", cat: "rmm-patching", devices: 10, techs: 1, employees: 10, cycle: "annual", note: "Shows Level's first-10-devices-free threshold vs per-tech plans." },
  { slug: "rmm-50devices-2techs-annual", title: "50 Devices · 2 Techs RMM", titleZh: "50 台设备 · 2 技师远程运维", cat: "rmm-patching", devices: 50, techs: 2, employees: 50, cycle: "annual", note: "Compares per-device RMM against per-tech MSP bundles." },
  { slug: "rmm-100devices-3techs-annual", title: "100 Devices · 3 Techs RMM", titleZh: "100 台设备 · 3 技师远程运维", cat: "rmm-patching", devices: 100, techs: 3, employees: 100, cycle: "annual", note: "Hits PDQ Connect 100-device minimum threshold." },
  { slug: "rmm-250devices-4techs-annual", title: "250 Devices · 4 Techs MSP", titleZh: "250 台设备 · 4 技师 MSP 预算", cat: "rmm-patching", devices: 250, techs: 4, employees: 250, cycle: "annual", note: "Typical crossover where per-tech beats per-device pricing." },
  { slug: "rmm-500devices-5techs-annual", title: "500 Devices · 5 Techs MSP", titleZh: "500 台设备 · 5 技师 MSP 预算", cat: "rmm-patching", devices: 500, techs: 5, employees: 500, cycle: "annual", note: "High device-to-tech ratio favors Syncro and Gorelo." },
  { slug: "rmm-100devices-3techs-monthly", title: "100 Devices · 3 Techs Monthly", titleZh: "100 台设备 · 3 技师按月付", cat: "rmm-patching", devices: 100, techs: 3, employees: 100, cycle: "monthly", note: "Month-to-month flexibility cost vs annual billing." },

  { slug: "remote-1tech-25devices-annual", title: "1 Tech · 25 Computers Support", titleZh: "1 技师 · 25 台远程支持", cat: "remote-support", devices: 25, techs: 1, employees: 10, cycle: "annual", note: "Solo IT administrator remote desktop budget." },
  { slug: "remote-3techs-50devices-annual", title: "3 Techs · 50 Computers Desk", titleZh: "3 技师 · 50 台远程桌面支持", cat: "remote-support", devices: 50, techs: 3, employees: 50, cycle: "annual", note: "Helpdesk pricing comparing ScreenConnect, Zoho Assist, and ISL." },
  { slug: "remote-5techs-100devices-annual", title: "5 Techs · 100 Computers Desk", titleZh: "5 技师 · 100 台远程桌面支持", cat: "remote-support", devices: 100, techs: 5, employees: 100, cycle: "annual", note: "Mid-size support desk comparing flat-tier and concurrent seats." },
  { slug: "remote-10techs-250devices-annual", title: "10 Techs · 250 Computers Desk", titleZh: "10 技师 · 250 台远程桌面支持", cat: "remote-support", devices: 250, techs: 10, employees: 250, cycle: "annual", note: "Self-hosted RustDesk Pro vs SaaS remote support seats." },

  { slug: "ztna-15users-annual", title: "15 Users Zero-Trust Access", titleZh: "15 人零信任接入预算", cat: "zero-trust-access", devices: 20, techs: 2, employees: 15, cycle: "annual", note: "Cloudflare Zero Trust stays $0 under 50 users." },
  { slug: "ztna-50users-annual", title: "50 Users Zero-Trust Access", titleZh: "50 人零信任接入预算", cat: "zero-trust-access", devices: 50, techs: 3, employees: 50, cycle: "annual", note: "Right at the Cloudflare 50-user free boundary." },
  { slug: "ztna-100users-annual", title: "100 Users Zero-Trust Access", titleZh: "100 人零信任接入预算", cat: "zero-trust-access", devices: 100, techs: 4, employees: 100, cycle: "annual", note: "Compares Firezone, Twingate, Tailscale, NordLayer, and OpenVPN." },
  { slug: "ztna-250users-annual", title: "250 Users Zero-Trust Access", titleZh: "250 人零信任接入预算", cat: "zero-trust-access", devices: 250, techs: 6, employees: 250, cycle: "annual", note: "Large remote team comparing managed ZTNA vs Headscale." },

  { slug: "pw-10users-annual", title: "10 Users Team Password Vault", titleZh: "10 人团队密码库预算", cat: "password-managers", devices: 15, techs: 2, employees: 10, cycle: "annual", note: "Small team baseline across Zoho Vault, Bitwarden, and 1Password." },
  { slug: "pw-50users-annual", title: "50 Users Team Password Vault", titleZh: "50 人团队密码库预算", cat: "password-managers", devices: 50, techs: 3, employees: 50, cycle: "annual", note: "Mid-market SaaS vault vs self-hosted Vaultwarden." },
  { slug: "pw-100users-annual", title: "100 Users Team Password Vault", titleZh: "100 人团队密码库预算", cat: "password-managers", devices: 100, techs: 4, employees: 100, cycle: "annual", note: "Evaluates annual dollar spread at 100 employee seats." },
  { slug: "pw-250users-annual", title: "250 Users Team Password Vault", titleZh: "250 人团队密码库预算", cat: "password-managers", devices: 250, techs: 6, employees: 250, cycle: "annual", note: "Enterprise seat cost spread before SSO upgrades." },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "mdm-and-rmm-per-device-vs-per-tech-pricing-2026",
    title: "MDM and RMM Pricing in 2026: Per-Device vs Per-Technician Crossover",
    titleZh: "2026 终端管理与远程运维定价指南：按设备与按技师的成本分界",
    desc: "Verified 2026 rate cards across Jamf, Hexnode, Scalefusion, SimpleMDM, Level, Gorelo, Syncro, PDQ, and Automox with worked break-even math.",
    descZh: "汇总 Jamf、Hexnode、Scalefusion、SimpleMDM、Level、Gorelo、Syncro、PDQ 与 Automox 等 2026 公开价目表与盈亏分界测算。",
    publishedDate: "2026-12-25",
    cat: "mdm-uem",
  },
  {
    slug: "remote-desktop-and-support-software-budget-2026",
    title: "Remote Desktop & Support Software Budgets in 2026",
    titleZh: "2026 远程桌面与 IT 远程支持软件预算分析",
    desc: "Side-by-side breakdown of Splashtop, ScreenConnect, Zoho Assist, ISL Online, Parsec, RemotePC, RustDesk Pro, and Termius Teams.",
    descZh: "对比 Splashtop、ScreenConnect、Zoho Assist、ISL Online、Parsec、RemotePC、RustDesk Pro 与 Termius 的并发席位与整档定价。",
    publishedDate: "2026-12-25",
    cat: "remote-support",
  },
  {
    slug: "zero-trust-ztna-and-team-password-tco-2026",
    title: "Zero-Trust Access (ZTNA) & Team Password Manager TCO in 2026",
    titleZh: "2026 零信任接入（ZTNA）与团队密码管理总成本测算",
    desc: "Annual seat math for Tailscale, Twingate, Cloudflare Zero Trust, Firezone, NordLayer, OpenVPN, Bitwarden, 1Password, and Zoho Vault.",
    descZh: "拆解 Tailscale、Twingate、Cloudflare Zero Trust、Firezone、NordLayer、OpenVPN、Bitwarden、1Password 与 Zoho Vault 的年费差异。",
    publishedDate: "2026-12-25",
    cat: "zero-trust-access",
  },
  {
    slug: "open-source-mdm-rmm-remote-and-vault-guide-2026",
    title: "Open-Source MDM, RMM, Remote Desktop & Vault Alternatives (2026)",
    titleZh: "2026 活跃开源终端管理、远程桌面、零信任与密码库指南",
    desc: "All 27 verified active GitHub repositories with exact licenses, star counts, last push dates, and realistic self-hosting cost caveats.",
    descZh: "收录全部 27 个近期活跃 GitHub 开源仓库，列明原始许可协议、星标数、最近更新日期及自建服务器隐性成本。",
    publishedDate: "2026-12-25",
    cat: "rmm-patching",
  },
];
