// ================= SCRIPT CADASTRO e LOGIN =================
function cadastrar() {
    let nome = document.getElementById("cadNome").value.trim();
    let email = document.getElementById("cadEmail").value.trim();
    let senha = document.getElementById("cadSenha").value;

    if (nome == "" || email == "" || senha == "") {
        dispararNotificacao("preencher");
        return;
    }

    let novoUsuario = {
        nome: nome,
        email: email,
        senha: senha,
        perfil: "cliente"
    };

    // Puxa os cadastrados, insere o novo e salva de volta
    let usuarios = JSON.parse(localStorage.getItem("usuariosCadastrados")) || [];

    // Evita duplicar e-mail existente
    if (usuarios.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        alert("Este e-mail já está cadastrado na rede Kyber Tech.");
        return;
    }

    usuarios.push(novoUsuario);
    localStorage.setItem("usuariosCadastrados", JSON.stringify(usuarios));

    // Faz o login automático da conta criada
    localStorage.setItem("usuarioLogado", JSON.stringify(novoUsuario));

    document.getElementById("cadastroTela").style.display = "none";
    verificarAcessoMenu();

    setTimeout(() => { location.reload(); }, 500);
}

function abrirLogin() {
    document.getElementById("cadastroTela").style.display = "flex";
    carregarHistorico();
}

function logar() {
    let emailDigitado = document.getElementById("cadEmail").value.trim();
    let senhaDigitada = document.getElementById("cadSenha").value;

    if (emailDigitado == "" || senhaDigitada == "") {
        if (typeof dispararNotificacao === "function") dispararNotificacao("preencher");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem("usuariosCadastrados"));
    if (!usuarios) {
        usuarios = [
            { nome: "Administrador", email: "admin@kyber.com", senha: "123", perfil: "admin" },
            { nome: "Igor", email: "igor@gmail.com", senha: "123", perfil: "cliente" },
            { nome: "Letícia", email: "leticia@gmail.com", senha: "123", perfil: "cliente" }
        ];
        localStorage.setItem("usuariosCadastrados", JSON.stringify(usuarios));
    }

    let usuarioEncontrado = usuarios.find(u => u.email.toLowerCase() === emailDigitado.toLowerCase() && u.senha === senhaDigitada);

    if (usuarioEncontrado) {
        localStorage.setItem("usuarioLogado", JSON.stringify(usuarioEncontrado));

        if (document.getElementById("cadastroTela")) {
            document.getElementById("cadastroTela").style.display = "none";
        }

        if (typeof dispararNotificacao === "function") dispararNotificacao("finalizado");

        verificarAcessoMenu();

        setTimeout(() => { location.reload(); }, 500);
    } else {
        alert("Acesso negado! Credenciais incorretas na rede Kyber Tech.");
    }
}

function deslogar() {
    localStorage.removeItem("usuarioLogado");
    location.reload();
}

// ================= CHAT BOT =================
const chatTrigger = document.getElementById('chat-trigger');
const chatWindow = document.getElementById('chat-window');
const closeChat = document.getElementById('close-chat');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');

if (chatTrigger) chatTrigger.onclick = () => chatWindow.style.display = 'flex';
if (closeChat) closeChat.onclick = () => chatWindow.style.display = 'none';

function addMessage(text, isUser) {
    if (!chatMessages) return;
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message');
    msgDiv.classList.add(isUser ? 'user-message' : 'kybot-message');
    msgDiv.innerText = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function handleSendMessage() {
    const prompt = userInput.value.trim();
    if (!prompt) return;

    userInput.value = '';
    addMessage(prompt, true);

    if (typingIndicator) typingIndicator.style.display = 'block';
    if (sendBtn) sendBtn.disabled = true;

    try {
        const response = await fetch('http://127.0.0.1:5000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: prompt })
        });

        const data = await response.json();

        if (data.response) {
            addMessage(data.response, false);
        } else {
            console.error("Erro do servidor:", data.error);
            addMessage("Desculpe, ocorreu um erro no servidor.", false);
        }

    } catch (error) {
        console.error("Erro na comunicação com a API:", error);
        addMessage("Desculpe, ocorreu um erro de conexão. O servidor Python está rodando?", false);
    } finally {
        if (typingIndicator) typingIndicator.style.display = 'none';
        if (sendBtn) sendBtn.disabled = false;
        if (userInput) userInput.focus();
    }
}

