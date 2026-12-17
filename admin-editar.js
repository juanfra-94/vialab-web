/* Vialab · Panel admin: botón "Editar datos" en la ficha del alumno (nombre, email, cursos). Script aparte: si falla, el panel sigue igual. */
(function () {
  if (window.__vlEdit) return; window.__vlEdit = 1;
  var FN = "https://qvjsgpteudbpeaxkehey.supabase.co/functions/v1/campus-admin";
  var C = { violet: "#6B3FE3", ink: "#1F1633", muted: "#675E7C", line: "#E4DEF0", rose: "#C2185B" };
  function tok() { try { return JSON.parse(localStorage.getItem("vialab-sesion")).access_token; } catch (e) { return null; } }
  function call(body) {
    body.site = location.origin;
    return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok() }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || j.message || "Algo salió mal. Probá de nuevo."); return j; }); });
  }
  function uid() {
    var p = location.pathname;
    if (p.indexOf("/admin/alumno") !== 0 || p.indexOf("/admin/alumnos") === 0) return null;
    return new URLSearchParams(location.search).get("id");
  }
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
  var btnCss = "border:0;border-radius:999px;padding:12px 20px;font:inherit;font-weight:700;cursor:pointer;";
  var inCss = "width:100%;box-sizing:border-box;border:1px solid " + C.line + ";border-radius:12px;padding:12px 14px;font:inherit;color:" + C.ink + ";background:#fff;";
  var lbCss = "display:block;font-weight:700;margin:14px 0 6px;color:" + C.ink + ";";

  function inject() {
    var id = uid();
    if (!id || document.getElementById("vl-edit-btn")) return;
    var h = document.querySelector("section.card h2");
    if (!h) return;
    var row = h.closest(".row") || h.parentElement;
    var b = el("button", btnCss + "margin-left:auto;align-self:center;background:" + C.violet + ";color:#fff;white-space:nowrap;", "Editar datos");
    b.id = "vl-edit-btn"; b.type = "button";
    b.onclick = function () { openModal(id); };
    row.style.flexWrap = "wrap";
    row.appendChild(b);
  }

  function openModal(id) {
    var ov = el("div", "position:fixed;inset:0;background:rgba(31,22,51,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;");
    var box = el("div", "background:#fff;border-radius:24px;padding:24px;width:100%;max-width:460px;max-height:90vh;overflow:auto;box-sizing:border-box;color:" + C.ink + ";");
    var title = el("h3", "margin:0 0 4px;font-size:22px;", "Editar alumno");
    var status = el("p", "margin:8px 0;color:" + C.muted + ";", "Cargando…");
    box.appendChild(title); box.appendChild(status); ov.appendChild(box); document.body.appendChild(ov);
    function close() { ov.remove(); }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });

    call({ action: "alumno-datos", user_id: id }).then(function (d) {
      status.remove();
      var name = el("input", inCss); name.value = d.profile.full_name || ""; name.placeholder = "Nombre y apellido";
      var mail = el("input", inCss); mail.type = "email"; mail.value = d.profile.email || "";
      box.appendChild(el("label", lbCss, "Nombre y apellido")); box.appendChild(name);
      box.appendChild(el("label", lbCss, "Email")); box.appendChild(mail);
      box.appendChild(el("p", "margin:6px 0 0;font-size:13px;color:" + C.muted + ";", "Si cambiás el email, el alumno entra con el nuevo. No se le manda ningún mail."));
      box.appendChild(el("label", lbCss, "Cursos con acceso"));
      var checks = [];
      d.courses.forEach(function (c) {
        var lab = el("label", "display:flex;gap:10px;align-items:center;padding:8px 0;cursor:pointer;");
        var cb = el("input"); cb.type = "checkbox"; cb.value = c.id; cb.checked = d.active.indexOf(c.id) >= 0; cb.style.cssText = "width:18px;height:18px;accent-color:" + C.violet + ";";
        lab.appendChild(cb); lab.appendChild(el("span", "", c.short_title || c.title));
        box.appendChild(lab); checks.push({ cb: cb, c: c });
      });
      var msg = el("p", "margin:12px 0 0;font-size:14px;");
      var bar = el("div", "display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap;");
      var cancel = el("button", btnCss + "background:#F1EDF8;color:" + C.ink + ";", "Cancelar"); cancel.type = "button"; cancel.onclick = close;
      var save = el("button", btnCss + "background:" + C.violet + ";color:#fff;", "Guardar cambios"); save.type = "button";
      bar.appendChild(cancel); bar.appendChild(save); box.appendChild(msg); box.appendChild(bar);
      var armed = false;
      checks.forEach(function (x) { x.cb.onchange = function () { armed = false; save.textContent = "Guardar cambios"; msg.textContent = ""; }; });
      save.onclick = function () {
        var removed = checks.filter(function (x) { return !x.cb.checked && d.active.indexOf(x.c.id) >= 0; }).map(function (x) { return x.c.short_title || x.c.title; });
        if (removed.length && !armed) {
          armed = true; msg.style.color = C.rose;
          msg.textContent = "Le vas a quitar el acceso a: " + removed.join(", ") + ". Tocá de nuevo para confirmar.";
          save.textContent = "Confirmar"; return;
        }
        save.disabled = cancel.disabled = true; save.textContent = "Guardando…"; msg.textContent = "";
        call({ action: "alumno-guardar", user_id: id, full_name: name.value, email: mail.value, courses: checks.filter(function (x) { return x.cb.checked; }).map(function (x) { return x.c.id; }) })
          .then(function () { msg.style.color = C.violet; msg.textContent = "Guardado."; setTimeout(function () { location.reload(); }, 600); })
          .catch(function (e) { save.disabled = cancel.disabled = false; armed = false; save.textContent = "Guardar cambios"; msg.style.color = C.rose; msg.textContent = e.message; });
      };
    }).catch(function (e) { status.style.color = C.rose; status.textContent = e.message; var x = el("button", btnCss + "background:#F1EDF8;color:" + C.ink + ";margin-top:12px;", "Cerrar"); x.onclick = close; box.appendChild(x); });
  }


  /* Seguimiento de inscripciones pendientes: antigüedad + botón para escribir por WhatsApp o mail (lo envía el admin). */
  var MESES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 };
  function seguimiento() {
    if (location.pathname.replace(/\/$/, "") !== "/admin") return;
    document.querySelectorAll("section.card").forEach(function (card) {
      if (card.getAttribute("data-vl-seg") || card.textContent.indexOf("Aprobar y dar acceso") < 0) return;
      var nameEl = card.querySelector("b"), info = card.querySelector(".small.muted");
      if (!nameEl || !info) return;
      card.setAttribute("data-vl-seg", "1");
      var nombre = nameEl.textContent.trim().split(/\s+/)[0];
      nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase();
      var txt = info.textContent, mail = (txt.match(/[^\s·]+@[^\s·]+/) || [])[0] || "";
      var tel = ((txt.match(/WhatsApp\s*([+\d][\d\s\-()]{6,})/) || [])[1] || "").replace(/\D/g, "");
      var esMX = /MX|M[ée]xico|SPEI|Rebill/i.test((card.querySelector(".chip") || {}).textContent || "");
      if (/^0?\d{10}$/.test(tel)) tel = (esMX ? "52" : "549") + tel.replace(/^0/, ""); // número sin código de país
      else if (/^54(?!9)\d{10}$/.test(tel)) tel = "549" + tel.slice(2); // Argentina: WhatsApp necesita el 9
      var dias = null, m = card.textContent.match(/Llegó el (\d{1,2}) de (\w+) de (\d{4})/);
      if (m && MESES[m[2].toLowerCase()] != null) dias = Math.floor((Date.now() - new Date(+m[3], MESES[m[2].toLowerCase()], +m[1])) / 864e5);
      var metodo = (card.querySelector(".chip") || {}).textContent || "";
      var msg = "Hola " + nombre + "! Te escribo de Vialab Academy. Vimos que empezaste tu inscripción" + (metodo ? " (" + metodo.trim() + ")" : "") +
        " pero todavía no nos llegó la confirmación del pago. ¿Pudiste completarlo? Si tuviste algún problema, te ayudamos por acá.";
      var row = el("div", "display:flex;flex-wrap:wrap;gap:8px;align-items:center;");
      if (dias != null) {
        var tag = el("span", "border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700;background:" + (dias >= 1 ? "#FDE7EF;color:" + C.rose : "#EEE8FB;color:" + C.violet) + ";",
          dias === 0 ? "Llegó hoy" : "Sin terminar hace " + dias + (dias === 1 ? " día" : " días"));
        row.appendChild(tag);
      }
      function link(txt, href, bg, fg) { var a = el("a", btnCss + "padding:8px 14px;font-size:14px;text-decoration:none;background:" + bg + ";color:" + fg + ";", txt); a.href = href; a.target = "_blank"; a.rel = "noopener"; row.appendChild(a); }
      if (tel) link("Escribir por WhatsApp", "https://wa.me/" + tel + "?text=" + encodeURIComponent(msg), "#25D366", "#fff");
      if (mail) link("Escribir por mail", "mailto:" + mail + "?subject=" + encodeURIComponent("Tu inscripción en Vialab Academy") + "&body=" + encodeURIComponent(msg), "#F1EDF8", C.ink);
      card.appendChild(row);
    });
  }

  setInterval(function () { inject(); seguimiento(); }, 700);
  inject(); seguimiento();
})();
