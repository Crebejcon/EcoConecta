import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("app.js", "utf8");
const features = readFileSync("features.js", "utf8");
const css = readFileSync("styles.css", "utf8");

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual(duplicates, [], "HTML contém IDs duplicados");

const referencedIds = [
  ...js.matchAll(/\$\(["']([^"']+)["']\)/g),
  ...features.matchAll(/el\(["']([^"']+)["']\)/g)
].map(m => m[1]);
const missing = [...new Set(referencedIds)].filter(id => !ids.includes(id));
assert.deepEqual(missing, [], \`IDs usados nos scripts mas ausentes no HTML: \${missing.join(", ")}\`);

for (const id of ["auth-form", "auth-email-wrap", "electronics-form", "point-form", "admin-records", "points-list", "history-list", "notifications-list", "menu-toggle", "main-nav", "point-map-frame", "guide-search", "challenge-list", "admin-reports", "challenge-participants", "org-member-form"]) {
  assert.ok(ids.includes(id), \`Módulo ou controle ausente: \${id}\`);
}
assert.ok(html.includes('src="app.js"'), "app.js não está incluído");
assert.ok(html.includes('src="features.js"') && existsSync("features.js"), "features.js não está incluído");
assert.ok(html.includes('href="styles.css"'), "styles.css não está incluído");
assert.ok(features.includes("data-map-point") && html.includes('id="point-map-frame"'), "Pré-visualização do mapa não está conectada");
assert.ok(features.includes("menu-toggle") && css.includes(".menu-toggle") && css.includes("@media(max-width:760px)"), "Menu responsivo não está completamente conectado");
assert.ok(!html.includes("\\\\n<section") && !html.includes("</div></div>\\\\n"), "HTML contém sequências literais de quebra de linha");
assert.ok(js.includes("safeHttpUrl"), "Validação de URL externa ausente");
assert.ok(!js.includes("resetPasswordForEmail") && !js.includes("PASSWORD_RECOVERY") && !js.includes("updateUser({password})"), "A recuperação de senha deve permanecer fora desta versão comercial");
assert.ok(!html.includes("auth-reset") && !html.includes("Esqueci minha senha"), "A interface não deve oferecer recuperação de senha");
assert.ok(!html.includes("privacidade.html") && !html.includes("termos.html"), "Minutas jurídicas não devem ser expostas como políticas finais no site público");
assert.ok(existsSync("privacidade.html") && existsSync("termos.html"), "Páginas legais ausentes");
assert.ok(css.length > 0, "styles.css está vazio");
assert.ok(existsSync("supabase/migrations"), "Pasta de migrações ausente");

console.log(\`Validação estática aprovada: \${ids.length} IDs HTML, \${new Set(referencedIds).size} seletores JS e módulos essenciais presentes.\`);