if (sendBtn) sendBtn.onclick = handleSendMessage;
if (userInput) {
    userInput.onkeypress = (e) => {
        if (e.key === 'Enter') handleSendMessage();
    };
}

// ================= SCRIPT MENU =================
function abrirMenu() {
    document.getElementById("menu").classList.add("ativo");
}

function fecharMenu() {
    document.getElementById("menu").classList.remove("ativo");
}

function abrirCarrinho() {
    document.getElementById("carrinho").classList.add("ativo");
}

function fecharCarrinho() {
    document.getElementById("carrinho").classList.remove("ativo");
}

function abrirPagina(id) {
    document.querySelectorAll(".pagina").forEach(p => p.classList.remove("ativa"));
    const paginaAlvo = document.getElementById(id);
    if (paginaAlvo) paginaAlvo.classList.add("ativa");

    document.getElementById("menu").classList.remove("ativo");

    if (id === 'estoque') carregarControleEstoque();
    if (id === 'pedidos') carregarPainelPedidos();
    if (id === 'clientes') carregarPainelClientes();
}

function toggleSubMenu() {
    const subMenu = document.getElementById("sub-menu-vendedor");
    const seta = document.getElementById("seta-vendedor");

    if (!subMenu) return;

    if (subMenu.style.display === "none" || subMenu.style.display === "") {
        subMenu.style.display = "block";
        if (seta) {
            seta.style.transform = "rotate(180deg)";
            seta.style.color = "#02f3fd";
        }
    } else {
        subMenu.style.display = "none";
        if (seta) {
            seta.style.transform = "rotate(0deg)";
            seta.style.color = "white";
        }
    }
}

// Interceptador para fechar submenu ao ocultar a barra lateral
const fecharMenuOriginal = fecharMenu;
fecharMenu = function () {
    fecharMenuOriginal();
    const subMenu = document.getElementById("sub-menu-vendedor");
    const seta = document.getElementById("seta-vendedor");
    if (subMenu) subMenu.style.display = "none";
    if (seta) {
        seta.style.transform = "rotate(0deg)";
        seta.style.color = "white";
    }
};

