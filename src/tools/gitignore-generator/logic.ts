export interface GitignoreTemplate {
  id: string;
  label: string;
  category: "language" | "framework" | "os" | "editor" | "tool";
  content: string;
}

export const TEMPLATES: GitignoreTemplate[] = [
  // --- OS ---
  {
    id: "macos",
    label: "macOS",
    category: "os",
    content: `.DS_Store
.AppleDouble
.LSOverride
Icon
._*
.DocumentRevisions-V100
.fseventsd
.Spotlight-V100
.TemporaryItems
.Trashes
.VolumeIcon.icns
.com.apple.timemachine.donotpresent`,
  },
  {
    id: "windows",
    label: "Windows",
    category: "os",
    content: `Thumbs.db
Thumbs.db:encryptable
ehthumbs.db
ehthumbs_vista.db
*.stackdump
[Dd]esktop.ini
$RECYCLE.BIN/
*.cab
*.msi
*.msix
*.msm
*.msp
*.lnk`,
  },
  {
    id: "linux",
    label: "Linux",
    category: "os",
    content: `*~
.fuse_hidden*
.directory
.Trash-*
.nfs*`,
  },
  // --- Editors ---
  {
    id: "vscode",
    label: "VS Code",
    category: "editor",
    content: `.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
!.vscode/*.code-snippets
.history/
*.vsix`,
  },
  {
    id: "jetbrains",
    label: "JetBrains (IntelliJ/WebStorm/PyCharm)",
    category: "editor",
    content: `.idea/
*.iml
*.iws
*.ipr
out/
cmake-build-*/`,
  },
  {
    id: "vim",
    label: "Vim",
    category: "editor",
    content: `*.swp
*.swo
*.swn
Session.vim
.netrwhist
tags`,
  },
  {
    id: "emacs",
    label: "Emacs",
    category: "editor",
    content: `*~
\\#*\\#
/.emacs.desktop
/.emacs.desktop.lock
*.elc
auto-save-list
tramp
.\\#*`,
  },
  // --- Languages ---
  {
    id: "node",
    label: "Node.js",
    category: "language",
    content: `node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*
.pnpm-store/
.npm
.yarn/cache
.yarn/unplugged
.yarn/build-state.yml
.yarn/install-state.gz
.yarn-integrity
.eslintcache
.stylelintcache
*.tsbuildinfo
coverage/
.nyc_output/
dist/
build/`,
  },
  {
    id: "python",
    label: "Python",
    category: "language",
    content: `__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
dist/
*.egg-info/
.eggs/
wheels/
pip-wheel-metadata/
share/python-wheels/
*.egg
MANIFEST
.venv/
venv/
env/
ENV/
.env
.pytest_cache/
.mypy_cache/
.ruff_cache/
.tox/
.coverage
.coverage.*
htmlcov/
.ipynb_checkpoints
pip-log.txt
pip-delete-this-directory.txt`,
  },
  {
    id: "go",
    label: "Go",
    category: "language",
    content: `*.exe
*.exe~
*.dll
*.so
*.dylib
*.test
*.out
/vendor/
go.work
go.work.sum`,
  },
  {
    id: "rust",
    label: "Rust",
    category: "language",
    content: `/target/
**/*.rs.bk
Cargo.lock
*.pdb`,
  },
  {
    id: "java",
    label: "Java",
    category: "language",
    content: `*.class
*.log
*.ctxt
.mtj.tmp/
*.jar
*.war
*.nar
*.ear
*.zip
*.tar.gz
*.rar
hs_err_pid*
replay_pid*`,
  },
  {
    id: "kotlin",
    label: "Kotlin",
    category: "language",
    content: `*.class
.gradle/
build/
!gradle/wrapper/gradle-wrapper.jar
!**/src/main/**/build/
!**/src/test/**/build/
local.properties`,
  },
  {
    id: "ruby",
    label: "Ruby",
    category: "language",
    content: `*.gem
*.rbc
/.config
/coverage/
/InstalledFiles
/pkg/
/spec/reports/
/spec/examples.txt
/test/tmp/
/test/version_tmp/
/tmp/
.byebug_history
.rspec_status
.yardoc/
_yardoc/
doc/
/rdoc/
/vendor/bundle
.bundle/
/lib/bundler/man/`,
  },
  {
    id: "php",
    label: "PHP",
    category: "language",
    content: `/vendor/
composer.phar
composer.lock
.phpunit.result.cache
.phpunit.cache/
.phpcs-cache
*.log`,
  },
  {
    id: "csharp",
    label: "C# / .NET",
    category: "language",
    content: `bin/
obj/
*.user
*.suo
*.userosscache
*.sln.docstates
.vs/
packages/
*.nupkg
*.snupkg
*.pdb`,
  },
  {
    id: "swift",
    label: "Swift",
    category: "language",
    content: `.build/
Packages/
Package.pins
Package.resolved
*.xcodeproj/xcuserdata/
*.xcworkspace/xcuserdata/
DerivedData/
.swiftpm/`,
  },
  {
    id: "dart",
    label: "Dart / Flutter",
    category: "language",
    content: `.dart_tool/
.packages
.pub-cache/
.pub/
build/
.flutter-plugins
.flutter-plugins-dependencies
.metadata
*.iml`,
  },
  // --- Frameworks ---
  {
    id: "nextjs",
    label: "Next.js",
    category: "framework",
    content: `.next/
out/
next-env.d.ts
.vercel/
.turbo/`,
  },
  {
    id: "nuxt",
    label: "Nuxt",
    category: "framework",
    content: `.nuxt/
.output/
.nitro/
.cache/
dist/`,
  },
  {
    id: "react-native",
    label: "React Native",
    category: "framework",
    content: `.expo/
.expo-shared/
*.jks
*.p8
*.p12
*.key
*.mobileprovision
*.orig.*
web-build/`,
  },
  {
    id: "angular",
    label: "Angular",
    category: "framework",
    content: `/dist/
/tmp/
/out-tsc/
/bazel-out/
.angular/cache/
.sass-cache/
connect.lock
coverage/
libpeerconnection.log
testem.log
/typings`,
  },
  {
    id: "vue",
    label: "Vue.js",
    category: "framework",
    content: `dist/
dist-ssr/
*.local
*.tsbuildinfo`,
  },
  {
    id: "django",
    label: "Django",
    category: "framework",
    content: `*.log
local_settings.py
db.sqlite3
db.sqlite3-journal
media/
staticfiles/`,
  },
  {
    id: "rails",
    label: "Ruby on Rails",
    category: "framework",
    content: `/.bundle
/log/*
/tmp/*
!/log/.keep
!/tmp/.keep
/storage/*
!/storage/.keep
/public/assets
.byebug_history
config/master.key
config/credentials/*.key
/public/packs
/public/packs-test
/node_modules
/yarn-error.log
yarn-debug.log*
.yarn-integrity`,
  },
  {
    id: "laravel",
    label: "Laravel",
    category: "framework",
    content: `/node_modules
/public/build
/public/hot
/public/storage
/storage/*.key
/vendor
.env
.env.backup
.env.production
.phpunit.result.cache
Homestead.json
Homestead.yaml
npm-debug.log
yarn-error.log
/.fleet
/.idea
/.vscode`,
  },
  {
    id: "rust-wasm",
    label: "Rust WASM",
    category: "framework",
    content: `target/
dist/
pkg/
wasm-pack.log`,
  },
  // --- Tools ---
  {
    id: "docker",
    label: "Docker",
    category: "tool",
    content: `**/docker-compose.override.yml
docker-compose.override.yaml
.docker/`,
  },
  {
    id: "terraform",
    label: "Terraform",
    category: "tool",
    content: `**/.terraform/*
*.tfstate
*.tfstate.*
crash.log
crash.*.log
*.tfvars
*.tfvars.json
override.tf
override.tf.json
*_override.tf
*_override.tf.json
.terraformrc
terraform.rc
.terraform.lock.hcl`,
  },
  {
    id: "env",
    label: "dotenv / secrets",
    category: "tool",
    content: `.env
.env.*
!.env.example
!.env.sample
.envrc
secrets/
*.pem
*.key`,
  },
  {
    id: "logs",
    label: "Logs & tmp",
    category: "tool",
    content: `*.log
logs/
*.tmp
*.temp
*.bak
*.orig
*.swp`,
  },
];

export function buildGitignore(ids: string[]): string {
  const picked = ids
    .map((id) => TEMPLATES.find((t) => t.id === id))
    .filter((t): t is GitignoreTemplate => !!t);
  if (picked.length === 0) return "";
  return picked
    .map((t) => `# === ${t.label} ===\n${t.content.trim()}\n`)
    .join("\n");
}

export function groupByCategory(): Record<string, GitignoreTemplate[]> {
  const groups: Record<string, GitignoreTemplate[]> = {};
  for (const t of TEMPLATES) {
    (groups[t.category] ??= []).push(t);
  }
  return groups;
}
