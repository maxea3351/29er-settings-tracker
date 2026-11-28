(() => {
  const $ = (id) => document.getElementById(id);
  const fields = [
    "date","venue","wind","windDirection","mastRake","rigTension","shroud",
    "spreaderLength","spreaderAngle","mastChocks","cunningham","outhaul","kicker",
    "jibHalyard","jibSheet","jibCar","mainSheet","notes"
  ];
  const dbKey = {
    date:"date", venue:"venue", wind:"wind", windDirection:"wind_direction",
    mastRake:"mast_rake", rigTension:"rig_tension", shroud:"shroud",
    spreaderLength:"spreader_length", spreaderAngle:"spreader_angle", mastChocks:"mast_chocks",
    cunningham:"cunningham", outhaul:"outhaul", kicker:"kicker",
    jibHalyard:"jib_halyard", jibSheet:"jib_sheet", jibCar:"jib_car",
    mainSheet:"main_sheet", notes:"notes"
  };
  const labels = {
    date:"Date", venue:"Venue", wind:"Wind (knots)", windDirection:"Wind direction",
    mastRake:"Mast rake", rigTension:"Rig tension", shroud:"Shroud setting",
    spreaderLength:"Spreader length", spreaderAngle:"Spreader angle", mastChocks:"Mast chocks",
    cunningham:"Cunningham", outhaul:"Outhaul", kicker:"Kicker",
    jibHalyard:"Jib halyard tension", jibSheet:"Jib sheet tension", jibCar:"Jib car position",
    mainSheet:"Main sheet / traveller", notes:"Other settings"
  };
  let client = null, entries = [], selected = new Set();

  const configured = () => window.SUPABASE_URL && window.SUPABASE_ANON_KEY &&
    !window.SUPABASE_URL.includes("PASTE_") && !window.SUPABASE_ANON_KEY.includes("PASTE_");

  function message(id, text, isError=false) {
    $(id).textContent = text;
    $(id).style.color = isError ? "#b23b3b" : "#1c5277";
  }

  function valuesFromForm() {
    const obj = {};
    fields.forEach(f => obj[dbKey[f]] = $(f).value.trim());
    obj.wind = obj.wind === "" ? null : Number(obj.wind);
    return obj;
  }

  function clearForm() {
    $("settingsForm").reset();
    $("entryId").value = "";
    $("formTitle").textContent = "Add weekend settings";
    $("saveBtn").textContent = "Save weekend";
    $("cancelEditBtn").classList.add("hidden");
    message("formMessage", "");
  }

  function fillForm(entry) {
    fields.forEach(f => $(f).value = entry[dbKey[f]] ?? "");
    $("entryId").value = entry.id;
    $("formTitle").textContent = "Edit weekend settings";
    $("saveBtn").textContent = "Update weekend";
    $("cancelEditBtn").classList.remove("hidden");
    window.scrollTo({top:0,behavior:"smooth"});
  }

  function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }[ch]));
  }

  async function loadEntries() {
    const { data, error } = await client.from("settings").select("*").order("date",{ascending:false}).order("created_at",{ascending:false});
    if (error) { message("formMessage", error.message, true); return; }
    entries = data || [];
    selected.clear();
    renderEntries();
  }

  function renderEntries() {
    $("entryCount").textContent = entries.length;
    const query = $("search").value.toLowerCase();
    const shown = entries.filter(e => `${e.venue||""} ${e.date||""}`.toLowerCase().includes(query));
    if (!shown.length) {
      $("historyList").innerHTML = `<p class="muted">${entries.length ? "No matching weekends." : "No weekends saved yet. Add your first settings entry above."}</p>`;
    } else {
      $("historyList").innerHTML = shown.map(e => `
        <article class="entry">
          <input class="entry-check" type="checkbox" aria-label="Select ${safe(e.date)} for comparison" data-compare="${safe(e.id)}" ${selected.has(e.id)?"checked":""}>
          <div>
            <div class="entry-title">${safe(e.date || "Undated")} ${e.venue ? "· "+safe(e.venue) : ""}</div>
            <div class="entry-meta">${e.wind !== null && e.wind !== "" ? safe(e.wind)+" knots" : "Wind not entered"}${e.wind_direction ? " · "+safe(e.wind_direction) : ""}</div>
          </div>
          <div class="entry-actions">
            <button class="mini-btn" data-edit="${safe(e.id)}">Edit</button>
            <button class="mini-btn" data-delete="${safe(e.id)}">Delete</button>
          </div>
        </article>`).join("");
    }
    $("compareHint").textContent = `Select 2 weekends to compare (${selected.size}/2 selected).`;
    $("compareBtn").disabled = selected.size !== 2;
    $("compareResult").classList.add("hidden");
  }

  function renderCompare() {
    const chosen = entries.filter(e => selected.has(e.id));
    if (chosen.length !== 2) return;
    const [a,b] = chosen;
    const rows = fields.map(f => `<tr><th>${safe(labels[f])}</th><td>${safe(a[dbKey[f]] ?? "—") || "—"}</td><td>${safe(b[dbKey[f]] ?? "—") || "—"}</td></tr>`).join("");
    $("compareResult").innerHTML = `<h3>Settings comparison</h3><table><thead><tr><th>Setting</th><th>${safe(a.date)}${a.venue?" · "+safe(a.venue):""}</th><th>${safe(b.date)}${b.venue?" · "+safe(b.venue):""}</th></tr></thead><tbody>${rows}</tbody></table>`;
    $("compareResult").classList.remove("hidden");
  }

  async function startApp() {
    $("authPanel").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("logoutBtn").classList.remove("hidden");
    await loadEntries();
  }

  async function init() {
    if (!configured() || !window.supabase) {
      $("setupNotice").classList.remove("hidden");
      $("authPanel").classList.add("hidden");
      return;
    }
    client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    const { data: { session } } = await client.auth.getSession();
    if (session) await startApp();
    client.auth.onAuthStateChange((_event, session) => {
      if (session) startApp();
      else {
        $("app").classList.add("hidden");
        $("authPanel").classList.remove("hidden");
        $("logoutBtn").classList.add("hidden");
      }
    });
  }

  $("signInBtn").addEventListener("click", async () => {
    message("authMessage","Signing in…");
    const {error} = await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
    message("authMessage", error ? error.message : "Signed in.", !!error);
  });
  $("signUpBtn").addEventListener("click", async () => {
    message("authMessage","Creating account…");
    const {error} = await client.auth.signUp({email:$("email").value.trim(),password:$("password").value});
    message("authMessage", error ? error.message : "Account created. Check your email if confirmation is enabled, then sign in.", !!error);
  });
  $("logoutBtn").addEventListener("click", async () => { await client.auth.signOut(); });
  $("settingsForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const payload = valuesFromForm();
    const id = $("entryId").value;
    message("formMessage", id ? "Updating…" : "Saving…");
    let result;
    if (id) result = await client.from("settings").update(payload).eq("id",id);
    else result = await client.from("settings").insert(payload);
    if (result.error) { message("formMessage",result.error.message,true); return; }
    clearForm();
    message("formMessage","Weekend settings saved.");
    await loadEntries();
  });
  $("cancelEditBtn").addEventListener("click", clearForm);
  $("search").addEventListener("input", renderEntries);
  $("historyList").addEventListener("change", (ev) => {
    const id = ev.target.dataset.compare;
    if (!id) return;
    if (ev.target.checked) {
      if (selected.size >= 2) { ev.target.checked = false; return; }
      selected.add(id);
    } else selected.delete(id);
    renderEntries();
  });
  $("historyList").addEventListener("click", async (ev) => {
    const editId = ev.target.dataset.edit;
    const deleteId = ev.target.dataset.delete;
    if (editId) {
      const entry = entries.find(e => e.id === editId);
      if (entry) fillForm(entry);
    }
    if (deleteId) {
      if (!confirm("Delete this weekend's settings? This cannot be undone.")) return;
      const {error} = await client.from("settings").delete().eq("id",deleteId);
      if (error) { message("formMessage",error.message,true); return; }
      await loadEntries();
    }
  });
  $("compareBtn").addEventListener("click", renderCompare);
  init();
})();