// ================= SCRIPT PRODUTOS (VÍRGULAS CORRIGIDAS) =================
let produtos = [
    { nome: "Headset HyperX", categoria: "headset", preco: 260, img: "./img/Fone1.png" },
    { nome: "Headset Redragon", categoria: "headset", preco: 199, img: "./img/fone3.png" },
    { nome: "Headset Bengoo", categoria: "headset", preco: 350, img: "./img/fone6.png" },
    { nome: "Teclado Kumara", categoria: "teclado", preco: 280, img: "./img/teclado2.png " },
    { nome: "Mouse Logitech", categoria: "mouse", preco: 120, img: "./img/mouse4.png" },
    { nome: "Memória RAM 16GB", categoria: "hardware", preco: 420, img: "./img/ram.png" },
    { nome: "SSD 960gb Kingston", categoria: "hardware", preco: 750, img: "./img/ssd.png" },
    { nome: "Processador AMD Ryzen", categoria: "hardware", preco: 399, img: "./img/proceAmd.png" },
    { nome: "Placa Mãe MSI A520M-A PRO", categoria: "hardware", preco: 650, img: "./img/placaMae.png" },
    { nome: "Fonte Gamemax Gs600 600w 80 Plus White Pfc Ativo Preta", categoria: "hardware", preco: 399, img: "./img/fonte1.jpg" },
    { nome: "Placa de Vídeo Galax GeForce RTX 3050", categoria: "hardware", preco: 450, img: "./img/placaVideo.png" },
    { nome: "Teclado Mecânico Gamer Logitech G PRO", categoria: "teclado", preco: 300, img: "./img/teclado1.png" },
    { nome: "TECLADO GAMER REDRAGON LAKSHMI", categoria: "teclado", preco: 450, img: "./img/teclado3.png" },
    { nome: "Mouse Gamer ATTACK SHARK R1 Sem Fio", categoria: "mouse", preco: 150, img: "./img/mouse1.png" },
    { nome: "Mouse gamer Razer DeathAdder Essential", categoria: "mouse", preco: 100, img: "./img/mouse 3.png" },
    { nome: "Havit Headphone Fone de Ouvido H2002d", categoria: "headset", preco: 250, img: "./img/fone2.png" },
    { nome: "Havit Headphone Fone de Ouvido H2002d", categoria: "headset", preco: 225, img: "./img/fone5.png" },
    { nome: "Mouse Gamer Havit MS1034", categoria: "mouse", preco: 175, img: "./img/mouse2.png" },
    { nome: "Teclado Mecânico Gamer Redragon Caesura", categoria: "teclado", preco: 200, img: "./img/teclado4.png" },
    { nome: "Mouse Gamer HyperX Pulsefire Haste 2", categoria: "mouse", preco: 50, img: "./img/mouse4.png" },
    { nome: "Fonte Gamer Neologic 600w Branco", categoria: "hardware", preco: 230, img: "./img/fonte2.png" },
    { nome: "Kit Gamer Clanm 4x1 Nightmare", categoria: "teclado", preco: 99, img: "./img/kit_01.png" },
    { nome: "Pc Gamer Completo AMD Ryzen 5 5500 16GB 3200MHZ", categoria: "hardware", preco: 5000, img: "./img/pc_montado_01.png" },
    { nome: "Monitor Gamer Neologic 24, Vortex, Full HD, 100Hz", categoria: "hardware", preco: 700, img: "./img/monitor_01.png" },
    { nome: "Pc Gamer AMD Ryzen 5 5600GT 16GB 3200MHZ", categoria: "hardware", preco: 3000, img: "./img/pc_montado_02.png" },
    { nome: "SSD KingSpec 120GB P4-120 2.5” SATA III", categoria: "hardware", preco: 190, img: "./img/ssd02.png" },
    { nome: "Gabinete Gamer K-mex Aquário Tiger Shark", categoria: "hardware", preco: 330, img: "./img/gabinete01.png" },
    { nome: "Water Cooler Gamer K-mex WAC7 Infinite Space", categoria: "hardware", preco: 299, img: "./img/cooler01.png" },
    { nome: "Water Cooler C3Tech Gaming FC", categoria: "hardware", preco: 440, img: "./img/cooler02.png" },
    { nome: "Kit Upgrade Intel Core I5 11400F, Placa Mãe H510M 16GB DDR4", categoria: "hardware", preco: 2500, img: "./img/kit_02.png" },
    { nome: "Mousepad Gamer Hyte CNVS", categoria: "Variados", preco: 615, img: "./img/mousepad.png" },
    { nome: "Pc Gamer Completo Ryzen 5 5600GT, 16GB 3200Mhz", categoria: "hardware", preco: 4500, img: "./img/pc_montado_03.png" },
    { nome: "Pc Gamer Ryzen 5 5500, 16GB 3200Mhz", categoria: "hardware", preco: 4300, img: "./img/pc_montado_04.png" },
    { nome: "Gabinete Gamer Neologic Titan, ATX, Vidro Temperado, Com 3 Fans RGB, Preto - NLTITN", categoria: "hardware", preco: 280, img: "./img/pc_montado_05.png" },
    { nome: "Mouse Force One Hoku PRO-WH 26.000 DPI Ultraleve White Dual Mode Wireless FR.MO.HK.02", categoria: "mouse", preco: 450, img: "./img/mouse6.png" },
    { nome: "Mouse Gamer Neologic Custom, RGB, 12000 DPI, Shape Extra, Ajuste de Peso, Preto - CTM-12DPI", categoria: "mouse", preco: 55, img: "./img/mouse7.png" },
    { nome: "Headset Gamer Kalkan Modi, RGB, Drivers de 50mm, 7.1 Virtual Surround, Preto, KLK00024", categoria: "headset", preco: 150, img: "./img/fone7.png" },
    { nome: "Microfone Condensador Redragon Nebula, Rainbow, Tipo-C, Preto, GM211", categoria: "Variados", preco: 250, img: "./img/microfone01.png" },
    { nome: "Teclado Gamer Skyloong GK87 8K Optical, LCD Digital, RGB, USB, Hot Swap, Switch Silver, Preto", categoria: "teclado", preco: 490, img: "./img/teclado5.png" },
    { nome: "Teclado Gamer Mecânico Skyloong GK980 Ti-Grey, Switch Silver, 3 Modos, RGB, Hot Swap, 4000mah", categoria: "teclado", preco: 720, img: "./img/teclado6.png" },
    { nome: "Teclado Gamer Mecânico Skyloong GK980 Jiuwei, Switch KTT Red, 3 Modos, RGB, Hot Swap, 4000mAh, Preto", categoria: "teclado", preco: 760, img: "./img/teclado7.png" },
    { nome: "Teclado Gamer Mecânico Skyloong GK87 Pro Crazy Scientist, Switch Ktt Silver, 3 Modos, RGB, Hot Swap, 4000mAh", categoria: "teclado", preco: 1300, img: "./img/teclado8.png" },
    { nome: "Teclado Gamer Mecânico Skyloong GK87 Pro Gift Jiuwei, Switch KTT Silver, 3 Modos, RGB, Hot Swap, 4000mAh", categoria: "teclado", preco: 1100, img: "./img/teclado9.png" },
    { nome: "Teclado Gamer Neologic Infinite Play Colors, Teclas Coloridas, Material ABS, ABNT2, IFNT-CLS", categoria: "teclado", preco: 65, img: "./img/teclado10.png" },
];

