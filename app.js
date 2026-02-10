const columnsEl = document.getElementById("columns");
const previewEl = document.getElementById("preview");

let columns = [];

function addColumn() {
  const col = {
    id: crypto.randomUUID(),
    header: "",
    type: "int",
    config: {},
  };
  columns.push(col);
  renderColumns();
}

function renderColumns() {
  columnsEl.innerHTML = "";

  columns.forEach((col, index) => {
    const div = document.createElement("div");
    div.className = "column";

    div.innerHTML = `
      <label>Header
        <input value="${col.header}" />
      </label>

      <label>Type
        <select>
          <option value="int">Random Int</option>
          <option value="amount">Random Amount</option>
          <option value="pattern">Pattern String</option>
          <option value="date">Random Date</option>
          <option value="list">Random From List</option>
        </select>
      </label>

      <div class="config"></div>
      <button class="remove">❌ Remove</button>
    `;

    const headerInput = div.querySelector("input");
    const typeSelect = div.querySelector("select");
    const configEl = div.querySelector(".config");

    headerInput.value = col.header;
    typeSelect.value = col.type;

    headerInput.oninput = (e) => (col.header = e.target.value);
    typeSelect.onchange = (e) => {
      col.type = e.target.value;
      col.config = {};
      renderColumns();
    };

    div.querySelector(".remove").onclick = () => {
      columns.splice(index, 1);
      renderColumns();
    };

    renderConfig(col, configEl);
    columnsEl.appendChild(div);
  });
}

function renderConfig(col, el) {
  el.innerHTML = "";

  if (col.type === "int") {
    el.innerHTML = `
      <input placeholder="Min" type="number">
      <input placeholder="Max" type="number">
    `;
    const [min, max] = el.querySelectorAll("input");
    min.oninput = () => (col.config.min = +min.value);
    max.oninput = () => (col.config.max = +max.value);
  }

  if (col.type === "amount") {
    el.innerHTML = `
      <input placeholder="Min" type="number">
      <input placeholder="Max" type="number">
      <input placeholder="Decimals" type="number" value="2">
    `;
    const [min, max, dec] = el.querySelectorAll("input");
    min.oninput = () => (col.config.min = +min.value);
    max.oninput = () => (col.config.max = +max.value);
    dec.oninput = () => (col.config.decimals = +dec.value);
  }

  if (col.type === "pattern") {
    el.innerHTML = `<input placeholder="Pattern (AAANNN)">`;
    el.querySelector("input").oninput = (e) =>
      (col.config.pattern = e.target.value);
  }

  if (col.type === "date") {
    el.innerHTML = `
      <input type="date">
      <input type="date">
    `;
    const [start, end] = el.querySelectorAll("input");
    start.onchange = () => (col.config.start = start.value);
    end.onchange = () => (col.config.end = end.value);
  }

  if (col.type === "list") {
    el.innerHTML = `<textarea placeholder="Comma-separated values"></textarea>`;
    el.querySelector("textarea").oninput = (e) =>
      (col.config.values = e.target.value.split(",").map((v) => v.trim()));
  }
}

function generateValue(col) {
  const c = col.config;

  if (col.type === "int") return rand(c.min, c.max);

  if (col.type === "amount") return rand(c.min, c.max).toFixed(c.decimals ?? 2);

  if (col.type === "pattern")
    return c.pattern.replace(/[AN]/g, (ch) =>
      ch === "A" ? String.fromCharCode(65 + rand(0, 25)) : rand(0, 9),
    );

  if (col.type === "date") {
    const t = rand(new Date(c.start).getTime(), new Date(c.end).getTime());
    return new Date(t).toISOString().split("T")[0];
  }

  if (col.type === "list") return c.values[rand(0, c.values.length - 1)];

  return "";
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateCSV() {
  const rows = +document.getElementById("rowCount").value;
  let csv = columns.map((c) => c.header).join(",") + "\n";

  for (let i = 0; i < rows; i++) {
    const row = columns.map((c) => generateValue(c));
    csv += row.join(",") + "\n";
  }

  previewEl.textContent = csv;
  return csv;
}

document.getElementById("addColumn").onclick = addColumn;
document.getElementById("generate").onclick = generateCSV;

document.getElementById("download").onclick = () => {
  const csv = generateCSV();
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "test-data.csv";
  a.click();
};

addColumn();
