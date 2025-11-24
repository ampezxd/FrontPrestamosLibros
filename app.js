(function () {
  const API_BASE = "http://localhost:8080/api/v1/prestamos";

  const createForm = document.getElementById("create-form");
  const createResult = document.getElementById("create-result");
  const resetCreate = document.getElementById("reset-create");

  const getForm = document.getElementById("get-form");
  const getResult = document.getElementById("get-result");
  const resetGet = document.getElementById("reset-get");

  const fechaInput = document.getElementById("fechaMaximaDevolucion");
  if (fechaInput) {
    const today = new Date();
    const iso = today.toISOString().split("T")[0];
    fechaInput.setAttribute("min", iso);
  }

  function formatFechaFromArray(arr) {
    if (!Array.isArray(arr) || arr.length < 3) return "";
    const [y, m, d] = arr;
    const mm = String(m).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${dd}/${mm}/${y}`;
  }

  function showPretty(container, obj) {
    if (!obj || typeof obj !== "object") {
      container.innerHTML = "<pre>" + String(obj) + "</pre>";
      return;
    }

    const id = obj.id || obj.uuid || "";
    const isbn = obj.isbn || "";
    const identificacionUsuario =
      obj.identificacionUsuario || obj.identificacion || "";
    const tipoNum =
      obj.tipoUsuario != null
        ? Number(obj.tipoUsuario)
        : obj.tipo != null
        ? Number(obj.tipo)
        : null;
    const tipoMap = {
      1: "Usuario afiliado",
      2: "Usuario empleado",
      3: "Usuario invitado",
    };
    const tipoLabel =
      tipoNum != null ? tipoMap[tipoNum] || `Tipo ${tipoNum}` : "";
    const fechaArr = obj.fechaMaximaDevolucion;
    const fecha = formatFechaFromArray(fechaArr);

    const rows = [
      { k: "ID", v: id ? `${id}` : "" },
      { k: "ISBN", v: isbn },
      { k: "Identificación", v: identificacionUsuario },
      { k: "Tipo usuario", v: tipoLabel ? `${tipoLabel} (${tipoNum})` : "" },
      { k: "Fecha máxima devolución", v: fecha },
    ];

    const rowsHtml = rows
      .filter((r) => r.v)
      .map((r) => {
        if (r.k === "ID" || r.k === "ISBN") {
          const safe = (r.v || "").toString().replace(/"/g, "&quot;");
          return `<div class="pr-row"><div class="pr-label">${r.k}</div><div class="pr-value">${r.v} <button class="copy-btn" data-copy="${safe}">Copiar</button></div></div>`;
        }
        return `<div class="pr-row"><div class="pr-label">${r.k}</div><div class="pr-value">${r.v}</div></div>`;
      })
      .join("");

    const pretty = `<div class="pretty-result pretty-success">${rowsHtml}</div>`;

    container.innerHTML = pretty;
  }

  function showError(container, err) {
    container.innerHTML =
      '<pre style="color:#9b1c1c">' +
      (err && err.message ? err.message : String(err)) +
      "</pre>";
  }

  createForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    createResult.innerHTML = "Enviando...";

    const isbn = document.getElementById("isbn").value.trim();
    const identificacionUsuario = document
      .getElementById("identificacionUsuario")
      .value.trim();
    const tipoUsuario = Number(document.getElementById("tipoUsuario").value);

    const fechaEl = document.getElementById("fechaMaximaDevolucion");
    const fechaMaximaDevolucion = fechaEl ? fechaEl.value || null : null;

    if (!isbn) {
      showError(createResult, new Error("El ISBN es obligatorio"));
      return;
    }
    if (!identificacionUsuario) {
      showError(
        createResult,
        new Error("La identificación del usuario es obligatoria")
      );
      return;
    }

    const payload = {
      isbn,
      identificacionUsuario,
      tipoUsuario,
    };

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = text;
      }

      if (!res.ok) {
        showError(
          createResult,
          new Error(data && data.message ? data.message : JSON.stringify(data))
        );
        return;
      }
      showPretty(createResult, data);
    } catch (err) {
      showError(createResult, err);
    }
  });

  resetCreate.addEventListener("click", function () {
    createForm.reset();
    createResult.innerHTML = "";
  });

  getForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    getResult.innerHTML = "Consultando...";

    const id = document.getElementById("prestamoId").value.trim();
    if (!id) {
      showError(getResult, new Error("Proporcione el UUID del préstamo"));
      return;
    }

    try {
      const res = await fetch(API_BASE + "/" + encodeURIComponent(id), {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      if (res.status === 404) {
        showError(getResult, new Error("Préstamo no encontrado (404)"));
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        showError(getResult, new Error(JSON.stringify(data)));
        return;
      }
      showPretty(getResult, data);
    } catch (err) {
      showError(getResult, err);
    }
  });

  resetGet.addEventListener("click", function () {
    getForm.reset();
    getResult.innerHTML = "";
  });

  document.addEventListener("click", function (e) {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const txt = btn.getAttribute("data-copy") || "";
    if (!navigator.clipboard) {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        btn.textContent = "Copiado";
      } catch (_) {
        btn.textContent = "Error";
      }
      ta.remove();
      setTimeout(() => (btn.textContent = "Copiar"), 1500);
      return;
    }
    navigator.clipboard
      .writeText(txt)
      .then(() => {
        btn.textContent = "Copiado";
        setTimeout(() => (btn.textContent = "Copiar"), 1500);
      })
      .catch(() => {
        btn.textContent = "Error";
        setTimeout(() => (btn.textContent = "Copiar"), 1500);
      });
  });
})();
