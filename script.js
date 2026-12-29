// ===== PREENCHA AQUI =====
const CONFIG = {
    script: 'https://script.google.com/macros/s/AKfycbynWTgRgKQUpMkKZzVmmdRXHCGpieaaxmExQhJVuirpTXeIEfcinAs0xQUGtuVqB7ubWQ/exec',   // URL do Apps Script (termina em /exec): fotos do Drive
    email: 'midiapedregal1@gmail.com',
    tiktok: 'https://www.tiktok.com/@adeg.pedregal.1',
    aniversariantesCsv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRMcbzxSRR-V0YpbIqep7yF5mlctQuxPCVFj2mpJtZ5S47hvHwlVhAwEtrYeFX7Eg/pub?gid=109254565&single=true&output=csv', // link CSV publicado da aba de aniversariantes
    buscaMapa: 'ADEG Pedregal 1, Novo Gama - GO'  // troque pelo endereço completo
};
const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRMcbzxSRR-V0YpbIqep7yF5mlctQuxPCVFj2mpJtZ5S47hvHwlVhAwEtrYeFX7Eg/pub?output=csv';
// Fotos usadas enquanto o Drive não estiver ligado
const fotosLocais = [1, 2, 3, 4, 5, 6].map(n => `img/foto${n}.JPG`);
// =========================

function el(tag, texto, classe) {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
}
function mostrar(id, itens, vazio) {
    document.getElementById(id).replaceChildren(...(itens.length ? itens : [el('p', vazio, 'aviso')]));
}
// Data de hoje no horário de Brasília, no formato aaaa-mm-dd
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

// --- Menu no celular ---
const botaoMenu = document.querySelector('.menu-btn');
const menu = document.querySelector('.nav-links');
botaoMenu.addEventListener('click', () => botaoMenu.setAttribute('aria-expanded', menu.classList.toggle('aberto')));
menu.addEventListener('click', () => menu.classList.remove('aberto'));

// --- Fotos passando no fundo ---
let fotos = fotosLocais;
let indice = 0, camada = 0;
const camadas = document.querySelectorAll('.hero-bg');
function trocarFundo() {
    const url = fotos[indice++ % fotos.length];
    const img = new Image();
    img.onload = () => {
        camada = 1 - camada;
        camadas[camada].style.backgroundImage = `url('${url}')`;
        camadas[camada].classList.add('ativo');
        camadas[1 - camada].classList.remove('ativo');
    };
    img.src = url;
}
trocarFundo();
setInterval(trocarFundo, 5000);

// --- Próximos eventos (colunas D e E da planilha) ---
function lerCsv(texto) {
    return texto.split(/\r?\n/).map(linha =>
        linha.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"')));
}
fetch(csvUrl)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(texto => {
        const eventos = new Map();
        lerCsv(texto).forEach(colunas => {
            const data = colunas[3], nome = colunas[4];
            const m = data && data.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
            if (!m || !nome) return;
            const ordem = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
            if (ordem >= hoje) eventos.set(ordem + nome, { ordem, data, nome });
        });
        const cards = [...eventos.values()].sort((a, b) => a.ordem.localeCompare(b.ordem)).map(e => {
            const c = el('div', '', 'event-card');
            c.append(el('span', e.data, 'event-date'), el('h3', e.nome));
            return c;
        });
        mostrar('dynamic-events', cards, 'Nenhum evento próximo no momento.');
    })
    .catch(() => mostrar('dynamic-events', [], 'Não foi possível carregar os eventos agora.'));

// --- Aniversariantes (E4 até G11: data, nome, conjunto) ---
if (CONFIG.aniversariantesCsv) {
    fetch(CONFIG.aniversariantesCsv)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(texto => {
            const cards = lerCsv(texto).slice(3, 11).filter(l => l[5]).slice(0, 5).map(l => {
                const c = el('div', '', 'birth-card');
                c.append(el('h3', l[5]), el('span', l[6], 'dept'), el('span', l[4], 'date'));
                return c;
            });
            mostrar('lista-aniv', cards, 'Nenhum aniversariante cadastrado.');
        })
        .catch(() => mostrar('lista-aniv', [], 'Não foi possível carregar agora.'));
} else {
    mostrar('lista-aniv', [], 'Em breve.');
}

// --- Fotos do Drive ---
if (CONFIG.script) {
    fetch(CONFIG.script).then(r => r.json()).then(d => {
        if (!d.fotos.length) return;
        fotos = d.fotos.map(id => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`);
        indice = 0;
        trocarFundo();
    }).catch(e => console.error('Fotos do Drive:', e));
}

// --- Redes sociais ---
[
    { nome: 'Instagram', url: 'https://www.instagram.com/adeg.pedregal1', icone: 'fa-instagram' },
    { nome: 'TikTok', url: CONFIG.tiktok, icone: 'fa-tiktok' },
    { nome: 'YouTube', url: 'https://www.youtube.com/@AdegPedregal1', icone: 'fa-youtube' }
].forEach(r => {
    const card = el(r.url ? 'a' : 'div', '', 'card');
    if (r.url) { card.href = r.url; card.target = '_blank'; card.rel = 'noopener'; }
    card.append(el('i', '', 'fa-brands ' + r.icone), el('h3', r.nome), el('p', r.url ? 'Seguir' : 'Em breve'));
    document.getElementById('lista-redes').append(card);
});

// --- Mapa, e-mail e rodapé ---
document.getElementById('mapa').src = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(CONFIG.buscaMapa);
if (CONFIG.email) {
    const link = document.getElementById('email');
    link.textContent = 'Enviar e-mail';
    link.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Contato pelo site');
}
document.getElementById('ano').textContent = hoje.slice(0, 4);