// ================= SCRIPT CARRINHO =================
let carrinho = [];

function carregarHome() {
    let area = document.getElementById("homeProdutos");
    if (!area) return;
    area.innerHTML = "";

    produtos.forEach((p, i) => {
        area.innerHTML += `
            <div class="card">
                <img src="${p.img}">
                <h6>${p.nome}</h6>
                <p class="preco">R$ ${p.preco}</p>
                <button class="btn" data-alert="0" onclick="addCarrinho(${i})"><i class="fa-solid fa-cart-plus"></i></button>
            </div>
        `;
    });
}

function remover(i) {
    carrinho.splice(i, 1);
    const count = document.getElementById("cartCount");
    if (count) count.innerText = carrinho.length;
    atualizarCarrinho();
    dispararNotificacao('removido');
}

function mostrarCategoria(categoria) {
    let area = document.getElementById("listaProdutos");
    if (!area) return;
    area.innerHTML = "";

    produtos.filter(p => p.categoria === categoria).forEach((p, i) => {
        area.innerHTML += `
            <div class="card">
                <img src="${p.img}">
                <h6>${p.nome}</h6>
                <p class="preco">R$ ${p.preco}</p>
                <button onclick="addCarrinho(${i})"><i class="fa-solid fa-cart-plus"></i></button>
            </div>
        `;
    });
}

function addCarrinho(i) {
    carrinho.push(produtos[i]);
    const count = document.getElementById("cartCount");
    if (count) count.innerText = carrinho.length;
    atualizarCarrinho();
    dispararNotificacao('adicionado');
}

function atualizarCarrinho() {
    let area = document.getElementById("itensCarrinho");
    if (!area) return;
    area.innerHTML = "";
    let total = 0;

    carrinho.forEach((item, i) => {
        area.innerHTML += `
            <div class="itemCarrinho" style="color:white;">
                ${item.nome} - R$ ${item.preco}
                <button onclick="remover(${i})"><i class="fa-solid fa-minus"></i></button>
            </div>
        `;
        total += item.preco;
    });

    const totalArea = document.getElementById("total");
    if (totalArea) totalArea.innerText = "Total: R$ " + total;
}

function abrirCheckout() {
    if (carrinho.length == 0) {
        dispararNotificacao("vazio");
        return;
    }
    document.getElementById("checkout").style.display = "flex";
}

function finalizarCompra() {
    let nome = document.getElementById("nomeCliente").value;
    let endereco = document.getElementById("enderecoCliente").value;
    let pagamento = document.getElementById("pagamento").value;

    if (nome == "" || endereco == "") {
        dispararNotificacao('preencher');
        return;
    }

    let total = 0;
    carrinho.forEach(p => total += p.preco);

    dispararNotificacao('finalizado');

    let historico = JSON.parse(localStorage.getItem("historico")) || [];
    historico.push({
        cliente: nome,
        total: total,
        data: new Date().toLocaleDateString(),
        itens: carrinho
    });

    localStorage.setItem("historico", JSON.stringify(historico));

    carrinho = [];
    const count = document.getElementById("cartCount");
    if (count) count.innerText = 0;
    document.getElementById("itensCarrinho").innerHTML = "";
    document.getElementById("total").innerText = "";
    document.getElementById("checkout").style.display = "none";

    let usuarioRaw = localStorage.getItem("usuarioLogado");
    if (usuarioRaw) {
        carregarHistoricoPorUsuario(JSON.parse(usuarioRaw));
    } else {
        carregarHistorico();
    }
}

