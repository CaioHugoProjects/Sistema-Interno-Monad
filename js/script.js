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
            { nome: "TIPAGEM", rotulo: "TIPAGEM" },
            { nome: "EAS", rotulo: "EAS" },
            { nome: "EPF", rotulo: "EPF" },
            { nome: "TOXICOLÓGICO", rotulo: "TOXICOLÓGICO" },
            { nome: "HEMOG.-GLICADA", rotulo: "HEMOG. GLICADA" },
            { nome: "MICOLOGICO", rotulo: "MICOLOGICO" },
            { nome: "ACIDO-HIPURICO", rotulo: "ACIDO HIPÚRICO" },
            { nome: "ACIDO-METIL-HIPURICO", rotulo: "ÁCIDO METIL HIPÚRICO" },
            { nome: "PSA", rotulo: "PSA" },
            { nome: "ACIDO-DELTA-AMINOLEVULINICO", rotulo: "ACIDO DELTA AMINOLEVULINICO" },
            { nome: "TRICLOROCOMPOSTOS-TOTAIS", rotulo: "TRICLOROCOMPOSTOS TOTAIS" }
        ]
    };

    // ==========================================
    // REFERÊNCIAS DO DOM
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
    const cpfError = document.getElementById("cpf-error");
    const msgCpfFeedback = document.getElementById("msg-cpf-feedback");

    const checkAudio = document.getElementById("check-audiometria");
    const checkConsulta = document.getElementById("check-consulta");
    const checkPsicossocial = document.getElementById("check-psicossocial");
    const checkRomberg = document.getElementById("check-romberg");

    const setorAudio = document.getElementById("setor-audio");
    const setorLab = document.getElementById("setor-lab");
    const avisoRombergAudio = document.getElementById("aviso-romberg-audio");

    const btnSalvarImprimir = document.getElementById("btn-salvar-imprimir");
    const msgStatus = document.getElementById("msg-status");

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

    let ultimaDataSincronizada = obterDataAtualISO();

    function sincronizarDataExameComHoje(forcar = true) {
        if (!inputData) return;
        const hojeISO = obterDataAtualISO();
        if (forcar || !inputData.value || inputData.value !== hojeISO) {
            inputData.value = hojeISO;
            ultimaDataSincronizada = hojeISO;
            const dataBR = formatarDataBR(hojeISO);
            document.querySelectorAll(".out-data").forEach(span => {
                span.textContent = dataBR;
            });
        }
    }

    localStorage.removeItem("monad_data_recepcao");
    sincronizarDataExameComHoje(true);

    window.addEventListener("pageshow", () => sincronizarDataExameComHoje(true));
    setInterval(() => {
        const hojeAtual = obterDataAtualISO();
        if (hojeAtual !== ultimaDataSincronizada) {
            sincronizarDataExameComHoje(true);
        }
    }, 60000);

    // ==========================================
    // AUTOCOMPLETAR DE EMPRESAS (empresas_base)
    // ==========================================
    async function carregarEmpresasBase() {
        const datalist = document.getElementById("lista-empresas-base");
        if (!datalist || typeof supabase === "undefined") return;

        try {
            const { data, error } = await supabase
                .from("empresas_base")
                .select("id, nome_fantasia, razao_social")
                .order("nome_fantasia", { ascending: true });

            if (error) throw error;

            if (data && data.length > 0) {
                const nomesUnicos = new Set();
                datalist.innerHTML = "";

                data.forEach(emp => {
                    const fantasia = (emp.nome_fantasia || "").trim();
                    if (fantasia && !nomesUnicos.has(fantasia.toLowerCase())) {
                        nomesUnicos.add(fantasia.toLowerCase());
                        const opt = document.createElement("option");
                        opt.value = fantasia;
                        if (emp.razao_social && emp.razao_social.trim() !== fantasia) {
                            opt.label = emp.razao_social.trim();
                        }
                        datalist.appendChild(opt);
                    }
                });
            }
        } catch (err) {
            console.error("Erro ao carregar empresas_base:", err);
        }
    }

    carregarEmpresasBase();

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

        atualizarEspelhamento();
    }

    inputEmpresa?.addEventListener("input", () => {
        if (inputEmpresa.value.trim().toUpperCase() !== "X") {
            delete inputEmpresa.dataset.autoX;
        }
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
                    : exames[setor].map(ex => `<li>${ex}</li>`).join("");
            }
        });
    }

    function atualizarEspelhamento() {
        const tipoSelecionado = obterTipoExameSelecionado();

        const mapaCampos = {
            ".out-nome": inputNome?.value || "",
            ".out-empresa": inputEmpresa?.value || "",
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
            avisoRombergAudio.style.display = temRomberg ? "block" : "none";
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

    function adicionarExameExtra(inputElement, painelElement, setor) {
        if (!inputElement || !painelElement) return;
        const nomeExame = inputElement.value.trim();
        if (nomeExame !== "") {
            const novoLabel = document.createElement("label");
            novoLabel.style.display = "block";
            novoLabel.style.color = "var(--danger)";
            novoLabel.style.marginBottom = "4px";
            novoLabel.style.cursor = "pointer";

            const novoCheckbox = document.createElement("input");
            novoCheckbox.type = "checkbox";
            novoCheckbox.className = "master-checkbox";
            novoCheckbox.dataset.setor = setor;
            novoCheckbox.dataset.nome = nomeExame;
            novoCheckbox.checked = true;

            novoLabel.appendChild(novoCheckbox);
            novoLabel.appendChild(document.createTextNode(" " + nomeExame));
            painelElement.appendChild(novoLabel);

            inputElement.value = "";
            atualizarEspelhamento();
        }
    }

    btnAddExameLab?.addEventListener("click", () => adicionarExameExtra(inputExameExtraLab, listaExtrasPainelLab, "lab"));
    btnAddExameRaiox?.addEventListener("click", () => adicionarExameExtra(inputExameExtraRaiox, listaExtrasPainelRaiox, "raiox"));

    inputExameExtraLab?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            adicionarExameExtra(inputExameExtraLab, listaExtrasPainelLab, "lab");
        }
    });

    inputExameExtraRaiox?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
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
                if (pac.nome && inputNome) inputNome.value = pac.nome;
                if (pac.rg && inputRg) inputRg.value = pac.rg;
                if (pac.data_nascimento && inputDn) inputDn.value = formatarDataISO(pac.data_nascimento);
                if (pac.telefone && telefoneInput) telefoneInput.value = pac.telefone;

                atualizarEspelhamento();
                msgCpfFeedback.textContent = "✅ Dados carregados do último cadastro.";
                msgCpfFeedback.style.color = "#10b981";
            } else {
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
    // LIMPEZA PÓS-REGISTRO (MANTENDO EXAMES)
    // ==========================================
    function limparCamposColaboradorPosRegistro() {
        if (inputEmpresa) {
            inputEmpresa.value = "";
            delete inputEmpresa.dataset.autoX;
        }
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
        if (telefoneInput) telefoneInput.value = "";

        document.querySelectorAll(".master-tipo").forEach(radio => {
            radio.checked = false;
        });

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

            let empresa = inputEmpresa?.value.trim() || "";
            let funcao = inputFuncao?.value.trim() || "";
            const nome = inputNome?.value.trim() || "";
            const dn = inputDn?.value.trim() || "";
            const dataExame = inputData?.value.trim() || "";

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
                    executarLimpezaUnica();
                }, 1200);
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