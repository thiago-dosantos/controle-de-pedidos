// Dados de exemplo
const pedidos = [
  {
    id: 1,
    numero: "PED-2025-001",
    cliente: "João Silva",
    filial: "FIL-01",
    projeto: "Expansão",
    previsaoEntrega: "2025-04-15",
    status: "pedido",
    dataPedido: "2025-04-10",
    dataEntrega: null,
  },
  {
    id: 2,
    numero: "PED-2025-002",
    cliente: "Maria Oliveira",
    filial: "FIL-02",
    projeto: "Manutenção",
    previsaoEntrega: "2025-06-20",
    status: "faturado",
    dataPedido: "2025-05-09",
    dataEntrega: null,
  },
  {
    id: 3,
    numero: "PED-2025-003",
    cliente: "Thiago Santos",
    filial: "FIL-03",
    projeto: "Renovação",
    previsaoEntrega: "2025-05-04",
    status: "transito",
    dataPedido: "2025-05-03",
    dataEntrega: null,
  },
  {
    id: 4,
    numero: "PED-2025-004",
    cliente: "Larissa Costa",
    filial: "FIL-04",
    projeto: "Outros",
    previsaoEntrega: "2025-05-08",
    status: "entregue",
    dataPedido: "2025-04-30",
    dataEntrega: "2025-05-05",
  },
  {
    id: 5,
    numero: "PED-2025-005",
    cliente: "Felipe Almeida",
    filial: "FIL-01",
    projeto: "Expansão",
    previsaoEntrega: "2025-05-13",
    status: "pedido",
    dataPedido: "2025-05-07",
    dataEntrega: null,
  },
  {
    id: 6,
    numero: "PED-2025-006",
    cliente: "Jurandir Lima",
    filial: "FIL-02",
    projeto: "Manutenção",
    previsaoEntrega: "2025-04-16",
    status: "entregue",
    dataPedido: "2025-04-22",
    dataEntrega: "2025-05-01",
  },
];

function formatarData(dataStr) {
  if (!dataStr) return "";

  const partes = dataStr.split("-");
  if (partes.length !== 3) return dataStr;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function verificarStatusEntrega(dataPrevisaoStr) {
  if (!dataPrevisaoStr) return "";

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const partes = dataPrevisaoStr.split("-");
  const dataPrevisao = new Date(partes[0], partes[1] - 1, partes[2]);
  dataPrevisao.setHours(0, 0, 0, 0);

  const diffTime = dataPrevisao - hoje;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return "danger";
  } else if (diffDays === 0) {
    return "danger";
  } else if (diffDays <= 7) {
    return "warning";
  } else {
    return "ok";
  }
}

function criarCardPedido(pedido) {
  const card = document.createElement("div");
  card.className = `kanban-card ${pedido.status}`;
  card.dataset.id = pedido.id;
  card.dataset.status = pedido.status;

  const statusText = {
    pedido: "Pedido",
    faturado: "Faturado",
    transito: "Em Trânsito",
    entregue: "Entregue",
  };

  const statusEntrega = verificarStatusEntrega(pedido.previsaoEntrega);
  const statusIndicator = statusEntrega
    ? `<span class="status-indicator status-${statusEntrega}"></span>`
    : "";

  const dataEntregaField =
    pedido.status === "entregue" && pedido.dataEntrega
      ? `<div class="card-info-row">
                    <span class="card-info-label">Data de entrega:</span>
                    <span>${formatarData(pedido.dataEntrega)}</span>
                </div>`
      : "";

  card.innerHTML = `
                <div class="card-header">
                    <span class="card-filial">${pedido.filial}</span>
                    <span class="card-status status-${pedido.status}">${
    statusText[pedido.status]
  }</span>
                </div>
                <div class="card-numero">${pedido.numero}</div>
                <div class="card-cliente">${pedido.cliente}</div>
                <div class="card-info">
                    ${
                      pedido.status !== "entregue"
                        ? `
                    <div class="card-info-row">
                        <span class="card-info-label">Previsão de entrega:</span>
                        <span>
                            ${statusIndicator}
                            ${formatarData(pedido.previsaoEntrega)}
                        </span>
                    </div>`
                        : ""
                    }
                    ${dataEntregaField}
                    <div class="card-info-row">
                        <span class="card-info-label">Projeto:</span>
                        <span>${pedido.projeto}</span>
                    </div>
                    <div class="card-info-row">
                        <span class="card-info-label">Data pedido:</span>
                        <span>${formatarData(pedido.dataPedido)}</span>
                    </div>
                </div>
            `;

  card.draggable = true;
  card.addEventListener("dragstart", dragStart);
  card.addEventListener("dragend", dragEnd);

  return card;
}

function aplicarFiltros() {
  const filial = document.getElementById("filial").value;
  const projeto = document.getElementById("projeto").value;
  const dataInicio = document.getElementById("data-inicio").value;
  const dataFim = document.getElementById("data-fim").value;

  const pedidoCards = document.getElementById("pedido-cards");
  const faturadoCards = document.getElementById("faturado-cards");
  const transitoCards = document.getElementById("transito-cards");
  const entregueCards = document.getElementById("entregue-cards");

  pedidoCards.innerHTML = "";
  faturadoCards.innerHTML = "";
  transitoCards.innerHTML = "";
  entregueCards.innerHTML = "";

  let pedidosFiltrados = [...pedidos];

  if (filial) {
    pedidosFiltrados = pedidosFiltrados.filter((p) => p.filial === filial);
  }

  if (projeto) {
    pedidosFiltrados = pedidosFiltrados.filter((p) => p.projeto === projeto);
  }

  if (dataInicio) {
    pedidosFiltrados = pedidosFiltrados.filter(
      (p) => p.dataPedido >= dataInicio
    );
  }

  if (dataFim) {
    pedidosFiltrados = pedidosFiltrados.filter((p) => p.dataPedido <= dataFim);
  }

  let countPedido = 0;
  let countFaturado = 0;
  let countTransito = 0;
  let countEntregue = 0;

  pedidosFiltrados.forEach((pedido) => {
    const card = criarCardPedido(pedido);

    switch (pedido.status) {
      case "pedido":
        pedidoCards.appendChild(card);
        countPedido++;
        break;
      case "faturado":
        faturadoCards.appendChild(card);
        countFaturado++;
        break;
      case "transito":
        transitoCards.appendChild(card);
        countTransito++;
        break;
      case "entregue":
        entregueCards.appendChild(card);
        countEntregue++;
        break;
    }
  });

  document.getElementById("count-pedido").textContent = countPedido;
  document.getElementById("count-faturado").textContent = countFaturado;
  document.getElementById("count-transito").textContent = countTransito;
  document.getElementById("count-entregue").textContent = countEntregue;
}