function carregarHistorico() {
    let historico = JSON.parse(localStorage.getItem("historico")) || [];
    let area = document.getElementById("listaHistorico");
    if (!area) return;
    area.innerHTML = "";

    historico.forEach(h => {
        let itens = "";
        h.itens.forEach(i => { itens += i.nome + "<br>"; });
        area.innerHTML += `
            <div class="historico">
                <b>Data:</b> ${h.data}<br>
                <b>Cliente:</b> ${h.cliente}<br>
                <b>Total:</b> R$ ${h.total}<br>
                <b>Itens:</b><br>${itens}
            </div>
        `;
    });
}

function buscar() {
    let texto = document.getElementById("pesquisa").value.toLowerCase();
    let area = document.getElementById("listaProdutos");
    if (!area) return;
    area.innerHTML = "";

    produtos.filter(p => p.nome.toLowerCase().includes(texto)).forEach((p, i) => {
        area.innerHTML += `
            <div class="card">
                <img src="${p.img}">
                <h6>${p.nome}</h6>
                <p class="preco">R$ ${p.preco}</p>
                <button onclick="addCarrinho(${i})"><i class="fa-solid fa-cart-plus"></i></button>
            </div>
        `;
    });
    abrirPagina("produtos");
}

// ================= NOTIFICAÇÕES SIMPLIFICADAS =================
const output = document.querySelector(".notificacoes");
const templates = {
    vazio: `<div class="notificacao vazio"><div class="notificacao-kiber"><i class="fa-solid fa-cart-arrow-down"></i><p>Carrinho vazio!</p></div></div>`,
    adicionado: `<div class="notificacao adicionado"><div class="notificacao-kiber"><i class="fa-solid fa-cart-plus"></i><p>Produto adicionado!</p></div></div>`,
    removido: `<div class="notificacao removido"><div class="notificacao-kiber"><i class="fa-solid fa-circle-minus"></i><p>Produto removido!</p></div></div>`,
    finalizado: `<div class="notificacao finalizado"><div class="notificacao-kiber"><i class="fa-solid fa-circle-check"></i><p>Operação realizada!</p></div></div>`,
    preencher: `<div class="notificacao preencher"><div class="notificacao-kiber"><i class="fa-solid fa-file-circle-xmark"></i><p>Campos obrigatórios!</p></div></div>`
};

function dispararNotificacao(tipo) {
    if (!output) return;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = templates[tipo];
    const notificacao = tempDiv.firstElementChild;
    output.appendChild(notificacao);
    setTimeout(() => { notificacao.remove(); }, 3000);
}

// ================= SLIDER CONTROL =================
let slide = 0;
function mudarSlide(n) {
    let slides = document.querySelectorAll(".slide");
    if (slides.length === 0) return;
    slide += n;
    if (slide >= slides.length) slide = 0;
    if (slide < 0) slide = slides.length - 1;
    const sContainer = document.getElementById("slides");
    if (sContainer) sContainer.style.transform = "translateX(-" + slide * 100 + "%)";
}
setInterval(() => mudarSlide(1), 20000);

// ================= DASHBOARD ADMIN EXCLUSIVOS =================
function carregarControleEstoque() {
    let areaTabela = document.getElementById("listaEstoque");
    let cardBaixoEstoque = document.getElementById("qtdBaixoEstoque");
    if (!areaTabela) return;
    areaTabela.innerHTML = "";
    let contadorBaixo = 0;

    produtos.forEach((p, i) => {
        let quantidadeSimulada = 20 - (i * 3);
        if (quantidadeSimulada < 0) quantidadeSimulada = 0;

        let statusBadge = "";
        if (quantidadeSimulada > 5) {
            statusBadge = `<span class="badge em-estoque">Em Estoque</span>`;
        } else if (quantidadeSimulada <= 5 && quantidadeSimulada > 0) {
            statusBadge = `<span class="badge baixo">Baixo Estoque</span>`;
            contadorBaixo++;
        } else {
            statusBadge = `<span class="badge sem-estoque">Sem Estoque</span>`;
            contadorBaixo++;
        }

        areaTabela.innerHTML += `
            <tr>
                <td><img src="${p.img}" alt="${p.nome}" style="height: 35px; object-fit: contain;"></td>
                <td style="font-weight: 500; color: #fff;">${p.nome}</td>
                <td style="text-transform: uppercase; font-size: 13px; color: #a0a5b1;">${p.categoria || 'Geral'}</td>
                <td><b style="color: ${quantidadeSimulada <= 5 ? '#e74c3c' : '#fff'}">${quantidadeSimulada} un</b></td>
                <td>R$ ${p.preco.toFixed(2)}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn-acao" onclick="console.log('Editar', ${i})"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-acao" onclick="console.log('Ajustar', ${i})" style="background: #1f242f;"><i class="fa-solid fa-boxes-stacked"></i></button>
                </td>
            </tr>
        `;
    });
    if (cardBaixoEstoque) cardBaixoEstoque.innerText = `${contadorBaixo} Itens`;
}

