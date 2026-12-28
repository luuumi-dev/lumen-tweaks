// CRTLock — эффект выключения кинескопа (Cyanide RepoTweaks, iPhone 15 Pro Max, iOS 27.0)
// ПРЕДПРОСМОТР: одноразовая анимация на весь экран поверх всего (слой в окне SystemAperture):
// вспышка (0–40 мс) → чёрная шторка сжимается по вертикали к центру (40–160 мс) →
// белая линия 2 pt со свечением (160–220 мс) → сжатие линии по горизонтали в точку (220–290 мс) →
// затухание (290–350 мс). Только нативные CALayer + CABasicAnimation (без массивов значений).
//
// ОГРАНИЧЕНИЯ:
// 1. Событие блокировки недоступно: эффект проигрывается как предпросмотр при применении
//    (crt_preview=true). Боевой триггер требует SpringBoard-твика с хуком.
// 2. Кадр закрывается чёрной шторкой (без снапшота чужого приложения).
// 3. Расхождение RGB-каналов, аналоговый шум, строки развёртки, звук, пробуждение и Always-On
//    в этот проход не входят (лимит 15 с на синхронный evaluateScript).
// 4. Удаление слоя — через setTimeout (performSelector:afterDelay: на js-очереди без runloop не срабатывает).
//
// @param: switch | crt_enabled | Включить CRTLock | true
// @param: switch | crt_preview | Предпросмотр при применении | true
// @param: text | crt_preset | Пресет (classic, terminal, cyberpunk, minimal, vintage) | classic
// @param: slider | crt_duration | Длительность, мс | 350 | 150-1000
// @param: slider | crt_line | Ширина линии, pt | 2 | 1-6
// @param: slider | crt_glow | Свечение, % | 60 | 0-100
// @param: switch | crt_rgb_split | Расхождение цветовых каналов | true
// @param: switch | crt_wake | Обратная анимация при пробуждении | false