let draggedCard = null;

function dragStart(e) {
  draggedCard = e.target;
  e.target.classList.add("dragging");
  e.dataTransfer.setData("text/plain", e.target.dataset.id);
  e.dataTransfer.effectAllowed = "move";

  setTimeout(() => {
    e.target.style.opacity = "0.4";
  }, 0);
}

function dragEnd(e) {
  e.target.classList.remove("dragging");
  e.target.style.opacity = "1";
  draggedCard = null;

  document.querySelectorAll(".kanban-column").forEach((col) => {
    col.classList.remove("drag-over");
  });
}

function dragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";

  const column = e.target.closest(".kanban-column");
  if (column) {
    document.querySelectorAll(".kanban-column").forEach((col) => {
      col.classList.remove("drag-over");
    });
    column.classList.add("drag-over");
  }
}

function dragLeave(e) {
  const column = e.target.closest(".kanban-column");
  if (column && (!draggedCard || !column.contains(draggedCard))) {
    column.classList.remove("drag-over");
  }
}

function drop(e) {
  e.preventDefault();

  document.querySelectorAll(".kanban-column").forEach((col) => {
    col.classList.remove("drag-over");
  });

  const id = e.dataTransfer.getData("text/plain");
  const card = document.querySelector(`.kanban-card[data-id="${id}"]`);
  const targetColumn = e.target.closest(".kanban-column");

  if (card && targetColumn) {
    const novoStatus = targetColumn.dataset.status;

    if (card.dataset.status !== novoStatus) {
      const pedido = pedidos.find((p) => p.id === parseInt(id));
      if (pedido) {
        pedido.status = novoStatus;

        if (novoStatus === "entregue" && !pedido.dataEntrega) {
          const hoje = new Date();
          const dia = String(hoje.getDate()).padStart(2, "0");
          const mes = String(hoje.getMonth() + 1).padStart(2, "0");
          const ano = hoje.getFullYear();
          pedido.dataEntrega = `${ano}-${mes}-${dia}`;
        }

        card.remove();

        const novaColuna = document.getElementById(`${novoStatus}-cards`);
        card.dataset.status = novoStatus;
        card.className = `kanban-card ${novoStatus}`;

        const statusText = {
          pedido: "Pedido",
          faturado: "Faturado",
          transito: "Em Trânsito",
          entregue: "Entregue",
        };
        card.querySelector(
          ".card-status"
        ).className = `card-status status-${novoStatus}`;
        card.querySelector(".card-status").textContent = statusText[novoStatus];

        novaColuna.appendChild(card);

        atualizarContadores();
      }
    }
  }
}

function atualizarContadores() {
  const countPedido = document.getElementById("pedido-cards").children.length;
  const countFaturado =
    document.getElementById("faturado-cards").children.length;
  const countTransito =
    document.getElementById("transito-cards").children.length;
  const countEntregue =
    document.getElementById("entregue-cards").children.length;

  document.getElementById("count-pedido").textContent = countPedido;
  document.getElementById("count-faturado").textContent = countFaturado;
  document.getElementById("count-transito").textContent = countTransito;
  document.getElementById("count-entregue").textContent = countEntregue;
}

// Configurar eventos de drag and drop
function configurarDragAndDrop() {
  const columns = document.querySelectorAll(".kanban-column");

  columns.forEach((column) => {
    column.addEventListener("dragover", dragOver);
    column.addEventListener("dragleave", dragLeave);
    column.addEventListener("drop", drop);
  });
}

document.getElementById("btn-limpar").addEventListener("click", () => {
  document.getElementById("filial").value = "";
  document.getElementById("projeto").value = "";
  document.getElementById("data-inicio").value = "";
  document.getElementById("data-fim").value = "";

  aplicarFiltros();
});

function configurarEventosFiltros() {
  document.getElementById("filial").addEventListener("change", aplicarFiltros);
  document.getElementById("projeto").addEventListener("change", aplicarFiltros);
  document
    .getElementById("data-inicio")
    .addEventListener("change", aplicarFiltros);
  document
    .getElementById("data-fim")
    .addEventListener("change", aplicarFiltros);
}

function configurarModal() {
  const modal = document.getElementById("demo-modal");
  const btnClose = document.getElementById("btn-close-modal");

  btnClose.addEventListener("click", () => {
    modal.style.display = "none";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Definir datas padrão (últimos 30 dias)
  const hoje = new Date();
  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(hoje.getDate() - 30);

  document.getElementById("data-inicio").valueAsDate = trintaDiasAtras;
  document.getElementById("data-fim").valueAsDate = hoje;

  // Aplicar filtros iniciais
  aplicarFiltros();
  configurarDragAndDrop();
  configurarEventosFiltros();
  configurarModal();
});