function carregarPainelPedidos() {
    let areaTabela = document.getElementById("listaPedidosPainel");
    let cardPendentes = document.getElementById("qtdPedidosPendentes");
    let cardFaturamento = document.getElementById("totalFaturadoPedidos");
    if (!areaTabela) return;

    let historico = JSON.parse(localStorage.getItem("historico")) || [
        { data: "18/05/2026", cliente: "Alucard Belmont", total: 499.00, itens: [{ nome: "Mouse Kyber M5 Pro" }] },
        { data: "17/05/2026", cliente: "Samus Aran", total: 260.00, itens: [{ nome: "Headset HyperX" }] }
    ];

    areaTabela.innerHTML = "";
    let totalFaturado = 0;
    let pendentes = 0;

    historico.forEach((h, i) => {
        totalFaturado += h.total;
        let statusText = "Entregue";
        let statusClass = "pedido-entregue";

        if (i % 2 === 0) {
            statusText = "Pendente";
            statusClass = "pedido-pendente";
            pendentes++;
        }

        let stringItens = "";
        h.itens.forEach(item => {
            stringItens += `<div style="font-size: 13px; color: #b0b5c1;">• ${item.nome}</div>`;
        });

        areaTabela.innerHTML += `
            <tr>
                <td>
                    <span style="font-size: 12px; color: #02f3fd; font-family: monospace;">#KB-${1000 + i}</span>
                    <div style="font-size: 12px; color: #a0a5b1;">${h.data}</div>
                </td>
                <td style="font-weight: 500; color: #fff;">${h.cliente}</td>
                <td>${stringItens}</td>
                <td><b style="color: #fff;">R$ ${h.total.toFixed(2)}</b></td>
                <td><span class="badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn-acao" onclick="console.log('Ver detalhes', ${i})"><i class="fa-solid fa-eye"></i></button>
                </td>
            </tr>
        `;
    });

    if (cardPendentes) cardPendentes.innerText = `${pendentes} un`;
    if (cardFaturamento) cardFaturamento.innerText = `R$ ${totalFaturado.toFixed(2)}`;
}
function carregarPainelClientes() {
    let areaTabela = document.getElementById("listaClientesPainel");
    let cardAtivos = document.getElementById("qtdClientesAtivos");
    let cardVIP = document.getElementById("qtdClientesVIP");
    let filtroInput = document.getElementById("buscaClienteInput");

    if (!areaTabela) return;

    // Pega o termo digitado (se o input já existir na tela)
    let termoBusca = filtroInput ? filtroInput.value.toLowerCase().trim() : "";

    let historico = JSON.parse(localStorage.getItem("historico")) || [];
    let mapaClientes = {};

    if (historico.length === 0) {
        mapaClientes["Alucard Belmont"] = { email: "alucard@castlevania.com", total: 499.00, pedidos: 1 };
        mapaClientes["Samus Aran"] = { email: "samus.bounty@galaxy.net", total: 260.00, pedidos: 1 };
        mapaClientes["Master Chief"] = { email: "john117@unsc.org", total: 1250.00, pedidos: 4 };
    } else {
        historico.forEach(p => {
            let nome = p.cliente || "Usuário Anônimo";
            if (!mapaClientes[nome]) {
                mapaClientes[nome] = {
                    email: `${nome.toLowerCase().replace(/\s+/g, '')}@kyberuser.com`,
                    total: 0,
                    pedidos: 0
                };
            }
            mapaClientes[nome].total += p.total;
            mapaClientes[nome].pedidos += 1;
        });
    }

    areaTabela.innerHTML = "";
    let totalClientes = 0;
    let totalVIP = 0;

    for (let nome in mapaClientes) {
        let dados = mapaClientes[nome];

        // Regra do Filtro: Se houver busca, verifica se o nome ou e-mail inclui o termo digitado
        if (termoBusca !== "") {
            let nomeBate = nome.toLowerCase().includes(termoBusca);
            let emailBate = dados.email.toLowerCase().includes(termoBusca);
            if (!nomeBate && !emailBate) {
                continue; // Pula este cliente e não renderiza ele na tabela
            }
        }

        totalClientes++;
        let nivel = "Regular";
        let classeBadge = "nivel-regular";

        if (dados.total >= 400 || dados.pedidos >= 2) {
            nivel = "VIP";
            classeBadge = "nivel-vip";
            totalVIP++;
        }

        areaTabela.innerHTML += `
            <tr>
                <td>
                    <div style="font-weight: 500; color: #fff;">${nome}</div>
                    <span style="font-size: 11px; color: #02f3fd; font-family: monospace;">REG-${202600 + totalClientes}</span>
                </td>
                <td style="color: #a0a5b1; font-size: 14px;">${dados.email}</td>
                <td><b style="color: #fff;">R$ ${dados.total.toFixed(2)}</b></td>
                <td><span style="color: #02f3fd;">${dados.pedidos} un</span></td>
                <td><span class="badge ${classeBadge}">${nivel}</span></td>
                <td>
                    <button class="btn-acao" onclick="console.log('Perfil', '${nome}')"><i class="fa-solid fa-user-tag"></i></button>
                </td>
            </tr>
        `;
    }

    // Se a busca esvaziar a tabela por completo, exibe um aviso amigável
    if (totalClientes === 0 && termoBusca !== "") {
        areaTabela.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #a0a5b1; padding: 20px;">Nenhum operador encontrado para a consulta.</td></tr>`;
    }

    // Atualiza os contadores superiores com base no resultado visível ou total desejado
    if (cardAtivos) cardAtivos.innerText = totalClientes;
    if (cardVIP) cardVIP.innerText = totalVIP;
}
// ================= SISTEMA DE SESSÕES E FILTROS MAIS INTELIGENTES =================
function verificarAcessoMenu() {
    let usuarioRaw = localStorage.getItem("usuarioLogado");
    const areaNomeHeader = document.getElementById('nomeExibido');
    const painelVendedorBtn = document.querySelector('.vendedor-btn');
    const btnSair = document.getElementById('btnSair');
    const divUserLogin = document.querySelector('.userLogin');

    if (!usuarioRaw) {
        if (painelVendedorBtn) painelVendedorBtn.style.display = "none";
        if (btnSair) btnSair.style.display = "none";
        if (divUserLogin) divUserLogin.setAttribute("onclick", "abrirLogin()");
        carregarHistorico();
        return;
    }

    let usuario = JSON.parse(usuarioRaw);
    const primeiroNome = usuario.nome.split(' ')[0];

    if (areaNomeHeader) areaNomeHeader.innerText = `Olá, ${primeiroNome}`;
    if (btnSair) btnSair.style.display = "inline-block";
    if (divUserLogin) divUserLogin.removeAttribute("onclick");

    // Validação de Perfil sem distinção de maiúsculo ou minúsculo
    if (usuario.perfil && usuario.perfil.toLowerCase() === "admin") {
        if (painelVendedorBtn) painelVendedorBtn.style.display = "block";
    } else {
        if (painelVendedorBtn) painelVendedorBtn.style.display = "none";
    }

    carregarHistoricoPorUsuario(usuario);
}