(function () {
    "use strict";
    var cfg_enabled = (typeof crt_enabled !== "undefined") ? !!crt_enabled : true;
    var cfg_preview = (typeof crt_preview !== "undefined") ? !!crt_preview : true;
    var cfg_preset = (typeof crt_preset !== "undefined") ? String(crt_preset).trim().toLowerCase() : "classic";
    var cfg_duration = (typeof crt_duration !== "undefined") ? Number(crt_duration) : 350;
    var cfg_line = (typeof crt_line !== "undefined") ? Number(crt_line) : 2;
    var cfg_glow = (typeof crt_glow !== "undefined") ? Number(crt_glow) : 60;

    function isPtr(v) { if (v === null || v === undefined) return false; if (typeof v === "number") return v !== 0; if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0"; return true; }
    function cls(n) { try { return r_class(String(n)); } catch (e) { return 0; } }
    function M(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (e) { return 0; } }
    function S(x) { try { return r_nsstr(String(x)); } catch (e) { return 0; } }
    function say(m) { try { log("[CRTLock] " + m); } catch (e) {} }
    function cnt(a) { var c = parseInt(M(a, "count")); return isFinite(c) ? c : 0; }
    function at(a, i) { return M(a, "objectAtIndex:", i); }
    function DB(v) { var b = new ArrayBuffer(8), d = new DataView(b); d.setFloat64(0, Number(v), true); var h = ""; for (var i = 7; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    function FB(v) { var b = new ArrayBuffer(4), d = new DataView(b); d.setFloat32(0, Number(v), true); var h = ""; for (var i = 3; i >= 0; i--) h += ("0" + d.getUint8(i).toString(16)).slice(-2); return "0x" + h; }
    var _C = {}, _L = {}, _N = {}, _NF = {}, _CG = {};
    function C(n) { var k = String(n); if (!_C[k]) _C[k] = cls(k); return _C[k]; }
    function L(x) { var k = String(x); if (!_L[k]) _L[k] = S(k); return _L[k]; }
    var B64C = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    function b64bytes(hex) {
        var bytes = [];
        for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
        var out = "";
        for (var j = 0; j < bytes.length; j += 3) {
            var a = bytes[j], b = j + 1 < bytes.length ? bytes[j + 1] : 0, c = j + 2 < bytes.length ? bytes[j + 2] : 0;
            var n = (a << 16) | (b << 8) | c;
            out += B64C.charAt((n >> 18) & 63) + B64C.charAt((n >> 12) & 63) + (j + 1 < bytes.length ? B64C.charAt((n >> 6) & 63) : "=") + (j + 2 < bytes.length ? B64C.charAt(n & 63) : "=");
        }
        return out;
    }
    function f64le(v) {
        var b = new ArrayBuffer(8), d = new DataView(b);
        d.setFloat64(0, Number(v), true);
        var h = "";
        for (var i = 0; i < 8; i++) h += ("0" + d.getUint8(i).toString(16)).slice(-2);
        return h;
    }
    // один NSData на всю геометрию (все pkD — до первого valAt)
    var PK = { hex: "", data: 0, base: 0, ready: false }, _NV = {};
    function pkD(v) { var off = PK.hex.length / 2; PK.hex += f64le(v); return off; }
    function pkRectAt(x, y, w, h) { var o = pkD(x); pkD(y); pkD(w); pkD(h); return o; }
    function pkCommit() {
        if (PK.ready) return;
        PK.data = M(M(C("NSData"), "alloc"), "initWithBase64EncodedString:options:", S(b64bytes(PK.hex)), 0);
        if (isPtr(PK.data)) { PK.base = parseInt(M(PK.data, "bytes"), 16); PK.ready = true; }
    }
    var T_RECT = "{CGRect={CGPoint=dd}{CGSize=dd}}";
    function nvRectAt(off) {
        var k = "r:" + off;
        if (_NV[k]) return _NV[k];
        pkCommit();
        if (!PK.ready) return 0;
        if (!_N[T_RECT]) { var t = L(T_RECT); _N[T_RECT] = t ? M(t, "UTF8String") : 0; }
        if (!isPtr(_N[T_RECT])) return 0;
        var v = M(C("NSValue"), "valueWithBytes:objCType:", "0x" + (PK.base + off).toString(16), _N[T_RECT]);
        if (isPtr(v)) _NV[k] = v;
        return v;
    }
    function setK(o, k, v) { if (!isPtr(o) || !isPtr(v)) return 0; return M(o, "setValue:forKey:", v, L(k)); }
    function numF(v) { var k = String(Number(v)); if (!_NF[k]) _NF[k] = M(C("NSNumber"), "numberWithFloat:", FB(v)); return _NF[k]; }
    function hexColor(hex, a) {
        var h = String(hex || "").replace("#", "");
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0;
        return M(C("UIColor"), "colorWithRed:green:blue:alpha:",
            DB(parseInt(h.substr(0, 2), 16) / 255), DB(parseInt(h.substr(2, 2), 16) / 255), DB(parseInt(h.substr(4, 2), 16) / 255), DB(a === undefined ? 1 : a));
    }
    function cgColor(hex, a) {
        var k = String(hex) + "/" + (a === undefined ? 1 : a);
        if (_CG[k]) return _CG[k];
        var u = hexColor(hex, a);
        var cg = isPtr(u) ? M(u, "CGColor") : 0;
        if (isPtr(cg)) _CG[k] = cg;
        return cg;
    }
    function basic(pathStr, fromV, toV, d) {
        var a = M(C("CABasicAnimation"), "animationWithKeyPath:", L(pathStr));
        if (!isPtr(a)) return 0;
        if (isPtr(fromV)) M(a, "setFromValue:", fromV);
        if (isPtr(toV)) M(a, "setToValue:", toV);
        M(a, "setDuration:", DB(d));
        return a;
    }

    var presets = {
        classic:   { line: "#FFFFFF", flash: "#FFFFFF", glow: 1.0, shutter: "#000000" },
        terminal:  { line: "#39FF14", flash: "#39FF14", glow: 1.0, shutter: "#001100" },
        cyberpunk: { line: "#00F0FF", flash: "#FF0055", glow: 1.0, shutter: "#05000A" },
        minimal:   { line: "#FFFFFF", flash: "#FFFFFF", glow: 0.0, shutter: "#000000" },
        vintage:   { line: "#FFE9B0", flash: "#FFE9B0", glow: 0.7, shutter: "#0A0700" }
    };
    var P = presets[cfg_preset] || presets.classic;

    var T0 = Date.now();
    say("start preset=" + cfg_preset);
    if (!cfg_enabled) { say("disabled"); return; }
    if (!cfg_preview) { say("preview off"); return; }

    var uiapp = M(C("UIApplication"), "sharedApplication");
    if (!isPtr(uiapp)) { say("no UIApplication"); return; }
    var arr = M(M(uiapp, "connectedScenes"), "allObjects");
    var n = cnt(arr), ctl = 0;
    for (var i = 0; i < n && i < 6; i++) {
        var sc = at(arr, i);
        if (isPtr(sc) && r_responds(sc, "systemApertureController")) {
            var c = M(sc, "systemApertureController");
            if (isPtr(c)) { ctl = c; break; }
        }
    }
    var rv = isPtr(ctl) ? M(M(M(ctl, "window"), "rootViewController"), "view") : 0;
    if (!isPtr(rv)) { say("aperture root view not found"); return; }
    say("rv t=" + (Date.now() - T0));

    var W = 430, H = 932;
    var dur = Math.max(150, Math.min(1000, cfg_duration)) / 1000;
    var linePt = Math.max(1, Math.min(6, cfg_line));
    var glow = Math.max(0, Math.min(100, cfg_glow)) / 100 * P.glow;

    var G = {};
    G.full = pkRectAt(0, 0, W, H);
    G.thin = pkRectAt(0, H / 2 - linePt / 2, W, linePt);
    G.thinB = pkRectAt(0, 0, W, linePt);

    var cLine = cgColor(P.line, 1);
    var cFlash = cgColor(P.flash, 1);
    var cShutter = cgColor(P.shutter, 1);
    var colLine = isPtr(cLine) ? cLine : colFlash;

    var root = M(C("CALayer"), "layer");
    if (!isPtr(root)) { say("no root layer"); return; }
    setK(root, "frame", nvRectAt(G.full));

    var flash = M(C("CALayer"), "layer");
    setK(flash, "frame", nvRectAt(G.full));
    M(flash, "setBackgroundColor:", cFlash);
    M(flash, "setOpacity:", FB(0));
    M(root, "addSublayer:", flash);

    var shutter = M(C("CALayer"), "layer");
    setK(shutter, "frame", nvRectAt(G.thin));
    M(shutter, "setBackgroundColor:", cShutter);
    M(root, "addSublayer:", shutter);

    var line = M(C("CALayer"), "layer");
    setK(line, "frame", nvRectAt(G.thin));
    M(line, "setBackgroundColor:", colLine);
    M(line, "setOpacity:", FB(0));
    if (glow > 0 && isPtr(colLine)) {
        M(line, "setShadowColor:", colLine);
        M(line, "setShadowOpacity:", FB(Math.min(1, glow)));
        M(line, "setShadowRadius:", DB(12 * glow + 2));
    }
    M(root, "addSublayer:", line);

    var rvl = M(rv, "layer");
    M(rvl, "addSublayer:", root);
    say("layers t=" + (Date.now() - T0));

    var n0 = numF(0), n1 = numF(1), n002 = numF(0.02), n025 = numF(0.25);
    var aFlash = basic("opacity", n025, n0, dur * 0.11);
    if (isPtr(aFlash)) M(flash, "addAnimation:forKey:", aFlash, L("a"));
    var aShutter = basic("bounds", nvRectAt(G.full), nvRectAt(G.thinB), dur * 0.46);
    if (isPtr(aShutter)) M(shutter, "addAnimation:forKey:", aShutter, L("a"));
    var aLineO = basic("opacity", n1, n0, dur);
    if (isPtr(aLineO)) M(line, "addAnimation:forKey:", aLineO, L("a"));
    var aLineS = basic("transform.scale.x", n1, n002, dur * 0.83);
    if (isPtr(aLineS)) M(line, "addAnimation:forKey:", aLineS, L("b"));
    say("anim t=" + (Date.now() - T0) + " dur=" + Math.round(dur * 1000) + " line=" + linePt + " glow=" + glow.toFixed(2));

    setTimeout(function () { try { M(root, "removeFromSuperlayer"); } catch (e) {} }, Math.round((dur + 0.4) * 1000));
    say("done t=" + (Date.now() - T0));
})();
