document.addEventListener("DOMContentLoaded", function () {
    // ==========================================
    // CONFIGURAÇÕES E CONSTANTES DO SISTEMA
    // ==========================================
    const TIPOS_EXAME = [
        "ADMISSIONAL",
        "DEMISSIONAL",
        "PERIÓDICO",
        "MUDANÇA DE RISCOS OCUPACIONAIS",
        "RETORNO AO TRABALHO",
        "COMPLEMENTAR",
        "PARTICULAR"
    ];

    const EXAMES_POR_SETOR = {
        clinico: [
            { nome: "Eletrocardiograma", rotulo: "Eletrocardiograma" },
            { nome: "Espirometria", rotulo: "Espirometria" },
            { nome: "Eletroencefalograma", rotulo: "Eletroencefalograma" },
            { nome: "Acuidade visual", rotulo: "Acuidade visual" },
            { nome: "Campimetria", rotulo: "Campimetria" },
            { nome: "Avaliação oftalmológica", rotulo: "Avaliação oftalmológica" }
        ],
        raiox: [
            { nome: "Raio-X Tórax PA", rotulo: "Raio-x torax PA" },
            { nome: "Raio-X Tórax OIT", rotulo: "Raio-x tórax OIT" },
            { nome: "Raio-X Coluna Total", rotulo: "Raio-x Coluna Total" },
            { nome: "Raio-X Coluna Lombar", rotulo: "Raio-x coluna lombar" },
            { nome: "Raio-X Coluna Lombo-Sacra", rotulo: "Raio-x Coluna Lombo-Sacra" }
        ],
        lab: [
            { nome: "HEMOGRAMA", rotulo: "HEMOGRAMA" },
            { nome: "GLICEMIA", rotulo: "GLICEMIA" },
            { nome: "TGO/TGP", rotulo: "TGO/TGP" },
            { nome: "GAMAGT", rotulo: "GAMA GT" },
            { nome: "ABELHA/MARIMBONDO", rotulo: "ABELHA/MARIMBONDO" },
            { nome: "GOTA-ESPESSA", rotulo: "GOTA ESPESSA" },
            { nome: "COPROCULTURA", rotulo: "COPROCULTURA" },
            { nome: "TIPAGEM", rotulo: "TIPAGEM SANGUÍNEA  " },
            { nome: "EAS", rotulo: "EAS" },
            { nome: "EPF", rotulo: "EPF" },
            { nome: "TOXICOLÓGICO", rotulo: "TOXICOLÓGICO" },
            { nome: "HEMOG.-GLICADA", rotulo: "HEMOGLOBINA GLICADA" },
            { nome: "MICOLOGICO", rotulo: "MICOLOGICO" },
            { nome: "ACIDO-HIPURICO", rotulo: "ACIDO HIPÚRICO" },
            { nome: "ACIDO-METIL-HIPURICO", rotulo: "ÁCIDO METIL HIPÚRICO" },
            { nome: "PSA", rotulo: "PSA" },
            { nome: "ACIDO-DELTA-AMINOLEVULINICO", rotulo: "ACIDO DELTA AMINOLEVULINICO" },
            { nome: "TRICLOROCOMPOSTOS-TOTAIS", rotulo: "TRICLOROCOMPOSTOS TOTAIS" }
        ]
    };

    // ==========================================
    // REFERÊNCIAS DO DOM E ESTADO EM MEMÓRIA
    // ==========================================
    const inputEmpresa = document.getElementById("in-empresa");
    const inputFuncao = document.getElementById("in-funcao");
    const inputNome = document.getElementById("in-nome");
    const inputDn = document.getElementById("in-dn");
    const inputRg = document.getElementById("in-rg");
    const cpfInput = document.getElementById("in-cpf");
    const telefoneInput = document.getElementById("in-telefone");
    const inputData = document.getElementById("in-data");

    const reqEmpresa = document.getElementById("req-empresa");
    const reqFuncao = document.getElementById("req-funcao");
    const msgEmpresaOficial = document.getElementById("msg-empresa-oficial");
    const cpfError = document.getElementById("cpf-error");
    const msgCpfFeedback = document.getElementById("msg-cpf-feedback");
    const msgDnAviso = document.getElementById("msg-dn-aviso");
    const msgDataAviso = document.getElementById("msg-data-aviso");

    const checkAudio = document.getElementById("check-audiometria");
    const checkConsulta = document.getElementById("check-consulta");
    const checkPsicossocial = document.getElementById("check-psicossocial");
    const checkRomberg = document.getElementById("check-romberg");

    const setorAudio = document.getElementById("setor-audio");
    const setorLab = document.getElementById("setor-lab");
    const avisoRombergAudio = document.getElementById("aviso-romberg-audio");

    const btnSalvarImprimir = document.getElementById("btn-salvar-imprimir");
    const msgStatus = document.getElementById("msg-status");

    const state = {
        empresas: [],
        funcoes: [],
        esocial: [],
        empresaSelecionadaObj: null,
        ultimoCpfAutoPreenchido: "",
        dataExameAlteradaManualmente: false
    };

    const normalizarTexto = (texto) => (!texto
        ? ""
        : String(texto).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));

    const escaparHtml = (str) => String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    // ==========================================
    // TEMA E LOGOUT
    // ==========================================
    const btnTheme = document.getElementById("btn-theme-toggle");
    if (btnTheme) {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        btnTheme.textContent = isDark ? "☀️" : "🌙";
        btnTheme.addEventListener("click", () => {
            const agoraDark = document.documentElement.getAttribute("data-theme") === "dark";
            if (agoraDark) {
                document.documentElement.removeAttribute("data-theme");
                localStorage.setItem("monad_theme", "light");
                btnTheme.textContent = "🌙";
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("monad_theme", "dark");
                btnTheme.textContent = "☀️";
            }
        });
    }

    document.getElementById("btn-sair-sistema")?.addEventListener("click", () => {
        localStorage.clear();
        window.location.href = "login.html";
    });

    // ==========================================
    // FUNÇÕES AUXILIARES DE DATA (FUSO LOCAL)
    // ==========================================
    function obterDataAtualISO() {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, "0");
        const dia = String(agora.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    }

    function formatarDataBR(dataStr) {
        if (!dataStr) return "";
        const limpa = String(dataStr).split("T")[0].trim();
        if (limpa.includes("/")) return limpa;
        const partes = limpa.split("-");
        if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
        return limpa;
    }

    function formatarDataISO(dataBanco) {
        if (!dataBanco) return "";
        const limpa = String(dataBanco).split("T")[0].trim();
        if (limpa.includes("/")) {
            const [dia, mes, ano] = limpa.split("/");
            return `${ano}-${mes}-${dia}`;
        }
        return limpa;
    }

    function calcularIdade(dnISO) {
        if (!dnISO || !/^\d{4}-\d{2}-\d{2}$/.test(dnISO)) return null;
        const [anoNasc, mesNasc, diaNasc] = dnISO.split("-").map(Number);
        const hoje = new Date();
        let idade = hoje.getFullYear() - anoNasc;
        const mesAtual = hoje.getMonth() + 1;
        const diaAtual = hoje.getDate();

        if (mesAtual < mesNasc || (mesAtual === mesNasc && diaAtual < diaNasc)) {
            idade--;
        }
        return idade;
    }

    function validarAvisosDatas() {
        const hojeISO = obterDataAtualISO();

        // Aviso não bloqueante para Data de Nascimento (jovens < 14 ou idosos > 85)
        if (msgDnAviso && inputDn) {
            const dnVal = inputDn.value.trim();
            if (!dnVal) {
                msgDnAviso.style.display = "none";
            } else if (dnVal > hojeISO || dnVal < "1900-01-01") {
                msgDnAviso.textContent = "⚠️ Data de nascimento inválida (fora do intervalo permitido).";
                msgDnAviso.style.color = "var(--danger)";
                msgDnAviso.style.display = "block";
            } else {
                const idade = calcularIdade(dnVal);
                if (idade !== null && (idade < 14 || idade > 85)) {
                    msgDnAviso.textContent = `⚠️ Atenção: Idade calculada de ${idade} ano(s). Confirme se a data de nascimento está correta.`;
                    msgDnAviso.style.color = "var(--warning)";
                    msgDnAviso.style.display = "block";
                } else {
                    msgDnAviso.style.display = "none";
                }
            }
        }

        // Aviso informativo caso a Data do Exame seja diferente de hoje
        if (msgDataAviso && inputData) {
            const dtVal = inputData.value.trim();
            if (dtVal && dtVal !== hojeISO) {
                msgDataAviso.textContent = `ℹ️ Data selecionada (${formatarDataBR(dtVal)}) diferente da data atual.`;
                msgDataAviso.style.display = "block";
            } else {
                msgDataAviso.style.display = "none";
            }
        }
    }

    let ultimaDataSincronizada = obterDataAtualISO();

    function sincronizarDataExameComHoje(forcar = true) {
        if (!inputData) return;
        const hojeISO = obterDataAtualISO();
        if (forcar || (!state.dataExameAlteradaManualmente && (!inputData.value || inputData.value !== hojeISO))) {
            inputData.value = hojeISO;
            ultimaDataSincronizada = hojeISO;
            const dataBR = formatarDataBR(hojeISO);
            document.querySelectorAll(".out-data").forEach(span => {
                span.textContent = dataBR;
            });
            validarAvisosDatas();
        }
    }

    localStorage.removeItem("monad_data_recepcao");
    sincronizarDataExameComHoje(true);

    inputData?.addEventListener("change", () => {
        state.dataExameAlteradaManualmente = inputData.value !== obterDataAtualISO();
        validarAvisosDatas();
        atualizarEspelhamento();
    });

    inputDn?.addEventListener("change", validarAvisosDatas);
    inputDn?.addEventListener("input", validarAvisosDatas);

    window.addEventListener("pageshow", () => {
        if (!state.dataExameAlteradaManualmente) {
            sincronizarDataExameComHoje(true);
        }
    });

    setInterval(() => {
        const hojeAtual = obterDataAtualISO();
        if (hojeAtual !== ultimaDataSincronizada && !state.dataExameAlteradaManualmente) {
            sincronizarDataExameComHoje(true);
        }
    }, 60000);

    // ==========================================
    // CARREGAMENTO DE BASE (EMPRESAS, FUNÇÕES, E-SOCIAL)
    // ==========================================
    function resolverEmpresaPorTexto(textoDigitado) {
        const norm = normalizarTexto(textoDigitado);
        if (!norm || norm === "x") return null;

        return (
            state.empresas.find(e => normalizarTexto(e.nome_fantasia) === norm) ||
            state.empresas.find(e => normalizarTexto(e.razao_social) === norm) ||
            null
        );
    }

    function obterNomeEmpresaOficialParaGravacao() {
        const textoDigitado = inputEmpresa?.value.trim() || "";
        if (!textoDigitado) return "";
        if (state.empresaSelecionadaObj) {
            return (state.empresaSelecionadaObj.razao_social || state.empresaSelecionadaObj.nome_fantasia || textoDigitado).trim();
        }
        return textoDigitado;
    }

    function atualizarDatalistFuncoesPorEmpresa(empresaObj) {
        const datalistFuncoes = document.getElementById("lista-funcoes-empresa");
        if (!datalistFuncoes) return;

        datalistFuncoes.innerHTML = "";
        if (!empresaObj) return;

        const funcoesDaEmpresa = state.funcoes.filter(
            f => String(f.empresa_id) === String(empresaObj.id)
        );

        const vistos = new Set();
        funcoesDaEmpresa.forEach(f => {
            const nomeFunc = (f.nome_funcao || "").trim();
            const chave = normalizarTexto(nomeFunc);
            if (chave && !vistos.has(chave)) {
                vistos.add(chave);
                const opt = document.createElement("option");
                opt.value = nomeFunc;
                datalistFuncoes.appendChild(opt);
            }
        });
    }

    function sincronizarVinculoEmpresa() {
        const textoDigitado = inputEmpresa?.value.trim() || "";
        const empEncontrada = resolverEmpresaPorTexto(textoDigitado);
        state.empresaSelecionadaObj = empEncontrada;

        if (msgEmpresaOficial) {
            if (empEncontrada) {
                const razao = (empEncontrada.razao_social || empEncontrada.nome_fantasia).trim();
                msgEmpresaOficial.textContent = `🏢 Razão Social registrada no sistema: ${razao}`;
                msgEmpresaOficial.style.display = "block";
            } else {
                msgEmpresaOficial.style.display = "none";
            }
        }

        atualizarDatalistFuncoesPorEmpresa(empEncontrada);
    }

    function preencherDatalistsEsocial() {
        const dlRaiox = document.getElementById("lista-exames-esocial-raiox");
        const dlLab = document.getElementById("lista-exames-esocial-lab");
        if (!dlRaiox || !dlLab) return;

        dlRaiox.innerHTML = "";
        dlLab.innerHTML = "";

        const vistosRaiox = new Set();
        const vistosLab = new Set();

        state.esocial.forEach(item => {
            const nomeEx = (item.exame_nome || "").trim();
            const norm = normalizarTexto(nomeEx);
            if (!norm) return;

            const isRaiox = norm.includes("raio") || norm.startsWith("rx");
            if (isRaiox) {
                if (!vistosRaiox.has(norm)) {
                    vistosRaiox.add(norm);
                    const opt = document.createElement("option");
                    opt.value = nomeEx;
                    dlRaiox.appendChild(opt);
                }
            } else {
                if (!vistosLab.has(norm)) {
                    vistosLab.add(norm);
                    const opt = document.createElement("option");
                    opt.value = nomeEx;
                    dlLab.appendChild(opt);
                }
            }
        });
    }

    async function carregarBasesSistema() {
        if (typeof supabase === "undefined") return;

        try {
            const [resEmp, resFunc, resEso] = await Promise.all([
                supabase.from("empresas_base").select("id, nome_fantasia, razao_social").order("nome_fantasia", { ascending: true }),
                supabase.from("funcoes_base").select("id, empresa_id, nome_funcao").order("nome_funcao", { ascending: true }),
                supabase.from("esocial_exames").select("exame_nome, codigo").order("exame_nome", { ascending: true })
            ]);

            if (!resEmp.error && resEmp.data) {
                state.empresas = resEmp.data;
                const datalist = document.getElementById("lista-empresas-base");
                if (datalist) {
                    const nomesUnicos = new Set();
                    datalist.innerHTML = "";

                    state.empresas.forEach(emp => {
                        const fantasia = (emp.nome_fantasia || emp.razao_social || "").trim();
                        const razao = (emp.razao_social || "").trim();
                        const chave = normalizarTexto(fantasia);

                        if (chave && !nomesUnicos.has(chave)) {
                            nomesUnicos.add(chave);
                            const opt = document.createElement("option");
                            opt.value = fantasia;
                            if (razao && normalizarTexto(razao) !== chave) {
                                opt.label = razao;
                            }
                            datalist.appendChild(opt);
                        }
                    });
                }
            }

            if (!resFunc.error && resFunc.data) {
                state.funcoes = resFunc.data;
            }

            if (!resEso.error && resEso.data) {
                state.esocial = resEso.data;
                preencherDatalistsEsocial();
            }

            sincronizarVinculoEmpresa();
        } catch (err) {
            console.error("Erro ao carregar bases do sistema:", err);
        }
    }

    carregarBasesSistema();

    // ==========================================
    // RENDERIZAÇÃO DE TIPOS DE EXAME E EXAMES
    // ==========================================
    function renderizarOpcoesFormulario() {
        const containerTipos = document.getElementById("container-tipos-exame");
        if (containerTipos) {
            containerTipos.innerHTML = TIPOS_EXAME.map(tipo => `
                <label>
                    <input type="radio" class="master-tipo nav-enter" name="tipoExame" value="${tipo}">
                    ${tipo}
                </label>
            `).join("");
        }

        Object.entries(EXAMES_POR_SETOR).forEach(([setor, itens]) => {
            const target = document.getElementById(`lista-opcoes-${setor}`);
            if (!target) return;

            target.innerHTML = itens.map(item => `
                <label class="exame-item-label">
                    <input type="checkbox" class="master-checkbox nav-enter" data-setor="${setor}" data-nome="${item.nome}">
                    ${item.rotulo}
                </label><br>
            `).join("");
        });
    }

    renderizarOpcoesFormulario();

    // ==========================================
    // REGRA DO TIPO DE EXAME "PARTICULAR"
    // ==========================================
    function obterTipoExameSelecionado() {
        const radioMarcado = document.querySelector(".master-tipo:checked");
        return radioMarcado ? radioMarcado.value.trim() : "";
    }

    function aplicarRegraParticular() {
        const tipoAtual = obterTipoExameSelecionado();
        const isParticular = tipoAtual === "PARTICULAR";

        if (reqEmpresa) reqEmpresa.style.display = isParticular ? "none" : "inline";
        if (reqFuncao) reqFuncao.style.display = isParticular ? "none" : "inline";

        if (isParticular) {
            if (inputEmpresa && !inputEmpresa.value.trim()) {
                inputEmpresa.value = "X";
                inputEmpresa.dataset.autoX = "true";
            }
            if (inputFuncao && !inputFuncao.value.trim()) {
                inputFuncao.value = "X";
                inputFuncao.dataset.autoX = "true";
            }
        } else {
            if (inputEmpresa && (inputEmpresa.dataset.autoX === "true" || inputEmpresa.value.trim().toUpperCase() === "X")) {
                inputEmpresa.value = "";
                delete inputEmpresa.dataset.autoX;
            }
            if (inputFuncao && (inputFuncao.dataset.autoX === "true" || inputFuncao.value.trim().toUpperCase() === "X")) {
                inputFuncao.value = "";
                delete inputFuncao.dataset.autoX;
            }
        }

        sincronizarVinculoEmpresa();
        atualizarEspelhamento();
    }

    inputEmpresa?.addEventListener("input", () => {
        if (inputEmpresa.value.trim().toUpperCase() !== "X") {
            delete inputEmpresa.dataset.autoX;
        }
        sincronizarVinculoEmpresa();
    });

    inputEmpresa?.addEventListener("change", () => {
        sincronizarVinculoEmpresa();
        atualizarEspelhamento();
    });

    inputFuncao?.addEventListener("input", () => {
        if (inputFuncao.value.trim().toUpperCase() !== "X") {
            delete inputFuncao.dataset.autoX;
        }
    });

    document.getElementById("container-tipos-exame")?.addEventListener("change", (e) => {
        if (e.target.classList.contains("master-tipo")) {
            aplicarRegraParticular();
        }
    });

    // ==========================================
    // ESPELHAMENTO E LAYOUT DINÂMICO DAS FICHAS
    // ==========================================
    function atualizarListaExames() {
        const exames = { clinico: [], raiox: [], lab: [] };
        document.querySelectorAll(".master-checkbox:checked").forEach(cb => {
            if (exames[cb.dataset.setor]) {
                exames[cb.dataset.setor].push(cb.dataset.nome);
            }
        });

        Object.keys(exames).forEach(setor => {
            const ul = document.getElementById(`lista-${setor}`);
            if (ul) {
                ul.innerHTML = exames[setor].length === 0
                    ? '<li class="vazio">Nenhum exame selecionado</li>'
                    : exames[setor].map(ex => `<li>${escaparHtml(ex)}</li>`).join("");
            }
        });
    }

    function atualizarEspelhamento() {
        const tipoSelecionado = obterTipoExameSelecionado();
        const empresaOficial = obterNomeEmpresaOficialParaGravacao();

        const mapaCampos = {
            ".out-nome": inputNome?.value || "",
            ".out-empresa": empresaOficial,
            ".out-cpf": cpfInput?.value || "",
            ".out-funcao": inputFuncao?.value || "",
            ".out-rg": inputRg?.value || "",
            ".out-telefone": telefoneInput?.value || "",
            ".out-dn": formatarDataBR(inputDn?.value || ""),
            ".out-data": formatarDataBR(inputData?.value || ""),
            ".out-tipo-exame": tipoSelecionado ? `(${tipoSelecionado})` : ""
        };

        Object.entries(mapaCampos).forEach(([seletor, valor]) => {
            document.querySelectorAll(seletor).forEach(el => {
                el.textContent = valor;
            });
        });

        atualizarListaExames();

        const temAudio = Boolean(checkAudio?.checked);
        const temRomberg = Boolean(checkRomberg?.checked);

        if (avisoRombergAudio) {
            avisoRombergAudio.style.display = (temAudio && temRomberg) ? "block" : "none";
        }

        if (setorAudio) {
            setorAudio.classList.remove("microficha-romberg");
            if (temAudio) {
                setorAudio.style.display = "flex";
            } else if (temRomberg) {
                setorAudio.style.display = "flex";
                setorAudio.classList.add("microficha-romberg");
            } else {
                setorAudio.style.display = "none";
            }
        }

        if (setorLab) {
            setorLab.classList.remove("coleta-expandida-parcial", "coleta-expandida-total");
            if (!temAudio && temRomberg) {
                setorLab.classList.add("coleta-expandida-parcial");
            } else if (!temAudio && !temRomberg) {
                setorLab.classList.add("coleta-expandida-total");
            }
        }
    }

    document.getElementById("masterForm")?.addEventListener("input", atualizarEspelhamento);
    document.getElementById("masterForm")?.addEventListener("change", atualizarEspelhamento);

    // ==========================================
    // EXAMES EXTRAS (RAIO-X E LABORATÓRIO)
    // ==========================================
    const btnAddExameLab = document.getElementById("btn-add-exame");
    const inputExameExtraLab = document.getElementById("input-exame-extra");
    const listaExtrasPainelLab = document.getElementById("lista-extras-painel");

    const btnAddExameRaiox = document.getElementById("btn-add-exame-raiox");
    const inputExameExtraRaiox = document.getElementById("input-exame-extra-raiox");
    const listaExtrasPainelRaiox = document.getElementById("lista-extras-painel-raiox");

    function normalizarNomeExameExtra(textoDigitado) {
        const limpo = textoDigitado.trim();
        const norm = normalizarTexto(limpo);
        const oficialEsocial = state.esocial.find(item => normalizarTexto(item.exame_nome) === norm);
        return oficialEsocial ? oficialEsocial.exame_nome.trim() : limpo;
    }

    function adicionarExameExtra(inputElement, painelElement, setor) {
        if (!inputElement || !painelElement) return;
        const bruto = inputElement.value.trim();
        if (!bruto) {
            inputElement.focus();
            return;
        }

        const nomeExame = normalizarNomeExameExtra(bruto);
        const normNovo = normalizarTexto(nomeExame);

        // Evita duplicidade caso o exame já exista na lista fixa ou nos extras
        const existente = Array.from(document.querySelectorAll(`.master-checkbox[data-setor="${setor}"]`))
            .find(cb => normalizarTexto(cb.dataset.nome) === normNovo);

        if (existente) {
            existente.checked = true;
            inputElement.value = "";
            inputElement.focus();
            atualizarEspelhamento();
            return;
        }

        const itemWrap = document.createElement("div");
        itemWrap.className = "item-exame-extra";

        const novoLabel = document.createElement("label");
        const novoCheckbox = document.createElement("input");
        novoCheckbox.type = "checkbox";
        novoCheckbox.className = "master-checkbox";
        novoCheckbox.dataset.setor = setor;
        novoCheckbox.dataset.nome = nomeExame;
        novoCheckbox.checked = true;

        const spanTexto = document.createElement("span");
        spanTexto.textContent = nomeExame;

        novoLabel.appendChild(novoCheckbox);
        novoLabel.appendChild(spanTexto);

        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.className = "btn-remover-extra";
        btnRemover.title = "Remover exame extra";
        btnRemover.textContent = "✕";
        btnRemover.addEventListener("click", () => {
            itemWrap.remove();
            atualizarEspelhamento();
        });

        itemWrap.appendChild(novoLabel);
        itemWrap.appendChild(btnRemover);
        painelElement.appendChild(itemWrap);

        inputElement.value = "";
        inputElement.focus();
        atualizarEspelhamento();
    }

    btnAddExameLab?.addEventListener("click", () => adicionarExameExtra(inputExameExtraLab, listaExtrasPainelLab, "lab"));
    btnAddExameRaiox?.addEventListener("click", () => adicionarExameExtra(inputExameExtraRaiox, listaExtrasPainelRaiox, "raiox"));

    inputExameExtraLab?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            adicionarExameExtra(inputExameExtraLab, listaExtrasPainelLab, "lab");
        }
    });

    inputExameExtraRaiox?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            adicionarExameExtra(inputExameExtraRaiox, listaExtrasPainelRaiox, "raiox");
        }
    });

    // ==========================================
    // MÁSCARAS E VALIDAÇÃO DE CPF / TELEFONE
    // ==========================================
    function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, "");
        if (cpf === "") return false;
        if (/^(\d)\1{10}$/.test(cpf)) return false;
        let add = 0;
        for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i), 10) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(9), 10)) return false;
        add = 0;
        for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i), 10) * (11 - i);
        rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(10), 10)) return false;
        return true;
    }

    function limparDadosPessoaisAutoPreenchidos() {
        if (!state.ultimoCpfAutoPreenchido) return;
        state.ultimoCpfAutoPreenchido = "";
        if (inputNome) inputNome.value = "";
        if (inputRg) inputRg.value = "";
        if (inputDn) inputDn.value = "";
        if (telefoneInput) telefoneInput.value = "";
        if (msgDnAviso) msgDnAviso.style.display = "none";
        atualizarEspelhamento();
    }

    async function buscarDadosAnteriores(cpfFormatado) {
        if (!msgCpfFeedback || typeof supabase === "undefined") return;
        msgCpfFeedback.textContent = "⏳ Buscando histórico...";
        msgCpfFeedback.style.color = "var(--text-muted)";

        try {
            const { data, error } = await supabase
                .from("atendimentos")
                .select("nome, rg, data_nascimento, telefone")
                .eq("cpf", cpfFormatado)
                .order("created_at", { ascending: false })
                .limit(1);

            if (error) throw error;

            if (data && data.length > 0) {
                const pac = data[0];
                state.ultimoCpfAutoPreenchido = cpfFormatado;
                if (inputNome) inputNome.value = pac.nome || "";
                if (inputRg) inputRg.value = pac.rg || "";
                if (inputDn) inputDn.value = pac.data_nascimento ? formatarDataISO(pac.data_nascimento) : "";
                if (telefoneInput) telefoneInput.value = pac.telefone || "";

                validarAvisosDatas();
                atualizarEspelhamento();
                msgCpfFeedback.textContent = "✅ Dados carregados do último cadastro.";
                msgCpfFeedback.style.color = "#10b981";
            } else {
                limparDadosPessoaisAutoPreenchidos();
                msgCpfFeedback.textContent = "ℹ️ Novo colaborador. Nenhum registro anterior encontrado.";
                msgCpfFeedback.style.color = "#3b82f6";
            }
        } catch (err) {
            console.error("Erro na consulta do CPF:", err);
            msgCpfFeedback.textContent = "❌ Erro ao consultar o banco de dados.";
            msgCpfFeedback.style.color = "#ef4444";
        }
    }

    if (cpfInput) {
        cpfInput.addEventListener("input", function (e) {
            let v = e.target.value.replace(/\D/g, "");
            if (v.length > 11) v = v.slice(0, 11);
            if (v.length > 9) v = v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            else if (v.length > 6) v = v.replace(/(\d{3})(\d{3})(\d{1,3})/, "$1.$2.$3");
            else if (v.length > 3) v = v.replace(/(\d{3})(\d{1,3})/, "$1.$2");
            e.target.value = v;

            if (cpfError) cpfError.style.display = "none";
            cpfInput.style.borderColor = "var(--border-strong)";

            if (state.ultimoCpfAutoPreenchido && v !== state.ultimoCpfAutoPreenchido) {
                limparDadosPessoaisAutoPreenchidos();
            }

            if (v.length === 14) {
                if (validarCPF(v)) {
                    buscarDadosAnteriores(v);
                } else {
                    if (cpfError) cpfError.style.display = "block";
                    cpfInput.style.borderColor = "var(--danger)";
                    if (msgCpfFeedback) msgCpfFeedback.textContent = "";
                }
            } else if (msgCpfFeedback) {
                msgCpfFeedback.textContent = "";
            }
        });

        cpfInput.addEventListener("blur", function () {
            if (this.value && !validarCPF(this.value)) {
                if (cpfError) cpfError.style.display = "block";
                this.style.borderColor = "var(--danger)";
            }
        });
    }

    if (telefoneInput) {
        telefoneInput.addEventListener("input", function (e) {
            let v = e.target.value.replace(/\D/g, "");
            if (v.length > 11) v = v.slice(0, 11);
            if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3");
            else if (v.length > 5) v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
            else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
            else if (v.length > 0) v = v.replace(/^(\d*)/, "($1");
            e.target.value = v;
        });
    }

    // ==========================================
    // NAVEGAÇÃO COM TECLA ENTER
    // ==========================================
    document.getElementById("masterForm")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && e.target.classList.contains("nav-enter")) {
            e.preventDefault();
            const camposNav = Array.from(document.querySelectorAll(".nav-enter")).filter(el => !el.disabled && el.offsetParent !== null);
            const idx = camposNav.indexOf(e.target);
            if (idx >= 0 && idx < camposNav.length - 1) {
                camposNav[idx + 1].focus();
            } else {
                btnSalvarImprimir?.focus();
            }
        }
    });

    // ==========================================
    // LIMPEZA PÓS-REGISTRO
    // ==========================================
    function limparCamposColaboradorPosRegistro() {
        state.empresaSelecionadaObj = null;
        state.ultimoCpfAutoPreenchido = "";
        state.dataExameAlteradaManualmente = false;

        if (inputEmpresa) {
            inputEmpresa.value = "";
            delete inputEmpresa.dataset.autoX;
        }
        if (msgEmpresaOficial) msgEmpresaOficial.style.display = "none";
        atualizarDatalistFuncoesPorEmpresa(null);

        if (inputFuncao) {
            inputFuncao.value = "";
            delete inputFuncao.dataset.autoX;
        }
        if (inputNome) inputNome.value = "";
        if (inputDn) inputDn.value = "";
        if (inputRg) inputRg.value = "";
        if (cpfInput) {
            cpfInput.value = "";
            cpfInput.style.borderColor = "var(--border-strong)";
        }
        if (cpfError) cpfError.style.display = "none";
        if (msgCpfFeedback) msgCpfFeedback.textContent = "";
        if (msgDnAviso) msgDnAviso.style.display = "none";
        if (msgDataAviso) msgDataAviso.style.display = "none";
        if (telefoneInput) telefoneInput.value = "";

        document.querySelectorAll(".master-tipo").forEach(radio => {
            radio.checked = false;
        });

        // Remove exames extras digitados manualmente e restaura marcações padrão
        if (listaExtrasPainelLab) listaExtrasPainelLab.innerHTML = "";
        if (listaExtrasPainelRaiox) listaExtrasPainelRaiox.innerHTML = "";
        if (inputExameExtraLab) inputExameExtraLab.value = "";
        if (inputExameExtraRaiox) inputExameExtraRaiox.value = "";

        document.querySelectorAll(".master-checkbox").forEach(cb => {
            cb.checked = false;
        });

        if (checkAudio) checkAudio.checked = true;
        if (checkConsulta) checkConsulta.checked = true;
        if (checkPsicossocial) checkPsicossocial.checked = false;
        if (checkRomberg) checkRomberg.checked = false;

        if (reqEmpresa) reqEmpresa.style.display = "inline";
        if (reqFuncao) reqFuncao.style.display = "inline";

        sincronizarDataExameComHoje(true);
        atualizarEspelhamento();
        inputEmpresa?.focus();
    }

    // ==========================================
    // SALVAR CADASTRO E IMPRIMIR FICHAS
    // ==========================================
    if (btnSalvarImprimir) {
        btnSalvarImprimir.addEventListener("click", async function () {
            if (btnSalvarImprimir.disabled) return;

            if (cpfInput && cpfInput.value.trim() && !validarCPF(cpfInput.value)) {
                alert("O CPF digitado é inválido. Por favor, corrija antes de gravar.");
                return cpfInput.focus();
            }

            const tipoExame = obterTipoExameSelecionado();
            if (!tipoExame) {
                alert("⚠️ AÇÃO BLOQUEADA:\nSelecione obrigatoriamente um Tipo de Exame.");
                document.querySelector(".master-tipo")?.focus();
                return;
            }

            const isParticular = tipoExame === "PARTICULAR";

            sincronizarVinculoEmpresa();
            let empresa = obterNomeEmpresaOficialParaGravacao();
            let funcao = inputFuncao?.value.trim() || "";
            const nome = inputNome?.value.trim() || "";
            const dn = inputDn?.value.trim() || "";
            const dataExame = inputData?.value.trim() || "";
            const hojeISO = obterDataAtualISO();

            if (isParticular) {
                if (!empresa) {
                    empresa = "X";
                    if (inputEmpresa) {
                        inputEmpresa.value = "X";
                        inputEmpresa.dataset.autoX = "true";
                    }
                }
                if (!funcao) {
                    funcao = "X";
                    if (inputFuncao) {
                        inputFuncao.value = "X";
                        inputFuncao.dataset.autoX = "true";
                    }
                }
            }

            if (!nome || !dn || !dataExame || (!isParticular && (!empresa || !funcao))) {
                alert("⚠️ AÇÃO BLOQUEADA:\nPor favor, preencha todos os campos obrigatórios.");
                return;
            }

            if (dn > hojeISO || dn < "1900-01-01") {
                alert("⚠️ DATA INVÁLIDA:\nA data de nascimento não pode ser futura nem anterior a 1900.");
                return inputDn?.focus();
            }

            if (dataExame < "2020-01-01" || dataExame > "2099-12-31") {
                alert("⚠️ DATA INVÁLIDA:\nInforme uma data de exame válida.");
                return inputData?.focus();
            }

            atualizarEspelhamento();

            btnSalvarImprimir.disabled = true;
            btnSalvarImprimir.style.opacity = "0.5";
            if (msgStatus) {
                msgStatus.style.display = "block";
                msgStatus.style.color = "var(--accent-strong)";
                msgStatus.style.background = "var(--accent-soft)";
                msgStatus.textContent = "⏳ A gravar registo no sistema e a gerar ficha...";
            }

            const dadosBanco = {
                empresa: empresa,
                nome: nome,
                funcao: funcao,
                data_nascimento: dn,
                rg: inputRg?.value.trim() || "",
                cpf: cpfInput?.value.trim() || "",
                telefone: telefoneInput?.value.trim() || "",
                tipo_exame: tipoExame,
                data_exame: dataExame,
                exames_clinicos: Array.from(document.querySelectorAll('.master-checkbox[data-setor="clinico"]:checked')).map(cb => cb.dataset.nome).join(", ") || "Nenhum",
                exames_raiox: Array.from(document.querySelectorAll('.master-checkbox[data-setor="raiox"]:checked')).map(cb => cb.dataset.nome).join(", ") || "Nenhum",
                exames_lab: Array.from(document.querySelectorAll('.master-checkbox[data-setor="lab"]:checked')).map(cb => cb.dataset.nome).join(", ") || "Nenhum",
                audiometria: checkAudio ? checkAudio.checked : false,
                consulta_clinica: checkConsulta ? checkConsulta.checked : false,
                avaliacao_psicossocial: checkPsicossocial ? checkPsicossocial.checked : false,
                teste_romberg: checkRomberg ? checkRomberg.checked : false
            };

            try {
                const { data, error } = await supabase
                    .from("atendimentos")
                    .insert([dadosBanco])
                    .select("protocolo");

                if (error) throw new Error(error.message);

                const protocoloGerado = data && data[0] ? data[0].protocolo : "";

                if (msgStatus) {
                    if (protocoloGerado && protocoloGerado !== "") {
                        msgStatus.textContent = "✅ Guardado! PROTOCOLO GERADO: " + protocoloGerado;
                        alert("Atenção, Receção!\n\nColaborador da TABOCAS registado com Gota Espessa.\nAnote o Protocolo Gerado: " + protocoloGerado);
                    } else {
                        msgStatus.textContent = "✅ Guardado com sucesso! A preparar impressão...";
                    }

                    msgStatus.style.color = "var(--success)";
                    msgStatus.style.background = "var(--success-soft)";
                }

                setTimeout(() => {
                    if (msgStatus) msgStatus.style.display = "none";
                    btnSalvarImprimir.disabled = false;
                    btnSalvarImprimir.style.opacity = "1";

                    let limpezaExecutada = false;
                    const executarLimpezaUnica = () => {
                        if (limpezaExecutada) return;
                        limpezaExecutada = true;
                        limparCamposColaboradorPosRegistro();
                    };

                    window.addEventListener("afterprint", executarLimpezaUnica, { once: true });
                    window.print();
                    setTimeout(executarLimpezaUnica, 45000);
                }, 900);
            } catch (err) {
                if (msgStatus) {
                    msgStatus.textContent = "❌ Erro ao guardar. " + (err.message || "Verifique a conexão.");
                    msgStatus.style.color = "var(--danger)";
                    msgStatus.style.background = "var(--danger-soft)";
                }
                btnSalvarImprimir.disabled = false;
                btnSalvarImprimir.style.opacity = "1";
            }
        });
    }

    // Inicializa espelhamento na abertura
    atualizarEspelhamento();
});