function carregarHistoricoPorUsuario(usuarioLogado) {
    let historico = JSON.parse(localStorage.getItem("historico")) || [];
    let area = document.getElementById("listaHistorico");
    if (!area) return;
    area.innerHTML = "";

    let historicoFiltrado = historico;
    if (usuarioLogado.perfil && usuarioLogado.perfil.toLowerCase() !== "admin") {
        historicoFiltrado = historico.filter(h => h.cliente.toLowerCase() === usuarioLogado.nome.toLowerCase());
    }

    if (historicoFiltrado.length === 0) {
        area.innerHTML = "<p style='color: #a0a5b1; text-align:center; padding: 20px;'>Nenhum registro de compra encontrado.</p>";
        return;
    }

    historicoFiltrado.forEach(h => {
        let itens = "";
        h.itens.forEach(i => { itens += i.nome + "<br>"; });
        area.innerHTML += `
            <div class="historico">
                <b>Data:</b> ${h.data}<br>
                <b>Cliente:</b> ${h.cliente}<br>
                <b>Total:</b> R$ ${h.total.toFixed(2)}<br>
                <b>Itens:</b><br>${itens}
            </div>
        `;
    });
}

// INICIALIZAÇÃO SEGURA DA REDE KYBER TECH
window.onload = function () {
    if (!localStorage.getItem("usuariosCadastrados")) {
        let listaUsuariosFicticios = [
            { nome: "Administrador", email: "admin@kyber.com", senha: "123", perfil: "admin" },
            { nome: "Igor", email: "igor@gmail.com", senha: "123", perfil: "cliente" },
            { nome: "Letícia", email: "leticia@gmail.com", senha: "123", perfil: "cliente" }
        ];
        localStorage.setItem("usuariosCadastrados", JSON.stringify(listaUsuariosFicticios));
    }
    verificarAcessoMenu();
    carregarHome();
};

