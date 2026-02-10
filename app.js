"use strict";

const DEFAULT_HEADERS = {
  int: "Random Int",
  amount: "Amount",
  pattern: "Code",
  date: "Date",
  list: "Value",
};
const columnsEl = document.getElementById("columns");
const previewEl = document.getElementById("preview");

let columns = [];

function renderColumns() {
  columnsEl.innerHTML = "";

  columns.forEach((col, index) => {
    const card = document.createElement("div");
    card.className = "column";

    card.innerHTML = `
      <div class="column-header">
        <input placeholder="Header name">
        <select>
          <option value="int">Random Int</option>
          <option value="amount">Random Amount</option>
          <option value="pattern">Pattern</option>
          <option value="date">Random Date</option>
          <option value="list">From List</option>
        </select>
        <button class="move-up">↑</button>
        <button class="move-down">↓</button>
        <button class="danger">✕</button>

      </div>
      <div class="config"></div>
    `;

    const headerInput = card.querySelector("input");
    const typeSelect = card.querySelector("select");
    const removeBtn = card.querySelector(".danger");
    const configEl = card.querySelector(".config");
    const upBtn = card.querySelector(".move-up");
    const downBtn = card.querySelector(".move-down");

    upBtn.disabled = index === 0;
    downBtn.disabled = index === columns.length - 1;

    upBtn.onclick = () => {
      [columns[index - 1], columns[index]] = [
        columns[index],
        columns[index - 1],
      ];
      renderColumns();
    };

    downBtn.onclick = () => {
      [columns[index + 1], columns[index]] = [
        columns[index],
        columns[index + 1],
      ];
      renderColumns();
    };

    // Restore state
    headerInput.value = col.header;
    typeSelect.value = col.type;

    headerInput.oninput = (e) => (col.header = e.target.value);

    typeSelect.onchange = (e) => {
      col.type = e.target.value;
      col.config = {};

      if (!col.header) {
        col.header = DEFAULT_HEADERS[col.type] || "";
      }

      renderColumns();
    };

    removeBtn.onclick = () => {
      columns.splice(index, 1);
      renderColumns();
    };

    renderConfig(col, configEl);
    columnsEl.appendChild(card);
  });
}

function renderConfig(col, el) {
  el.innerHTML = "";

  if (col.type === "int") {
    col.config.min ??= 1;
    col.config.max ??= 100;

    el.innerHTML = `
      <div class="config-row">
        <input type="number" placeholder="Min">
        <input type="number" placeholder="Max">
      </div>
    `;

    const [min, max] = el.querySelectorAll("input");
    min.value = col.config.min;
    max.value = col.config.max;

    min.oninput = () => (col.config.min = +min.value);
    max.oninput = () => (col.config.max = +max.value);
  }

  if (col.type === "amount") {
    col.config.min ??= 0;
    col.config.max ??= 1000;
    col.config.decimals ??= 2;

    el.innerHTML = `
      <div class="config-row">
        <input type="number" placeholder="Min">
        <input type="number" placeholder="Max">
        <input type="number" placeholder="Decimals">
      </div>
    `;

    const [min, max, dec] = el.querySelectorAll("input");
    min.value = col.config.min;
    max.value = col.config.max;
    dec.value = col.config.decimals;

    min.oninput = () => (col.config.min = +min.value);
    max.oninput = () => (col.config.max = +max.value);
    dec.oninput = () => (col.config.decimals = +dec.value);
  }

  if (col.type === "pattern") {
    col.config.pattern ??= "AAANNN";

    el.innerHTML = `<input placeholder="Pattern (AAANNN)">`;
    const input = el.querySelector("input");
    input.value = col.config.pattern;
    input.oninput = () => (col.config.pattern = input.value);
  }

  if (col.type === "date") {
    col.config.start ??= "2026-01-01";
    col.config.end ??= "2026-01-31";

    el.innerHTML = `
      <div class="config-row">
        <input type="date">
        <input type="date">
      </div>
    `;

    const [start, end] = el.querySelectorAll("input");
    start.value = col.config.start;
    end.value = col.config.end;

    start.onchange = () => (col.config.start = start.value);
    end.onchange = () => (col.config.end = end.value);
  }

  if (col.type === "list") {
    col.config.values ??= [];

    el.innerHTML = `<textarea placeholder="Comma-separated values"></textarea>`;
    const ta = el.querySelector("textarea");
    ta.value = col.config.values.join(", ");
    ta.oninput = () =>
      (col.config.values = ta.value.split(",").map((v) => v.trim()));
  }
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateValue(col) {
  const c = col.config;

  switch (col.type) {
    case "int":
      return rand(c.min, c.max);

    case "amount": {
      const value =
        rand(
          c.min * Math.pow(10, c.decimals),
          c.max * Math.pow(10, c.decimals),
        ) / Math.pow(10, c.decimals);

      return value.toFixed(c.decimals);
    }

    case "pattern":
      return c.pattern.replace(/[AN]/g, (ch) =>
        ch === "A" ? String.fromCharCode(65 + rand(0, 25)) : rand(0, 9),
      );

    case "date": {
      const t = rand(new Date(c.start).getTime(), new Date(c.end).getTime());
      return new Date(t).toISOString().split("T")[0];
    }

    case "list":
      return c.values[rand(0, c.values.length - 1)];

    default:
      return "";
  }
}

function generateCSVData() {
  const rows = +document.getElementById("rowCount").value;
  const data = [];

  data.push(columns.map((c) => c.header || ""));

  for (let i = 0; i < rows; i++) {
    data.push(columns.map(generateValue));
  }

  return data;
}

function renderPreview(data) {
  previewEl.innerHTML = "";

  data.slice(0, 15).forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "csv-row";

    row.forEach((cell, i) => {
      const span = document.createElement("span");
      span.className = `csv-cell col-${i % 7}`;
      span.textContent = cell;
      rowEl.appendChild(span);
    });

    if (typeof cell === "number") {
      span.classList.add("csv-number");
    }

    previewEl.appendChild(rowEl);
  });
}

function toCSV(data) {
  return data
    .map((row) =>
      row
        .map((cell) => {
          if (typeof cell === "number") {
            return cell; // ← no quotes
          }

          const text = String(cell).replace(/"/g, '""');
          return `"${text}"`;
        })
        .join(","),
    )
    .join("\n");
}

function addColumn() {
  console.log("Adding column");
  columns.push({
    id: crypto.randomUUID(),
    type: "int",
    header: DEFAULT_HEADERS.int,
    config: { min: 1, max: 100 },
  });
  renderColumns();
}

function regeneratePreview() {
  const data = generateCSVData();
  renderPreview(data);
}

document.getElementById("download").onclick = () => {
  const data = generateCSVData();
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: "text/csv" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "test-data.csv";
  a.click();
};

document.getElementById("download").onclick = () => {
  const data = generateCSVData();
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: "text/csv" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "test-data.csv";
  a.click();
};

document.getElementById("addColumn").onclick = addColumn;
document.getElementById("generate").onclick = regeneratePreview;

addColumn();