// função de troca de login
function alternarTelaLoginCadastro() {
    const titulo = document.getElementById("tituloModal");
    const boxNome = document.getElementById("boxNome");
    const btnLogar = document.getElementById("btnLogar");
    const btnCadastrar = document.getElementById("btnCadastrar");
    const textoAlternar = document.getElementById("textoAlternar");

    // Se o campo Nome estiver escondido, significa que está em modo LOGIN. Vamos mudar para CADASTRO:
    if (boxNome.style.display === "none") {
        titulo.innerText = "Cadastro";
        boxNome.style.display = "block";
        btnLogar.style.display = "none";
        btnCadastrar.style.display = "block";
        textoAlternar.innerText = "Já tem uma conta? Faça o Login";
    } else {
        // Caso contrário, muda de volta para LOGIN:
        titulo.innerText = "Login";
        boxNome.style.display = "none";
        btnLogar.style.display = "block";
        btnCadastrar.style.display = "none";
        textoAlternar.innerText = "Não tem uma conta? Cadastre-se aqui";
    }
}

// Atualize a sua função abrirLogin antiga para garantir que ela sempre abra no modo LOGIN por padrão
function abrirLogin() {
    document.getElementById("cadastroTela").style.display = "flex";

    // Força o estado inicial para Login
    document.getElementById("tituloModal").innerText = "Login";
    document.getElementById("boxNome").style.display = "none";
    document.getElementById("btnLogar").style.display = "block";
    document.getElementById("btnCadastrar").style.display = "none";
    document.getElementById("textoAlternar").innerText = "Não tem uma conta? Cadastre-se aqui";

    if (typeof carregarHistorico === "function") carregarHistorico();
}

//CADASTRO DE PRODUTOS
// Função para cadastrar o produto no sistema
function salvarNovoProduto() {
    let nome = document.getElementById("prodNome").value.trim();
    let categoria = document.getElementById("prodCategoria").value;
    let preco = parseFloat(document.getElementById("prodPreco").value);
    let qtd = parseInt(document.getElementById("prodQtd").value);
    let imagem = document.getElementById("prodImagem").value.trim();

    // Validação de segurança básica
    if (!nome || !categoria || isNaN(preco) || isNaN(qtd) || !imagem) {
        if (typeof dispararNotificacao === "function") {
            dispararNotificacao("Por favor, preencha todos os parâmetros neurais.");
        } else {
            alert("Preencha todos os campos corretamente.");
        }
        return;
    }

    // Criando o objeto do novo produto seguindo a estrutura padrão do seu banco
    let novoProduto = {
        id: "PROD-" + Date.now().toString().slice(-6), // Gera um ID único baseado no timestamp
        nome: nome,
        categoria: categoria,
        preco: preco,
        quantidade: qtd,
        imagem: imagem,
        status: qtd > 3 ? "Em Estoque" : "Baixo Estoque"
    };

    // Pega a lista de produtos existente no localStorage (ou cria uma nova caso não haja)
    let produtosDoBanco = JSON.parse(localStorage.getItem("produtos")) || [];

    // Insere o novo produto no topo ou fim da lista
    produtosDoBanco.push(novoProduto);

    // Salva a lista atualizada de volta no localStorage
    localStorage.setItem("produtos", JSON.stringify(produtosDoBanco));

    // Limpa o formulário após o sucesso
    document.getElementById("formCadastroProduto").reset();

    // Feedback visual
    if (typeof dispararNotificacao === "function") {
        dispararNotificacao("Produto injetado no inventário com sucesso!");
    } else {
        alert("Produto cadastrado com sucesso!");
    }

    // Atualiza dinamicamente as tabelas de estoque e a vitrine se as funções existirem
    if (typeof carregarEstoque === "function") carregarEstoque();
    if (typeof carregarProdutosVitrine === "function") carregarProdutosVitrine();

    // Redireciona o Administrador de volta para a tela de listagem de estoque
    abrirPagina('estoque');
}